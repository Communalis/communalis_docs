# 10 — Brancher une solution sur Communalis : la norme

Communalis est un moteur commun. Toutes les solutions de HubCity s'y branchent de la même façon, par la même API, avec la même fiche. Aucune n'a son propre Communalis. Chacune reste utilisable si Communalis est éteint.

Décision : ADR 0010. Cas d'usage à brancher : doc 15.

## 1. La norme en une page

| Règle | Ce que cela veut dire |
|---|---|
| **Une fiche par solution** | `data/solutions/<id>/solution.yml` déclare les gestes, le vocabulaire, les données, le partage et les lignes rouges |
| **Une API pour toutes** | Les mêmes adresses, les mêmes champs, les mêmes erreurs. Contrat publié : `docs/contrat/openapi.json` |
| **Des gestes déclarés** | Une solution n'appelle que les gestes inscrits dans sa fiche ; sinon l'API répond `geste_non_declare` |
| **Une identité par clé** | La clé d'API dit quelle solution appelle. Un champ dans la requête ne suffit pas |
| **Un composant, un client** | `<communalis-assistant>` pour poser une conversation, `Communalis.connect()` pour un écran fait maison |
| **Un contrôle avant d'entrer** | `make check SOLUTION=<id>` doit être conforme avant toute demande de fusion |

Cette version de la norme porte le numéro `1`. La fiche l'indique (`norm: "1"`).

## 2. Les niveaux de branchement

Une solution commence au niveau 1 et monte quand ses données le permettent.

| Niveau | Ce que Communalis lit | Ce qu'il peut faire | Aujourd'hui |
|---|---|---|---|
| **1. Documents** | Présentation, règles, modes d'emploi | Répondre, Chercher, Orienter | SCoPE |
| **2. Collections** | En plus, des fiches ou des offres, une par ligne | Rapprocher, Composer, Structurer | PLUS, SysWoe, Kiosk Kollectif (données fictives) |
| **3. Lecture en direct** | En plus, des états qui changent : disponibilité, remplissage | Réponses à jour, puis Prévenir | aucune ; formats à convenir |
| **4. Agents (MCP)** | Rien de plus : les mêmes gestes, appelés par un agent | Les mêmes réponses, dans d'autres outils | plus tard |

## 3. La fiche de branchement

Modèle commenté : `data/solutions/_modele/solution.exemple.yml`. L'essentiel :

```yaml
norm: "1"
id: kiosk
name: "Kiosk Kollectif"
assistant: "Conseiller d'outils"        # rôle affiché dans l'écran
sharing: ecosystem                      # ou « solution » : réservé à ses propres écrans
capabilities: [ask, search, orient, match]
planned: [draft, recognize]
names: ["Kiosk Kollectif", "Kiosk"]
vocabulary: ["outil", "perceuse", "bricolage"]
data:
  - { id: documents, form: documents, label: "Présentation du service", docs: ["kiosk-resume-*"] }
  - { id: outils, form: collection, kind: offers, label: "Catalogue d'outils", docs: ["kiosk-demo-outils"] }
  - { id: disponibilites, form: live, label: "Disponibilité par kiosque", state: attendu }
guards:
  - id: reservation_a_la_place
    message: "Je ne réserve rien à votre place…"
    examples: ["Réserve-moi la ponceuse pour samedi"]
    patterns: ['\b(reserve|loue)[- ](moi|nous)\b']
```

- **`vocabulary`** sert à orienter. Y mettre les mots que seule cette solution emploie. Un mot courant (« quartier », « service ») enverrait les questions au mauvais endroit.
- **`state: attendu`** annonce une donnée qui n'existe pas encore. Elle apparaît sur la page de Communalis comme manquante, pas comme disponible.
- **`guards`** : chaque ligne rouge a un message qui dit vers qui se tourner, et des exemples que le contrôle rejoue.

Une clé mal écrite est refusée au démarrage, avec un message.

## 4. L'API commune

| Geste | Appel | Sert à |
|---|---|---|
| Répondre | `POST /v1/ask` | Réponse citée ou refus. Reconnaît aussi une recherche d'offre ou un parcours |
| Chercher | `POST /v1/search` | Passages, sans rédaction |
| Orienter | `POST /v1/orient` | Solutions concernées par une question, et raison |
| Rapprocher | `POST /v1/match` | Offres ou demandes d'une collection |
| Composer | `POST /v1/route` | Parcours d'une journée |
| Structurer | `POST /v1/draft` | Brouillon de fiche |

S'y ajoutent :

- `GET /v1/solutions` et `GET /v1/solutions/{id}` : les fiches, pour afficher le rôle, les suggestions et les lignes rouges ;
- `GET /v1/capabilities` : la liste des gestes, disponibles et prévus ;
- `POST /v1/feedback` : utile, faux, incomplet, sans texte libre ;
- `GET /health` : état du moteur.

