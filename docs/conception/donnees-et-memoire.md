# Données et mémoire

Communalis v1 garde toutes ses données dans **une seule base PostgreSQL**, avec l'extension `pgvector` pour les vecteurs et le type `JSONB` pour les documents semi-structurés. Elle y range deux mémoires : la **mémoire à long terme** (LTM), qui dure et se gouverne, et la **mémoire à court terme** (STM), qui expire.

## Pourquoi PostgreSQL seul

La proposition initiale comptait quatre stockages : PostgreSQL, pgvector, ChromaDB et MongoDB. pgvector est une extension de PostgreSQL, pas un service. ChromaDB et MongoDB, eux, en ajouteraient deux.

| Besoin | Avec quatre stockages | Avec PostgreSQL seul |
|---|---|---|
| Vecteurs (recherche dense) | ChromaDB ou pgvector | `pgvector`, index HNSW |
| Documents souples (fiches, annonces, relevés bruts) | MongoDB | Colonnes `JSONB`, indexables (GIN) |
| Données relationnelles (modélisation, comptes) | PostgreSQL | PostgreSQL |
| Recherche plein texte en français | À ajouter | `tsvector` avec la configuration `french` |
| Sécurité par ligne (RLS) | Sur PostgreSQL seulement : Chroma et Mongo y échappent | Une règle couvre tout, vecteurs compris |
| Transactions | Impossible entre les quatre | Une transaction couvre document, extraits et vecteurs |
| Sauvegarde et restauration | Quatre outils, quatre états à aligner | Un `pg_dump` |
| Mémoire et services sur la machine | 3 serveurs | 1 serveur |

À l'échelle visée (quelques dizaines de milliers d'extraits, quelques millions de relevés), PostgreSQL suffit largement. **Conditions de révision** : plus de 5 millions de vecteurs, ou des temps de recherche au-dessus de 200 ms mesurés sur la machine cible.

## Les deux mémoires

| | Mémoire à long terme (LTM) | Mémoire à court terme (STM) |
|---|---|---|
| Contient | Connaissances des communautés (documents, extraits, vecteurs, collections), référentiel commun et modélisation des données, relevés de capteurs agrégés | État des conversations : messages, résultats d'outils, action en attente de confirmation |
| Durée | Tant que le consentement tient | 7 jours au plus après le dernier message, puis purge |
| Qui l'écrit | L'ingestion, après relecture et déclaration au manifeste | L'orchestrateur, à chaque étape du graphe |
| Lien avec une personne | Aucun | Un identifiant pseudonyme, propre à chaque solution |
| Sert à | Répondre avec des sources | Reprendre une conversation, comprendre une relance, attendre une confirmation |
| Schémas | `knowledge`, `metier`, `iot` | `memory` |

### Ce qui n'est pas de la mémoire

- **Le prompt système** est de la configuration. Il vit dans le dépôt (`prompts/*.md`), passe en revue de code et porte une version. Le journal d'audit enregistre la version utilisée pour chaque réponse.
- **Les fiches de branchement** (`data/solutions/<id>/solution.yml`) et **les fiches d'outils** (`tools/*.yml`) sont aussi de la configuration versionnée. Elles sont chargées au démarrage et recopiées dans le schéma `ref` pour que la RLS puisse s'y référer.
- **Les préférences d'une personne** ne sont pas gardées d'une conversation à l'autre ([ADR 0005](/adr/0005-pas-de-profilage)). La langue choisie est un réglage de l'interface, pas une donnée du serveur.

### STM et ADR 0008

L'[ADR 0008](/adr/0008-questions-de-relance) confiait l'historique à l'interface pour ne rien garder côté serveur. Un agent en a besoin côté serveur : il doit reprendre son graphe après une confirmation, et une application native ne peut pas toujours renvoyer l'historique. La v1 remplace donc l'ADR 0008 par une STM côté serveur, sous quatre conditions :

1. **Pseudonyme** : la solution transmet un identifiant opaque de la personne (`sub`), jamais un nom ni un numéro de téléphone.
2. **Durée de vie** : 7 jours après le dernier message, puis effacement par une tâche quotidienne. Une solution peut demander moins.
3. **Effacement à la demande** : « Nouvelle conversation » et `DELETE /v2/conversations/{id}` effacent tout de suite.
4. **Aucun usage secondaire** : la STM ne sert ni à l'évaluation, ni à l'entraînement, ni au profilage. Le journal d'audit reste sans contenu.

## Les schémas

