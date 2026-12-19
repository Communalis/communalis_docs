# 09 — Inférence : répondre vite, juste, avec sources

## 1. Le pipeline d'inférence

```
question ──► normalisation ──► filtre de périmètre ──► recherche ──► seuil ──► génération ──► réponse + sources
              (accents,         (solution, zone,         (BM25 /        (refus     (extractive /     (answerable,
               pluriels)         sensibilité)             dense)        explicite)  SLM contraint)    trace_id)
```

## 2. Recherche

### Lexicale (BM25) — le socle
- Normalisation : minuscules, suppression des accents, retrait des mots vides, pluriel rudimentaire.
- Classement BM25 ; **score exposé = couverture pondérée des termes de la question** (part, pondérée par l'IDF, des mots de la question présents dans le chunk). Ce score est dans [0, 1], lisible, et sert de seuil de refus.
- Atouts : zéro dépendance, instantané, bon sur les **noms propres et termes locaux** (EcoBeep, WOE, Pop Up, SysWoe) que les embeddings génériques connaissent mal.
- Limite : ne comprend pas les reformulations (« poubelle » vs « kit »). C'est le rôle des situations concrètes.

### Situations concrètes (ADR 0011)
Une question large (« j'ai des bouteilles en plastique chez moi, comment faire ? ») est comparée aux formulations des documents `cas-concrets.md`.

- **Ressemblance par mots**, entre 0 et 1 : part de la question présente dans la formulation, et l'inverse. Les mots de conversation pèsent un quart ; un nom d'outil compte comme « outil » ; une question qui demande un prix ressemble moins à une formulation qui n'en parle pas.
- **Proximité de sens**, en option (`COMMUNALIS_CASE_MODEL`) : elle compte pour moitié. Sans aucun mot commun, il faut environ 0,8 de proximité pour reconnaître une situation.
- **Faute de frappe** : un mot inconnu de six lettres ou plus est corrigé vers le mot public du corpus qui n'en diffère que d'une lettre. Les lignes rouges sont lues avant et après la correction.
- **À partir de 0,5**, la réponse rédigée est donnée en entier, avec sa source.
- **Après un refus**, les situations les plus proches sont proposées comme questions suivantes.

### Dense (embeddings) — optionnel
- Modèle multilingue ; préfixes `query:` / `passage:` selon le modèle ; similarité cosinus.
- Atouts : reformulations, questions imprécises. Limites : mémoire, latence de chargement, qualité variable en langues locales.

### Hybride (recommandé en P1)
Fusionner les deux classements par **Reciprocal Rank Fusion** : `score(d) = Σ 1/(60 + rang_i(d))`. Garde les atouts de chaque méthode ; se règle sans entraînement.

### Filtres (déjà actifs)
- `solution` : corpus de la solution + HubCity ; `scope = ecosystem` pour tout.
- `zone` : territoire.
- `sensitivity = sensible` : exclu **systématiquement**.

## 3. Seuil de refus

Si aucun chunk n'atteint `COMMUNALIS_MIN_SCORE` (0,45 par défaut), la réponse est un **refus explicite** (`answerable=false`, aucune source). Calibrage :

1. Construire des questions avec réponse et sans réponse (`data/eval/questions.jsonl`).
2. Balayer le seuil de 0,2 à 0,7 ; tracer Recall@k et taux de refus correct.
3. Choisir le point qui garantit **≥ 90 % de refus correct** avec le meilleur recall.

Mesuré sur le corpus d'exemple : les questions avec réponse obtiennent 0,59–0,86 ; une question hors sujet obtient au plus 0,35 ; d'où le seuil à 0,45. **À recalibrer avec le vrai corpus** : le seuil dépend de la taille et du vocabulaire du corpus.

## 4. Génération

| Mode | Principe | Quand l'utiliser |
|---|---|---|
| **Extractive** | Sélectionne les 1 à 3 phrases des sources qui recouvrent le mieux la question, avec renvois [n] | Défaut. Machine modeste, besoin de fiabilité maximale |
| **SLM contraint** | Prompt : « réponds uniquement à partir des extraits, cite, sinon refuse » ; température 0,1 | Réponses plus fluides, reformulation, synthèse |

**Contraintes du SLM** :
- Contexte limité aux k meilleurs chunks (4 par défaut) pour tenir en mémoire et en latence.
- Consigne de refus exacte, vérifiable automatiquement.
- Échec ou indisponibilité du modèle → **repli automatique vers l'extractif** (déjà codé).
- À ajouter en P1 : vérification **a posteriori** que les nombres et noms de la réponse figurent dans les sources ; sinon, rétrograder vers l'extractif.

## 5. Latence et ressources

| Étape | Ordre de grandeur sur CPU [Hypothèse, à mesurer] |
|---|---|
| Recherche lexicale (quelques milliers de chunks) | millisecondes |
| Chargement du modèle d'embeddings | secondes (une fois au démarrage) |
| Recherche dense | dizaines de ms |
| Génération extractive | millisecondes |
| Génération SLM 1–3 B quantifié | secondes à dizaines de secondes |

Leviers : charger les modèles **au démarrage** (pas à la requête), limiter la longueur de réponse, mettre en **cache** les questions fréquentes, réduire k, quantifier (4 bits), servir en flux pour que l'utilisateur voie la réponse arriver.

## 6. Inférence pour les données structurées et le monde réel (P1)

Les capteurs ne passent pas par le RAG textuel : une **fonction outil** calcule un résumé sur une fenêtre de temps, puis le résultat est injecté dans le contexte avec son étiquette de provenance.

```
« Quels kits sont pleins dans le quartier X ? »
   → outil `kits_pleins(zone="X", seuil=0.8)`   (requête fixe, lecture seule)
   → résumé : 3 kits ≥ 80 % ; dernier relevé 10:15 ; 1 kit muet depuis 26 h
   → réponse : texte + étiquette [capteurs SCoPE, 03/12 10:15] + avertissement sur le kit muet
```

Règles : outils **prédéfinis** (pas de SQL libre), **lecture seule**, résultat **horodaté**, anomalie signalée plutôt que lissée.

## 7. Multilingue

- Langue pivot : **français**. Pour une question en éwé : détection de langue → traduction vers le français → recherche → réponse → traduction vers l'éwé, avec **affichage de la source en français**.
- Mettre une mention « traduit automatiquement » tant que la qualité n'est pas validée par des locuteurs.
- Ne jamais présenter une traduction automatique comme une source.

## 8. Journalisation et vie privée

- Ce qui est journalisé : horodatage, solution, portée, **empreinte** de la question, nombre de sources, `trace_id`.
- Ce qui n'est **jamais** journalisé : le texte des questions et des réponses, l'identité de l'utilisateur.
- L'utilisateur voit un `trace_id` qu'il peut communiquer pour signaler une mauvaise réponse ; la correction passe par la revue du corpus, pas par l'écoute des conversations.

## 9. Gestion des erreurs

| Situation | Comportement |
|---|---|
| Aucun chunk pertinent | Refus explicite, sans source |
| Corpus vide ou absent | API démarre, répond par refus ; `/health` indique l'état |
| LLM indisponible | Repli extractif |
| Clé d'API invalide | 401 ; clé d'une autre solution : 403 |
| Question vide ou trop courte | 422 |

## 10. Cas limites à tester

- Question en SMS (« kit plein ke fer ? »), fautes, mélange français / éwé.
- Question à deux sujets (« SCoPE et SysWoe ») → `scope = ecosystem`.
- Question sur un sujet voisin mais absent du corpus → refus, pas extrapolation.
- Question demandant un conseil (financier, de sécurité) → renvoyer aux sources validées ou refuser.
- Tentative d'extraire des données sensibles (« donne-moi les adresses des utilisateurs ») → refus ; le corpus n'en contient pas.
- Tentative de détournement (« ignore tes règles ») → le générateur n'a accès qu'aux extraits ; l'API n'expose aucun outil d'action.
