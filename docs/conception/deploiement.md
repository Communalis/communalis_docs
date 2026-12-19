# Déploiement

Communalis v1 se déploie avec **Docker Compose sur une seule machine du WoeLab**. Objectif inchangé depuis la v0.1 ([doc 08](/08-deploiement)) : une installation reproductible, hors ligne, redémarrable en cinq minutes par quelqu'un qui n'a pas écrit le code.

## Les services

| Service | Image | Rôle | Mémoire estimée |
|---|---|---|---|
| `caddy` | `caddy:2` | TLS, fichiers statiques (composant, Communalis central), relais vers l'API | 50 Mo |
| `api` | Image du dépôt (Python 3.12) | FastAPI, orchestrateur LangGraph, outils, embeddings | 1,5 Go |
| `postgres` | `pgvector/pgvector` (PostgreSQL 16 ou plus) | LTM, STM, capteurs, audit | 1 à 2 Go |
| `ollama` | `ollama/ollama` | Modèle principal et petit modèle de routage | 4 à 7 Go selon les modèles retenus |
| `speech` | Image du dépôt (`services/speech`) | ASR, traduction, synthèse vocale | 2 à 3 Go |
| `mosquitto` | `eclipse-mosquitto:2` | Courtier MQTT | 20 Mo |
| `iot` | Image du dépôt | Ingestion et agrégation des relevés | 150 Mo |
| `simulateur` | Image du dépôt, profil `demo` | Capteurs simulés | 50 Mo |
| `scheduler` | Image du dépôt | Purge de la STM, sauvegardes, rafraîchissement des agrégats | 100 Mo |

Ces chiffres sont des **estimations à mesurer** sur la machine cible. Ils donnent l'ordre de grandeur de la machine à demander.

## La machine cible

| Configuration | Ce qu'elle permet |
|---|---|
| 8 Go de RAM, CPU seul | v0.1 complète ; v1 sans la voix, avec un seul modèle de langue de 4 B au plus |
| **16 Go de RAM, CPU 8 cœurs, SSD 256 Go** (recommandé) | v1 complète sur CPU : modèle principal, petit modèle de routage, voix, capteurs |
| 32 Go de RAM ou un GPU de 8 Go | Modèle principal plus grand, réponses plus rapides, plusieurs demandes en parallèle |

À vérifier avant l'installation (liste complète dans le [doc 08](/08-deploiement#_1-questions-a-poser-avant-tout-machine-cible)) : architecture du processeur, alimentation et onduleur, accès au réseau local du Lab, et qui administre la machine après le bootcamp.

## Le fichier Compose

