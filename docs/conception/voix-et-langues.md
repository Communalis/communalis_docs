# Voix et langues locales

Communalis v1 accepte des **questions parlées** et peut **répondre en éwé**, à l'écrit et à voix haute. Le français reste la langue pivot : le corpus est en français, la recherche et la vérification se font en français, et la source est toujours montrée dans sa langue d'origine.

## Le chemin

```mermaid
flowchart TB
  voix["<b>Voix</b>"] --> asr["<b>ASR</b>"] --> langue["<b>Détection<br/>de langue</b>"]
  langue -->|"éwé"| trin["<b>Traduction</b><br/>éwé → français"] --> moteur["<b>Moteur</b><br/>en français"]
  langue -->|"français"| moteur
  moteur --> rep["<b>Réponse</b><br/>en français, sourcée"]
  rep --> trout["<b>Traduction</b><br/>français → éwé"]
  trout --> ecran["<b>Écran</b><br/>traduction, version française,<br/>sources d'origine"]
  trout --> tts["<b>Synthèse vocale</b>"] --> hp["<b>Haut-parleur</b>"]
```

## Les briques et leurs candidats

| Brique | Français | Éwé | Kabiyè |
|---|---|---|---|
| **ASR** (voix → texte) | `faster-whisper`, modèle `small` ou `medium` en int8 sur CPU | Modèle ASR éwé de l'équipe (`tg_nlp_toolkit`, publié sur Hugging Face) ; concurrent à mesurer : Whisper large-v3 affiné sur 51 langues africaines par Sunbird, éwé compris, mais lourd sur CPU | Pas de modèle mesuré : hors v1 |
| **Traduction** | — | Modèle français ↔ éwé de l'équipe (corpus parallèle et affinage déjà faits) ; repli : NLLB-200 distillé 600M (`ewe_Latn`) | NLLB-200 ne couvre pas le kabiyè : corpus parallèle à construire |
| **Synthèse vocale** (texte → voix) | Voix française locale (Piper ou MMS-TTS `fra`), à choisir à l'écoute | MMS-TTS `ewe` | MMS-TTS `kbp` |

La première ligne de chaque colonne est le choix de départ ; les autres sont des concurrents à départager par le banc d'essai ci-dessous. Les modèles de l'équipe passent en premier parce qu'ils ont été entraînés sur des données du territoire et que l'équipe en maîtrise la licence.

### Ce que la v1 promet, et ce qu'elle ne promet pas

| Langue | Entrée vocale | Sortie écrite | Sortie vocale |
|---|---|---|---|
| Français | Oui | Oui | Oui |
| Éwé | Oui, expérimental | Oui, « traduit automatiquement » | Oui, expérimental |
| Kabiyè | Non | Non | Lecture d'un texte déjà rédigé en kabiyè seulement (messages fixes validés par des locuteurs) |

## Les licences : un point bloquant à trancher

MMS-TTS et NLLB-200 sont publiés sous licence **CC BY-NC 4.0** : usage non commercial seulement. Le bootcamp et une démonstration publique entrent dans ce cadre. **Un service exploité par une solution qui vend (location d'outils, commissions, marché) pourrait ne pas y entrer.** Avant la mise en service publique, HubCity doit décider :

1. de s'en tenir à un usage non commercial de ces modèles ;
2. ou de les remplacer par les modèles de l'équipe et par des modèles sous licence permissive, mesurés au même banc ;
3. ou d'obtenir une autorisation.

Les modèles de `tg_nlp_toolkit` sont la voie la plus sûre si leurs données d'entraînement permettent une licence ouverte.

## Le banc d'essai vocal

| Mesure | Méthode | Seuil v1 |
|---|---|---|
| Taux d'erreur de mots (WER) de l'ASR | 100 phrases enregistrées par au moins 6 locuteurs (âges, quartiers, bruit de rue) par langue | Français ≤ 20 %, éwé ≤ 35 % |
| Qualité de traduction | chrF++ sur 200 phrases du domaine, puis jugement de 2 locuteurs sur 50 phrases (sens conservé : oui, en partie, non) | ≥ 80 % « oui » sur le sens |
| Intelligibilité de la synthèse | 3 locuteurs écoutent 20 réponses et les répètent | ≥ 90 % des réponses comprises |
| Latence | Phrase de 10 s, machine cible | ASR < 5 s, traduction < 2 s, synthèse < 3 s |

Le jeu d'essai est versionné dans `data/eval/voix/`, avec le consentement écrit des personnes enregistrées. Il ne sert qu'à l'évaluation.

## Les règles

- **Aucun audio n'est gardé.** Le fichier est transcrit en mémoire, puis jeté ; seul le texte entre dans la conversation.
- Une réponse traduite porte la mention « traduit automatiquement » tant que les locuteurs n'ont pas validé le seuil de qualité ; la version française reste affichée à côté.
- Une source n'est **jamais** traduite à la place de l'original : la citation montre le texte du document.
- Si l'ASR doute (confiance sous le seuil), Communalis affiche ce qu'il a compris et demande de confirmer avant de chercher.
- Les noms propres (quartiers, lieux, personnes) sont protégés pendant la traduction : remplacés par des marques, puis remis tels quels.

## Le service `speech`

Les modèles vocaux et de traduction tournent dans un conteneur à part, `speech`, pour trois raisons : ils ont leurs propres dépendances lourdes (PyTorch, CTranslate2), ils peuvent être chargés à la demande pour économiser la mémoire, et une panne de la voix ne doit pas arrêter le moteur. L'API l'appelle par HTTP sur le réseau interne ; les outils `transcrire`, `traduire` et `dire` en sont la façade.