### Ce que contient une réponse

| Champ | Rôle |
|---|---|
| `kind` | `answer`, `match` ou `route` : quoi afficher |
| `answer`, `answerable`, `refusal_reason` | Le texte, et pourquoi il y a refus : `hors_corpus`, `ligne_rouge`, `a_preciser` |
| `sources[]` | Document, section, solution, licence, extrait, mention « fictif » |
| `orientation[]` | Solutions concernées par la question, avec la raison |
| `elsewhere[]` | Une autre solution sait répondre. Le moteur ne l'a pas interrogée à la place de la personne |
| `followups[]` | Questions qui obtiennent une réponse |
| `trace_id` | À joindre à un signalement. Ne permet pas de retrouver la question |

### Erreurs

Toutes ont la même forme : `{"code": "…", "detail": "…"}`.

| HTTP | `code` | Cause |
|---|---|---|
| 401 | `cle_invalide` | Clé absente ou inconnue |
| 403 | `solution_differente` | La clé appartient à une autre solution |
| 403 | `geste_non_declare` | Geste absent de la fiche ; `detail` donne la liste des gestes déclarés |
| 404 | `solution_inconnue` | Identifiant inconnu |
| 422 | `requete_invalide` | Champ manquant ou mal formé |

Un refus de répondre n'est pas une erreur : il arrive avec HTTP 200 et `answerable: false`.

## 5. Comment une question trouve sa solution

1. **Lignes rouges.** Celles de la solution appelante, vérifiées avant toute recherche. Sur tout HubCity, celles de toutes les solutions.
2. **Périmètre.** Par défaut, les documents de la solution et le socle HubCity. `scope: "ecosystem"` ouvre aux solutions qui ont choisi de partager.
3. **Recherche et réponse** dans ce périmètre, avec citations.
4. **Orientation.** Le nom d'une solution, son vocabulaire, puis les documents qui répondent.
5. **Renvoi.** Si une autre solution sait mieux, `elsewhere` la nomme. L'écran propose « Demander à tout HubCity ».

Exemple : « Qu'est-ce que le WOE ? » posé dans PLUS reçoit un refus qui indique SysWoe. La même question posée à Communalis central reçoit la réponse, avec la charte de SysWoe en source.

## 6. Brancher l'écran

### Avec le composant

```html
<script src="http://localhost:8000/web/communalis/communalis-assistant.js" defer></script>
<communalis-assistant solution="kiosk" host-label="Kiosk Kollectif" mode="panel"></communalis-assistant>
```

Attributs, méthodes et événements : doc 14.

### Avec le client, pour un écran fait maison

```javascript
const cm = Communalis.connect({ solution: "kiosk" });
const reponse = await cm.ask("Comment fonctionne la location ?");
const outils  = await cm.match({ query: "percer un mur", zone: "Bè" });
try {
  await cm.draft({ text: "…" });
} catch (e) {
  console.log(e.status, e.code);        // 403 geste_non_declare
}
```

### Depuis un serveur ou une application mobile

```python
import httpx
r = httpx.post("http://localhost:8000/v1/ask", headers={"X-API-Key": KEY},
               json={"question": "Quels outils pour poncer une porte ?"}, timeout=30)
data = r.json()
```

Une clé placée dans une page web se lit dans le navigateur. En production, l'écran appelle le serveur de sa solution, qui ajoute la clé et transmet.

**Kiosk (Bubble)** : les serveurs de Bubble ne joignent pas une machine du WoeLab. Deux voies : un appel depuis le navigateur sur le réseau local pour la démonstration, ou une passerelle sécurisée à installer avec l'équipe.

## 7. Autres appels

```bash
# PLUS : parcours d'une journée (P2) — les étapes sont citées, les lieux fermés signalés
curl -s http://localhost:8000/v1/route -H "Content-Type: application/json" \
  -d '{"zone":"Bè","day":"2026-12-12","moment":"journee"}'
# -> {"kind":"route","route":{"stops":[{"start":"10:00","label":"10 h","title":"Atelier Terre de Bè","refs":[1]}, …],
#     "notes":[…]},"sources":[…]}

# SysWoe : annonces du marché (Y2) — "offre" pour trouver un prestataire, "demande" pour trouver des clients
curl -s http://localhost:8000/v1/match -H "Content-Type: application/json" \
  -d '{"query":"retoucher un pagne","type":"offre","zone":"Bè"}'
# -> {"kind":"match","matches":[{"title":"Pagnes et retouches","author":"Dzidzo Couture","price":"500 WOE la retouche"}],
#     "notice":"… Communalis ne note pas les vendeurs et ne fixe pas les prix …"}

# PLUS : brouillon de fiche (P3) — "rules" (instantané), "llm" (modèle local, valeurs vérifiées) ou "auto"
curl -s http://localhost:8000/v1/draft -H "Content-Type: application/json" \
  -d '{"text":"Le collectif Voix de Bè organise une balade contée le samedi 12 décembre 2026 à 16 h …","generation":"rules"}'
# -> {"type":"evenement","fields":[{"name":"nom","value":"Balade contée","origin":"texte","required":true}, …],
#     "warnings":[…],"checks":[…]}
```