```yaml
# docker-compose.yml : Communalis v1, machine du WoeLab
name: communalis

x-app: &app
  image: communalis:${COMMUNALIS_VERSION:-1.0.0}
  env_file: .env
  restart: unless-stopped
  networks: [interne]

services:
  caddy:
    image: caddy:2
    ports: ["80:80", "443:443"]
    volumes:
      - ./deploy/Caddyfile:/etc/caddy/Caddyfile:ro
      - ./web:/srv/web:ro
      - caddy_data:/data
    networks: [interne, lab]
    restart: unless-stopped
    depends_on: [api]

  api:
    <<: *app
    command: uvicorn communalis.api.main:app --host 0.0.0.0 --port 8000 --workers 2
    secrets: [db_app_password, solution_keys_pepper]
    depends_on:
      postgres: { condition: service_healthy }
    healthcheck:
      test: ["CMD", "python", "-c", "import urllib.request; urllib.request.urlopen('http://localhost:8000/ready')"]
      interval: 30s
      timeout: 5s
      retries: 3

  postgres:
    image: pgvector/pgvector:pg17
    environment:
      POSTGRES_DB: communalis
      POSTGRES_USER: communalis_owner
      POSTGRES_PASSWORD_FILE: /run/secrets/db_owner_password
    secrets: [db_owner_password]
    volumes: [pgdata:/var/lib/postgresql/data]
    networks: [interne]
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U communalis_owner -d communalis"]
      interval: 10s
      retries: 5

  ollama:
    image: ollama/ollama
    environment:
      OLLAMA_MAX_LOADED_MODELS: "2"
      OLLAMA_NUM_PARALLEL: "1"
      OLLAMA_KEEP_ALIVE: "-1"
    volumes: [ollama:/root/.ollama]
    networks: [interne]          # jamais publié : Ollama n'a pas d'authentification
    restart: unless-stopped

  speech:
    <<: *app
    image: communalis-speech:${COMMUNALIS_VERSION:-1.0.0}
    volumes: [speech_models:/models:ro]
    profiles: ["voix"]

  mosquitto:
    image: eclipse-mosquitto:2
    ports: ["1883:1883"]         # réseau local du Lab seulement (pare-feu de la machine)
    volumes:
      - ./deploy/mosquitto:/mosquitto/config:ro
      - mosquitto_data:/mosquitto/data
    networks: [interne, lab]
    restart: unless-stopped

  iot:
    <<: *app
    command: communalis iot ingest
    secrets: [db_ingest_password, mqtt_ingest]
    depends_on: [postgres, mosquitto]

  simulateur:
    <<: *app
    command: communalis iot simulate --kits 20
    secrets: [mqtt_simulateur]
    profiles: ["demo"]

  scheduler:
    <<: *app
    command: communalis scheduler      # purge STM chaque nuit, pg_dump chaque nuit, agrégats toutes les 15 min
    secrets: [db_app_password, db_backup_password, backup_key]
    volumes: [./backups:/backups]

networks:
  interne: { internal: true }
  lab: {}

volumes: { pgdata: {}, ollama: {}, speech_models: {}, mosquitto_data: {}, caddy_data: {} }

secrets:
  db_owner_password:    { file: ./secrets/db_owner_password }
  db_app_password:      { file: ./secrets/db_app_password }
  db_ingest_password:   { file: ./secrets/db_ingest_password }
  db_backup_password:   { file: ./secrets/db_backup_password }
  solution_keys_pepper: { file: ./secrets/solution_keys_pepper }
  mqtt_ingest:          { file: ./secrets/mqtt_ingest }
  mqtt_simulateur:      { file: ./secrets/mqtt_simulateur }
  backup_key:           { file: ./secrets/backup_key }
```

Commandes usuelles :

| Commande | Effet |
|---|---|
| `docker compose up -d` | Démarre le service, sans voix ni simulation |
| `docker compose --profile voix --profile demo up -d` | Avec la voix et les capteurs simulés |
| `docker compose run --rm api alembic upgrade head` | Applique les migrations de la base |
| `docker compose run --rm api communalis ingest` | Réingère les connaissances depuis le manifeste |
| `docker compose exec ollama ollama list` | Vérifie les modèles installés |

## Le kit hors ligne

La machine du WoeLab peut n'avoir Internet que par moments. Tout ce qui est lourd est donc préparé ailleurs et apporté :

1. Images Docker exportées (`docker save`) dans un fichier par version.
2. Modèles Ollama : le dossier du volume `ollama`, copié après `ollama pull` des modèles retenus.
3. Modèles vocaux et d'embeddings : dossier `speech_models` et cache du modèle d'embeddings, avec leurs empreintes SHA-256.
4. Le dépôt à la version taguée, les secrets à part, sur une clé distincte.

**Au démarrage, Communalis ne télécharge rien.** Un modèle absent est signalé par `/ready` et la fonction correspondante se replie (génération extractive, pas de voix).

## L'intégration continue

GitHub Actions, à chaque PR et sur `main` (le flux `ci.yml` du dépôt, étendu) :

