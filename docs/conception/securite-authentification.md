# Sécurité et authentification

Communalis doit savoir **quelle solution** l'appelle, **pour quelle personne** et **avec quels droits**, sans devenir pour autant un fichier central des habitants. La réponse tient en deux niveaux d'authentification, des rôles, et une sécurité par ligne dans la base.

## Qui s'authentifie

| Acteur | Exemple | Moyen | Géré par |
|---|---|---|---|
| **Solution** (son serveur) | Le serveur de Kiosk Kollectif | Clé d'API propre à la solution | Communalis |
| **Personne qui utilise une solution** | Une habitante dans PLUS | Jeton court signé par la solution (délégation) | La solution : Communalis ne voit ni son nom ni son mot de passe |
| **Personne qui utilise Communalis central** | Contributrice, coordinatrice HubCity | Compte Communalis : mot de passe, session, double facteur pour la coordination | Communalis |
| **Capteur ou simulateur** | Kit SCoPE | Identifiant et mot de passe MQTT, ACL par sujet | Mosquitto |
| **Agent externe** (plus tard) | Client MCP | Même clé que la solution qui l'opère | Communalis |

## Niveau 1 : les solutions

- Chaque solution reçoit une **clé d'API** (`cmn_plus_…`, 32 octets aléatoires), envoyée en `Authorization: Bearer`. Communalis n'en garde que l'empreinte (argon2id) dans `auth.client_solution`.
- La clé porte des **portées** : `ask`, `tools:read`, `tools:act`, `speech`, `documents:write`, `iot:read`. Une solution n'obtient que celles de sa fiche de branchement.
- **Rotation** : deux clés actives à la fois pendant 30 jours ; la commande `communalis keys rotate --solution plus` en crée une nouvelle.
- **La clé ne quitte jamais le serveur de la solution.** Le composant web parle au serveur de la solution, qui relaie vers Communalis ([API et intégration](./api-integration)).

La v0.1 utilise déjà une clé par solution (`COMMUNALIS_API_KEYS`) ; la v1 la déplace en base, hachée, avec portées et rotation.

## Niveau 2 : les personnes, par délégation

Communalis ne gère pas les comptes des habitants des solutions : chaque solution a déjà les siens. La solution **atteste** donc qui parle, par un jeton court qu'elle signe avec sa propre clé privée.

```mermaid
sequenceDiagram
  actor P as Personne
  participant S as Solution (ex. PLUS)
  participant C as Communalis
  P->>S: se connecte comme d'habitude
  S->>C: clé d'API de la solution + jeton délégué signé (15 min)
  Note over C: vérifie la signature avec la clé publique<br/>déclarée dans la fiche de branchement
  C->>C: contexte d'appel : solution, pseudonyme, rôle, périmètre
  C->>S: action confirmée : renvoie le même jeton
  Note over S: vérifie son propre jeton,<br/>applique ses règles métier
```

Contenu du jeton (JWT signé en EdDSA, durée 15 minutes) :

```jsonc
{
  "iss": "plus",
  "aud": ["communalis", "plus"],
  "sub": "u_7f3a9c…",            // pseudonyme : HMAC de l'identifiant interne de PLUS, jamais l'identifiant lui-même
  "roles": ["usager"],
  "scope": "ask tools:read",
  "lang": "ee",
  "iat": 1797600000,
  "exp": 1797600900,
  "jti": "b1d2…"
}
```

| Règle | Pourquoi |
|---|---|
| `sub` est un pseudonyme propre à la solution | Communalis ne peut pas relier une personne de PLUS à une personne de SysWoe |
| Clé publique déclarée dans la fiche de branchement (`auth.jwks`) | La confiance passe par une fiche relue en revue |
| `aud` contient la solution | La solution peut vérifier le jeton quand Communalis le lui renvoie pour une action |
| `scope` sans `tools:act` | Aucune action possible, même confirmée |
| Pas de jeton (accès anonyme autorisé par la solution) | Réponses documentaires seulement ; pas de STM au-delà de la page ; aucune action |

## Communalis central

Communalis central a ses propres comptes, pour les contributeurs (dépôt et retrait de documents), la coordination HubCity et l'administration.