```
communalis (base PostgreSQL)
├── ref        solutions, outils, zones : recopiés des fiches au démarrage
├── knowledge  documents, extraits, vecteurs, collections          LTM
├── metier     référentiel commun et modélisation des données     LTM
├── iot        capteurs, relevés, agrégats                        LTM
├── memory     conversations et points de reprise du graphe       STM
├── auth       clients des solutions, comptes de Communalis central
└── audit      événements sans contenu
```

Les tables principales et leurs liens :

```mermaid
erDiagram
  SOLUTION ||--o{ DOCUMENT : "déclare"
  DOCUMENT ||--|{ EXTRAIT : "découpé en"
  SOLUTION ||--o{ LIEU : "gère"
  ZONE ||--o{ LIEU : "contient"
  LIEU ||--o{ CAPTEUR : "accueille"
  CAPTEUR ||--o{ RELEVE : "mesure"
  SOLUTION ||--o{ CONVERSATION : "ouvre"
  CONVERSATION ||--o{ ACTION_EN_ATTENTE : "propose"
  SOLUTION {
    text id PK
    text nom
  }
  DOCUMENT {
    text id PK
    text solution_id FK
    text licence
    text consentement
    text sensibilite
    text partage
    timestamptz retire_le
  }
  EXTRAIT {
    text id PK
    text document_id FK
    text type
    jsonb meta
    tsvector tsv
    vector embedding
  }
  ZONE {
    text id PK
    text nom
  }
  LIEU {
    text id PK
    text solution_id FK
    text zone_id FK
    float latitude
    float longitude
  }
  CAPTEUR {
    text id PK
    text lieu_id FK
    boolean simule
  }
  RELEVE {
    text capteur_id FK
    timestamptz mesure_le
    float valeur
  }
  CONVERSATION {
    uuid thread_id PK
    text solution_id FK
    text sujet "pseudonyme"
    timestamptz expire_le
  }
  ACTION_EN_ATTENTE {
    uuid id PK
    uuid thread_id FK
    text outil
    uuid idempotence
    text statut
  }
```

### `knowledge` : les connaissances

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE knowledge.document (
  id            text PRIMARY KEY,                 -- identifiant du manifeste, ex. plus-resume-0001
  solution_id   text NOT NULL REFERENCES ref.solution(id),
  titre         text NOT NULL,
  source        text NOT NULL,                    -- d'où vient l'original
  licence       text NOT NULL,
  consentement  text NOT NULL,                    -- référence de l'accord
  sensibilite   text NOT NULL DEFAULT 'public'
                CHECK (sensibilite IN ('public', 'interne', 'sensible')),
  partage       text NOT NULL DEFAULT 'solution'
                CHECK (partage IN ('solution', 'ecosystem')),
  empreinte     text NOT NULL,                    -- SHA-256 du fichier relu
  version       integer NOT NULL DEFAULT 1,
  valide_par    text NOT NULL,
  cree_le       timestamptz NOT NULL DEFAULT now(),
  retire_le     timestamptz                       -- retrait : l'extrait disparaît des recherches
);

CREATE TABLE knowledge.extrait (
  id            text PRIMARY KEY,
  document_id   text NOT NULL REFERENCES knowledge.document(id) ON DELETE CASCADE,
  solution_id   text NOT NULL,
  type          text NOT NULL DEFAULT 'passage'
                CHECK (type IN ('passage', 'situation', 'fiche', 'annonce')),
  texte         text NOT NULL,
  meta          jsonb NOT NULL DEFAULT '{}',      -- horaires, lieu, zone, champs de fiche
  tsv           tsvector GENERATED ALWAYS AS (to_tsvector('french', texte)) STORED,
  embedding     vector(768)                       -- multilingual-e5-base : 768 dimensions
);

CREATE INDEX extrait_tsv  ON knowledge.extrait USING gin (tsv);
CREATE INDEX extrait_meta ON knowledge.extrait USING gin (meta);
CREATE INDEX extrait_vec  ON knowledge.extrait USING hnsw (embedding vector_cosine_ops);
```

Les **collections** de la v0.1 (annonces SysWoe, fiches PLUS, outils Kiosk) deviennent des extraits de type `fiche` ou `annonce`, l'enregistrement complet dans `meta`. C'est ce que MongoDB aurait stocké.

**Recherche** : la v0.1 calcule le BM25 en Python, et il reste la référence tant que le corpus tient en mémoire. La v1 ajoute la recherche plein texte de PostgreSQL et la recherche vectorielle, fusionnées par rang réciproque (RRF), avec le même seuil de refus. Le passage de BM25 à `tsvector` ne se fait que si le jeu d'évaluation ne baisse pas.

### `metier` : le référentiel commun et la modélisation

La modélisation des données métier revient à **Jerry Noumonvi** (équipe 1), qui l'a déjà conduite pour Kiosk Kollectif. Ce schéma suit trois règles :

1. **Chaque solution reste la source de vérité de ses données.** Communalis lit par leurs API (outils) ou garde un miroir en lecture de ce qu'elles publient, jamais l'inverse.
2. **Le référentiel commun** est ce que toutes partagent : quartiers et zones, lieux géolocalisés, catégories, unité WOE (1 WOE = 1 FCFA). C'est la base du géo-RAG.
3. **Pas de donnée personnelle** dans ce schéma : un kiosque, un lieu, un événement, oui ; un emprunteur, non.

```sql
CREATE TABLE metier.zone (
  id      text PRIMARY KEY,                       -- ex. lome-be
  nom     text NOT NULL,
  ville   text NOT NULL DEFAULT 'Lomé',
  parent  text REFERENCES metier.zone(id)
);

