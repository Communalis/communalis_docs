# API commune et intégration

Il n'y a qu'un Communalis et qu'une API. Les quatre solutions, Communalis central et, plus tard, des agents externes passent tous par elle. La v1 **ajoute** une API `/v2` conversationnelle et agentique ; l'API `/v1` de la v0.1 reste en service, inchangée ([ADR 0004](/adr/0004-contrat-api-commun) : on ajoute, on ne casse pas).

## Les adresses

### Conversations et agent (`/v2`)

| Méthode | Adresse | Sert à |
|---|---|---|
| `POST` | `/v2/conversations` | Ouvrir une conversation ; renvoie un `thread_id` |
| `POST` | `/v2/conversations/{thread_id}/messages` | Envoyer un message ; réponse en flux SSE (étapes, brouillon, jetons, sources, confirmation, fin) |
| `GET` | `/v2/conversations/{thread_id}` | Relire une conversation encore en mémoire (STM) |
| `DELETE` | `/v2/conversations/{thread_id}` | Effacer la conversation tout de suite |
| `POST` | `/v2/conversations/{thread_id}/confirmations/{action_id}` | Confirmer ou refuser une action proposée ; le graphe reprend |

### Outils (`/v2/tools`)

| Méthode | Adresse | Sert à |
|---|---|---|
| `GET` | `/v2/tools` | Les outils disponibles pour la solution appelante, avec leurs schémas |
| `GET` | `/v2/tools/{nom}` | La fiche publique d'un outil |
| `POST` | `/v2/tools/{nom}:invoke` | Appeler un outil sans passer par l'agent (lecture seulement) |

Une solution qui sait déjà ce qu'elle veut (la liste des kits pleins, un parcours) appelle l'outil directement : c'est plus rapide et sans modèle de langue. Les outils d'écriture ne s'appellent que par une conversation, pour garantir la confirmation.

### Voix et langues (`/v2/speech`, `/v2/translate`)

| Méthode | Adresse | Sert à |
|---|---|---|
| `POST` | `/v2/speech/transcribe` | Audio (WAV ou Opus, 60 s au plus) vers texte, avec la langue détectée |
| `POST` | `/v2/speech/synthesize` | Texte vers audio, en français, éwé ou kabiyè selon les voix installées |
| `POST` | `/v2/translate` | Traduction français ↔ éwé, avec la mention « automatique » |

### Connaissances et capteurs (réservé)

| Méthode | Adresse | Sert à | Qui |
|---|---|---|---|
| `POST` | `/v2/documents` | Déclarer un document relu ; déclenche l'ingestion | Rôle `contributeur` de la solution |
| `PUT` | `/v2/documents/{id}` | Nouvelle version d'un document | Même rôle |
| `DELETE` | `/v2/documents/{id}` | Retrait : effet immédiat sur les recherches | Même rôle, ou coordination |
| `GET` | `/v2/iot/capteurs/{id}/releves` | Relevés horodatés, agrégés par fenêtre | Solution propriétaire du capteur |

### Toujours là (`/v1` et service)

`/v1/ask`, `/v1/search`, `/v1/orient`, `/v1/match`, `/v1/route`, `/v1/draft`, `/v1/solutions`, `/v1/capabilities`, `/v1/feedback` ([doc 10](/10-integration)), `GET /health` et `GET /ready` (base, Ollama et service `speech` joignables).

## Exemple d'échange

```http
POST /v2/conversations/7c1e…/messages
Authorization: Bearer <jeton de la solution PLUS>
X-Communalis-User: <jeton délégué de la personne>
Content-Type: application/json
Accept: text/event-stream

{ "texte": "Que faire à Bè samedi ? Il va pleuvoir ?", "langue": "fr", "aujourdhui": "2026-12-19" }
```

```text
event: etape
data: {"texte": "Je cherche les lieux et événements de Bè dans PLUS"}

event: brouillon
data: {"texte": "Samedi à Bè : atelier indigo à 10 h [1]…", "sources": [1]}

event: etape
data: {"texte": "Je consulte la météo de Lomé pour samedi"}

event: jeton
data: {"texte": "Samedi, "}
…
event: fin
data: {"reponse": "…", "sources": [{"ref": 1, "doc_id": "plus-demo-evenement-atelier-indigo", …},
       {"ref": 2, "outil": "meteo", "fournisseur": "Open-Meteo", "le": "2026-12-19T10:00Z"}],
       "outils": ["composer_parcours", "meteo"], "trace_id": "9f2c…", "suites": ["Et dimanche ?"]}
```

## Les portes d'entrée dans les solutions

| Solution | Technologie | Porte d'entrée | Qui appelle l'API |
|---|---|---|---|
| SysWoe | Application web | Composant `<communalis-assistant>` (icône et panneau) | Le serveur de SysWoe, qui ajoute sa clé (proxy) |
| SCoPE | Site et applications livreur et usager | Composant sur le site ; écran natif dans les applications | Serveur de SCoPE |
| Kiosk Kollectif | Plateforme (PostgreSQL, Prisma) | Composant ou bouton qui ouvre Communalis central | Serveur de Kiosk |
| PLUS | Application Android | Feuille de questions native, voix comprise | Serveur de PLUS |
| Communalis central | Application web | Interface complète, comptes propres | Communalis lui-même |

**La clé d'une solution ne va jamais dans un navigateur ou une application** : le composant parle au serveur de la solution, qui transmet à Communalis avec sa clé et le jeton de la personne ([Sécurité](./securite-authentification)).

## Le partage de données entre solutions

Les solutions partagent des **connaissances** et des **réponses d'outils**, jamais leurs bases.

| Ce qui est partagé | Comment | Règle |
|---|---|---|
| Documents publics d'une solution | `partage: ecosystem` dans le manifeste | La solution l'a déclaré ; la RLS l'applique |
| Données vivantes (disponibilités, kits pleins) | Outils de lecture qui appellent l'API de la solution propriétaire | La solution propriétaire décide de ce que son API renvoie |
| Référentiel commun (quartiers, lieux) | Schéma `metier` | Pas de donnée personnelle |
| Ponts métier (points SCoPE en WOE, paiement d'un événement PLUS en WOE) | Outils dédiés, quand les règles seront écrites et datées par les équipes | Pas d'outil tant que la règle n'existe pas |
| Identité d'une personne | Rien | Chaque solution a son propre identifiant pseudonyme ; Communalis ne relie pas deux identités |

## Le contrat

- Le contrat OpenAPI est généré par FastAPI et publié dans `docs/contrat/openapi-v2.json` à chaque version.
- Règles de compatibilité : on ajoute des champs, on n'en retire pas ; tout changement cassant passe en `/v3`.
- Erreurs : format RFC 9457 (`application/problem+json`) avec un `code` stable (`LIGNE_ROUGE`, `HORS_PERIMETRE`, `OUTIL_INDISPONIBLE`, `QUOTA`, `CONFIRMATION_EXPIREE`).
- **MCP, plus tard** : un serveur MCP exposera les outils de lecture sous les mêmes noms et schémas, avec les mêmes jetons. Conditions : la v1 stable et une demande réelle d'agents externes ([ADR 0010](/adr/0010-moteur-commun-et-norme-de-branchement)).