| Élément | Choix |
|---|---|
| Identifiant | Adresse électronique ou numéro de téléphone |
| Mot de passe | Haché en argon2id ; 10 caractères au moins ; vérification contre une liste de mots de passe courants |
| Session | Cookie `HttpOnly`, `Secure`, `SameSite=Lax`, 8 h ; jeton anti-CSRF sur les formulaires |
| Double facteur | TOTP obligatoire pour les rôles `coordination` et `admin` |
| Récupération | Par une personne de la coordination, en présentiel au WoeLab, tant qu'aucun envoi de SMS ou de courriel ne fonctionne hors ligne |
| Bibliothèques | `pwdlib` (argon2), `PyJWT`, `pyotp` |

**Pourquoi pas Keycloak dès la v1** : un serveur d'identité complet apporte la connexion unique entre solutions, mais c'est un service Java de plus d'un gigaoctet de mémoire à administrer, pour une machine partagée avec les modèles. Condition de révision : quand deux solutions au moins voudront une connexion unique HubCity. Le jeton délégué de la v1 a déjà la forme OIDC : le passage sera progressif.

## Les rôles

| Rôle | Peut | Ne peut pas |
|---|---|---|
| `usager` | Poser des questions, utiliser les outils de lecture, confirmer ses propres actions | Déposer ou retirer un document |
| `contributeur` | En plus : déposer, mettre à jour, retirer les documents de sa solution | Toucher aux documents d'une autre solution |
| `coordination` | En plus : voir les tableaux d'usage agrégés, valider des documents du socle HubCity | Lire une conversation |
| `admin` | Gérer les clés, les comptes, les sauvegardes | Lire une conversation (la RLS l'en empêche aussi) |
| `service` | Rôle technique : ingestion, simulateur, sauvegarde | Toute action pour une personne |

Personne, pas même l'administration, ne lit les conversations : ce n'est pas un droit à attribuer.

## La sécurité par ligne (RLS)

Les rôles et le périmètre décidés par l'API sont **aussi** appliqués par PostgreSQL, si bien qu'un bug de l'API ne suffit pas à exposer des données. L'API se connecte avec un rôle non propriétaire des tables, déclare la solution, le pseudonyme et le périmètre au début de chaque transaction (`set_config(…, true)`), et les politiques filtrent. Politiques, rôles de base de données et exemples : [Données et mémoire](./donnees-et-memoire#la-securite-par-ligne-rls).

## Le réseau

| Service | Exposé | Remarque |
|---|---|---|
| Caddy | Oui : 443 (et 80, redirigé) sur le réseau du WoeLab | Seule porte d'entrée |
| API FastAPI | Non : réseau interne Docker | Derrière Caddy |
| PostgreSQL | Non | Jamais publié, même sur la machine |
| Ollama | **Non, impératif** | Ollama n'a pas d'authentification : exposé, n'importe qui pourrait l'utiliser |
| `speech` | Non | Appelé par l'API seulement |
| Mosquitto | Réseau local du Lab (1883), TLS 8883 si des capteurs sont dehors | Identifiants par capteur, ACL |

## Les risques propres à un moteur à modèle de langue

| Risque | Parade dans Communalis |
|---|---|
| Injection de prompt par un document, une fiche ou un résultat d'outil | Contenu marqué comme données dans le prompt ; outils d'écriture seulement après confirmation humaine ; liste d'outils filtrée avant le modèle |
| Agentivité excessive | Trois niveaux, confirmation, budgets de pas, interdits sans outil ([Agent et actions](./agent-et-actions)) |
| Divulgation de données | RLS, périmètre par jeton, aucune donnée personnelle dans `knowledge` ni `metier` |
| Sortie non maîtrisée | Le composant échappe tout le texte (pas de HTML venu du modèle) ; liens limités aux sources |
| Déni de service par requêtes coûteuses | Quotas par solution et par personne ; durée maximale ; file d'attente du modèle |
| Chaîne d'approvisionnement | Images Docker et modèles épinglés par empreinte ; aucun téléchargement au démarrage |

## Secrets et traces

- Les secrets (clés, mots de passe de base et de MQTT, clé de chiffrement des sauvegardes) sont des **secrets Docker** lus dans `/run/secrets/`, jamais dans le dépôt ni dans les images. `.env` ne contient que des réglages non secrets.
- Journal d'audit : 12 mois, sans contenu. Journaux techniques : 30 jours, sans contenu des questions non plus.
- Signalement d'une faille : `SECURITY.md` du dépôt.