CREATE TABLE metier.lieu (
  id           text PRIMARY KEY,
  solution_id  text NOT NULL REFERENCES ref.solution(id),
  nom          text NOT NULL,
  type         text NOT NULL,                     -- kiosque, point de collecte, lieu culturel, marché
  zone_id      text REFERENCES metier.zone(id),
  latitude     double precision,
  longitude    double precision,
  attributs    jsonb NOT NULL DEFAULT '{}'
);
```

Les tables propres à chaque solution (outils et réservations de Kiosk, fiches de PLUS, annonces de SysWoe, kits de SCoPE) sont décrites par Jerry dans ce schéma, en miroir des modèles de chaque équipe (voir [le modèle de données de Kiosk](/solutions/kiosk/modele-de-donnees)).

### `memory` : la mémoire à court terme

LangGraph enregistre l'état du graphe après chaque nœud grâce à son *checkpointer* PostgreSQL (`langgraph-checkpoint-postgres`). Ses tables sont créées dans le schéma `memory`. Communalis y ajoute une table de conversations, qui porte la durée de vie et le lien avec la solution.

```sql
CREATE TABLE memory.conversation (
  thread_id    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  solution_id  text NOT NULL REFERENCES ref.solution(id),
  sujet        text NOT NULL,                     -- identifiant pseudonyme transmis par la solution
  langue       text NOT NULL DEFAULT 'fr',
  cree_le      timestamptz NOT NULL DEFAULT now(),
  dernier_le   timestamptz NOT NULL DEFAULT now(),
  expire_le    timestamptz NOT NULL DEFAULT now() + interval '7 days'
);

CREATE INDEX conversation_expiration ON memory.conversation (expire_le);

CREATE TABLE memory.action_en_attente (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id     uuid NOT NULL REFERENCES memory.conversation(thread_id) ON DELETE CASCADE,
  outil         text NOT NULL,
  parametres    jsonb NOT NULL,
  resume        text NOT NULL,                    -- la phrase montrée à la personne
  idempotence   uuid NOT NULL DEFAULT gen_random_uuid(),
  expire_le     timestamptz NOT NULL DEFAULT now() + interval '15 minutes',
  statut        text NOT NULL DEFAULT 'proposee'
                CHECK (statut IN ('proposee', 'confirmee', 'refusee', 'expiree', 'executee', 'echouee'))
);
```

La purge quotidienne supprime les conversations expirées et les points de reprise LangGraph de leurs `thread_id`.

### `iot`, `auth`, `audit`

```sql
CREATE TABLE iot.capteur (
  id           text PRIMARY KEY,                  -- ex. scope-kit-0042
  solution_id  text NOT NULL REFERENCES ref.solution(id),
  type         text NOT NULL,                     -- remplissage, température, humidité
  lieu_id      text REFERENCES metier.lieu(id),
  simule       boolean NOT NULL DEFAULT false,
  actif        boolean NOT NULL DEFAULT true
);

CREATE TABLE iot.releve (
  capteur_id   text NOT NULL REFERENCES iot.capteur(id),
  mesure_le    timestamptz NOT NULL,
  grandeur     text NOT NULL,
  valeur       double precision NOT NULL,
  brut         jsonb,
  PRIMARY KEY (capteur_id, mesure_le, grandeur)
);