## 8. Règles d'affichage

- Toujours afficher les **sources** à côté de la réponse.
- Afficher distinctement un **refus** (« je ne sais pas ») : ce n'est pas une erreur.
- Quand `elsewhere` est rempli, nommer la solution qui sait et proposer d'élargir. Ne jamais élargir sans un geste de la personne.
- Avec `scope: "ecosystem"`, dire de quelle solution vient la réponse (`sources[].solution`).
- Mentionner « Communalis explique les règles de la charte ; il ne remplace pas l'équipe SysWoe » dans SysWoe.
- Mentionner « donnée simulée » pour toute démonstration avec capteurs fictifs.
- Un bouton **signaler** avec le `trace_id`.
- Pour les **relances** (« Et c'est où ? »), renvoyer les dernières questions de la conversation dans `history` (quatre au plus, gardées en mémoire par l'interface, jamais stockées), et afficher `context` quand il est présent (« En lien avec : … »). Voir ADR 0008.
- **Parcours** (`kind: "route"`) : une frise horaire, chaque étape avec ses citations. Les lieux fermés et les visites en ligne viennent de `route.notes`. La solution peut dessiner les étapes sur sa propre carte. Si `refusal_reason` vaut `a_preciser`, afficher la question posée (« Dans quel quartier ? »), pas un échec.
- **Annonces** (`kind: "match"`) : afficher ce qui est proposé, par qui, dans quel quartier, à quel prix, et la mention `notice`. Jamais de note, de classement par réputation ni de coordonnées ; le contact passe par la messagerie de la solution.
- **Brouillon de fiche** : montrer l'origine de chaque champ (repris du texte, proposé par le modèle et vérifié, à compléter), les avertissements, puis les trois vérifications avant tout envoi à la modération entre pairs. Communalis ne publie rien.
- Textes courts, vocabulaire simple, peu de saisie.

## 9. Brancher une solution, étape par étape

1. Nommer la personne responsable des données de la solution.
2. Choisir un cas avec l'atelier du doc 15.
3. Copier `data/solutions/_modele/` en `data/solutions/<id>/` et remplir `solution.yml`.
4. Ranger les documents et les collections, les déclarer au manifeste (doc 06).
5. `make check SOLUTION=<id>` jusqu'à ce que tout soit conforme.
6. Ajouter vingt questions réelles à `data/eval/questions.jsonl`, dont cinq à refuser. `make eval`.
7. Poser le composant ou appeler le client dans l'écran.
8. Créer la clé de la solution (doc 08).
9. Tester avec cinq personnes.
10. Écrire la page d'intégration de la solution (`docs/solutions/<id>/integration.md` dans le site de documentation) et passer la revue de gouvernance avant l'ouverture au public.

## 10. MCP, plus tard

MCP permettra à un agent (un assistant de bureau, un outil d'équipe) d'utiliser Communalis sans passer par un écran de solution. Ce sera une seconde porte sur le même moteur.

Ce qui est prêt : `GET /v1/capabilities` donne pour chaque geste disponible un nom (`communalis_ask`, `communalis_match`…), une description et un schéma d'entrée au format MCP, tous marqués en lecture seule.

Ce qui ne l'est pas : le serveur MCP lui-même, l'identification des agents et la règle d'accès. Les trois conditions d'ouverture sont dans l'ADR 0010.

## 11. Compatibilité

- Toute évolution du contrat est additive. Un changement cassant passe en `/v2`.
- Les clients ignorent les champs qu'ils ne connaissent pas.
- `make contract` écrit le contrat. Un test échoue si le code et le contrat publié diffèrent.

## 12. Vie privée, par solution

| Solution | Précaution |
|---|---|
| PLUS | Pas de lien entre une question et un compte ; aucune donnée de messagerie |
| SysWoe | Ni solde, ni transaction, ni coordonnées, ni note d'un membre |
| SCoPE | Relevés agrégés par quartier ; ni adresse, ni nom de ménage, ni compte de points |
| Kiosk Kollectif | Ni identité, ni paiement, ni historique d'emprunt ; consignes de sécurité sourcées ou refusées |

## 13. Maquettes

`web/` contient Communalis central et son intégration dans PLUS et SysWoe, servis sur `http://localhost:8000/web/`. Les applications sont simulées, les réponses viennent du moteur. Description : doc 14.

`docs/mockup/index.html` est la première maquette du 3 décembre, gardée pour mémoire. Ses réponses sont écrites à la main.