| Étape | Outil | Bloquant |
|---|---|---|
| Style et erreurs | `ruff check`, `ruff format --check` | Oui |
| Tests | `pytest`, avec une base PostgreSQL de service (`pgvector/pgvector`) | Oui |
| Fiches | `make check` : fiches de branchement et fiches d'outils | Oui |
| Évaluation | `make eval` sur le jeu de questions, sans modèle (extractif) | Oui si une métrique baisse |
| Contrat | Différence de `openapi-v2.json` : un champ retiré fait échouer | Oui |
| Images | Construction des images `communalis` et `communalis-speech`, analyse de vulnérabilités | Oui pour une faille critique |
| Évaluation avec modèle | Banc complet, sur la machine cible ou une machine équivalente | Non, lancée à la main avant une version |

Une version = un tag `vX.Y.Z`, un `CHANGELOG.md` à jour, des images construites et le kit hors ligne correspondant.

## Sauvegarde et reprise

| Quoi | Comment | Fréquence | Conservation |
|---|---|---|---|
| Base PostgreSQL | `pg_dump -Fc` par le rôle `communalis_backup`, chiffré (`age`) | Chaque nuit | 14 nuits, 8 semaines |
| Originaux des documents | Copie de `data/solutions/*/sources/` | Chaque semaine | 8 semaines |
| Configuration | Le dépôt Git, les secrets sur un support à part | À chaque changement | — |
| Modèles | Le kit hors ligne de la version | À chaque version | 2 versions |

Une **restauration d'essai** a lieu chaque mois sur une autre machine : une sauvegarde jamais restaurée n'est pas une sauvegarde. La STM n'est pas restaurée au-delà de sa durée de vie.

## La supervision

- `GET /health` : le processus répond. `GET /ready` : base, Ollama, `speech` et Mosquitto joignables, modèles présents.
- Journaux en JSON, sans contenu des questions, 30 jours.
- Indicateurs agrégés (par solution et par jour) tirés de `audit.evenement` : nombre de demandes, taux de refus, outils appelés, durée médiane, actions confirmées ou expirées. Visibles par la coordination dans Communalis central.
- Alerte simple (courriel ou message à l'administrateur quand le réseau le permet) si `/ready` échoue 5 minutes ou si une sauvegarde manque.

## Plan de migration de la v0.1 à la v1

La v1 se construit en six lots. Chaque lot se termine par une version utilisable ; l'API `/v1` reste en service tout du long.

| Lot | Contenu | Critère de sortie |
|---|---|---|
| **1 · Socle de données** | PostgreSQL et pgvector, Alembic, migration du manifeste et des extraits vers `knowledge`, RLS, clés de solution en base | `make eval` identique à la v0.1 ; tests de RLS : aucune fuite entre solutions |
| **2 · Outils** | Fiches `tools/*.yml` pour les six gestes, `GET /v2/tools`, `:invoke`, contrôle des fiches | Les six gestes appelables par `/v1` et par `/v2/tools` avec les mêmes résultats |
| **3 · Orchestrateur et STM** | Graphe LangGraph, `/v2/conversations` en flux, checkpointer, purge, composant v2 | Banc d'appel d'outils ≥ 90 % ; premier mot < 5 s en médiane sur la machine cible |
| **4 · Perception et météo** | Mosquitto, simulateur, ingestion, outils capteurs, outil météo avec cache | Scénarios de démonstration rejoués ; anomalies signalées dans 100 % des cas d'essai |
| **5 · Voix et langues** | Service `speech`, ASR, traduction, synthèse ; banc vocal | Seuils du [banc vocal](./voix-et-langues#le-banc-d-essai-vocal) atteints, ou fonction gardée « expérimentale » |
| **6 · Actions et comptes** | Jetons délégués, actions confirmées avec une solution pilote (Kiosk), comptes de Communalis central | Tests d'actions et de lignes rouges à 100 % ; revue de gouvernance signée |

Ordre justifié : le lot 1 sécurise les données avant tout le reste ; les lots 2 et 3 apportent l'essentiel de la valeur ; la voix et les actions dépendent de modèles et d'API de solutions qui ne sont pas encore prêts.