CREATE TABLE audit.evenement (
  id              bigserial PRIMARY KEY,
  le              timestamptz NOT NULL DEFAULT now(),
  trace_id        uuid NOT NULL,
  solution_id     text NOT NULL,
  empreinte       text NOT NULL,                  -- empreinte de la question, jamais le texte
  route           text NOT NULL,                  -- documentaire, capteur, action…
  outils          text[] NOT NULL DEFAULT '{}',
  nb_sources      integer NOT NULL DEFAULT 0,
  refus           boolean NOT NULL DEFAULT false,
  action_statut   text,
  modele          text,
  prompt_version  text,
  duree_ms        integer NOT NULL
);
```

Le schéma `auth` est décrit dans [Sécurité et authentification](./securite-authentification).

## La sécurité par ligne (RLS)

L'API se connecte avec un rôle **`communalis_app`** qui ne possède aucune table : la RLS s'applique donc à lui, sans exception. Au début de chaque transaction, elle déclare qui appelle :

```sql
SELECT set_config('app.solution_id', 'plus', true),       -- true : valable pour la transaction seulement
       set_config('app.sujet',       'u_7f3a…', true),
       set_config('app.perimetre',   'solution', true);  -- ou 'ecosystem'
```

Puis les politiques filtrent chaque table :

```sql
ALTER TABLE knowledge.extrait ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge.extrait FORCE ROW LEVEL SECURITY;

-- Une solution lit ses extraits, ceux du socle HubCity, et ceux que les autres partagent
-- quand la question est élargie à tout l'écosystème. Les documents sensibles ou retirés ne sortent jamais.
CREATE POLICY lecture_extraits ON knowledge.extrait FOR SELECT TO communalis_app
USING (
  EXISTS (
    SELECT 1 FROM knowledge.document d
    WHERE d.id = extrait.document_id
      AND d.retire_le IS NULL
      AND d.sensibilite <> 'sensible'
      AND (
        d.solution_id = current_setting('app.solution_id', true)
        OR d.solution_id = 'hubcity'
        OR (d.partage = 'ecosystem' AND current_setting('app.perimetre', true) = 'ecosystem')
      )
  )
);

ALTER TABLE memory.conversation ENABLE ROW LEVEL SECURITY;
ALTER TABLE memory.conversation FORCE ROW LEVEL SECURITY;

-- Une personne ne voit que ses conversations, et seulement depuis la solution où elle les a ouvertes.
CREATE POLICY ses_conversations ON memory.conversation FOR ALL TO communalis_app
USING (
  solution_id = current_setting('app.solution_id', true)
  AND sujet = current_setting('app.sujet', true)
)
WITH CHECK (
  solution_id = current_setting('app.solution_id', true)
  AND sujet = current_setting('app.sujet', true)
);
```

| Rôle | Utilisé par | Droits |
|---|---|---|
| `communalis_owner` | Migrations (Alembic) | Propriétaire des tables ; jamais utilisé par l'API |
| `communalis_app` | API et orchestrateur | Lecture des connaissances, écriture de la STM et de l'audit, sous RLS |
| `communalis_ingest` | Ingestion des documents et des relevés | Écriture dans `knowledge` et `iot` |
| `communalis_backup` | Sauvegarde | Lecture seule avec `BYPASSRLS` (sinon `pg_dump` échoue sur les tables protégées), utilisable seulement depuis la machine |

Les points de reprise de LangGraph n'ont pas de colonne `solution_id` : l'API n'y accède que par un `thread_id` qu'elle a d'abord trouvé dans `memory.conversation`, donc sous RLS.

## Outils de la couche de données

| Besoin | Choix | Pourquoi |
|---|---|---|
| Serveur | PostgreSQL 16 ou plus, image `pgvector/pgvector` | Extension prête, une image officielle |
| Accès depuis Python | SQLAlchemy 2 et psycopg 3 | psycopg 3 est aussi celui du checkpointer LangGraph : un seul pilote |
| Migrations | Alembic | Versionne le schéma avec le code, revue en PR |
| Recherche vectorielle | `pgvector`, HNSW, distance cosinus | Bon rappel sans réglage fin, adapté aux mises à jour fréquentes |
| Plein texte | `tsvector` `french`, index GIN | Sans extension supplémentaire |
| Purge de la STM | Tâche quotidienne `communalis purge` lancée par le conteneur `scheduler` | Pas d'extension `pg_cron` à installer |

## Cycle de vie d'une connaissance

1. L'équipe dépose l'original dans `data/solutions/<id>/sources/` (non versionné).
2. Elle relit, rédige ou nettoie dans `documents/` ou `collections/`, et déclare le document au manifeste : licence, consentement, sensibilité, partage ([doc 06](/06-donnees-et-connaissances)).
3. `make validate` contrôle le manifeste ; `make ingest` découpe, calcule les vecteurs et écrit `knowledge.document` et `knowledge.extrait` dans une transaction.
4. `make eval` vérifie que le jeu d'évaluation ne baisse pas ; sinon, l'ingestion est annulée.
5. **Retrait** : `retire_le` est rempli, l'extrait disparaît des recherches au même instant ; l'effacement physique suit à la prochaine ingestion.
