# Conception technique : du prototype au moteur agentique

*Rédigé le 19 décembre 2026 à partir du travail du dépôt `communalis` (v0.1.0) et de l'atelier d'architecture du même jour. Statut : proposé, à valider par les quatre équipes.*

Communalis v0.1 fonctionne : un moteur commun répond avec ses sources, refuse quand il ne sait pas, et sert quatre solutions par une API et une fiche de branchement. La version suivante, **v1**, en fait un **moteur agentique** : une mémoire, des outils standardisés qu'un modèle de langue local sait appeler, la perception de capteurs, la voix et les langues locales, et des actions concrètes, toujours confirmées par une personne. Cette section décrit cette v1 couche par couche, de la conception au déploiement, et justifie chaque choix technique dans le cadre du bootcamp.

## Le flux en une image

```mermaid
flowchart TB
  P["<b>C1 · Portes d'entrée</b><br/>solutions, Communalis central, micro"]
  A["<b>C2 · Accès et sécurité</b><br/>Caddy, FastAPI, authentification,<br/>quotas, audit sans contenu"]:::secu
  E["<b>C3 · Entrée multimodale</b><br/>voix → texte, éwé → français"]
  O["<b>C4 · Orchestrateur LangGraph</b><br/>contexte, garde-fous, routeur,<br/>agent, vérification"]:::coeur
  T["<b>C5 · Outils</b><br/>déclarés par fiche"]
  R["<b>Sortie</b><br/>traduction, synthèse vocale,<br/>flux SSE"]
  C["<b>C8 · Perception</b><br/>capteurs → MQTT → ingestion"]
  M["<b>C6 · Modèles locaux</b><br/>Ollama, embeddings, speech"]:::modele
  D["<b>C7 · Données et mémoire</b><br/>PostgreSQL + pgvector, RLS"]
  X["<b>Hors de Communalis</b><br/>API des solutions, Open-Meteo"]:::ext

  P -->|"clé de la solution<br/>+ jeton de la personne"| A
  A -->|"contexte d'appel"| E
  E -->|"question en français"| O
  O -->|"appel d'outil"| T
  O -->|"réponse vérifiée"| R
  O -->|"inférence"| M
  T --> M
  T -->|"requêtes préparées"| D
  T -.->|"actions, météo"| X
  C -->|"relevés"| D
  R -.->|"affichage"| P

  classDef secu stroke:#B3261E,stroke-width:2px
  classDef coeur fill:#F8E7A0,color:#15140F,stroke-width:2px
  classDef modele fill:#FBF1C6,color:#15140F
  classDef ext stroke-dasharray:5 4
```

Une demande entre par une porte, passe l'accès et la sécurité, est transcrite et traduite si besoin, puis l'orchestrateur décide quels outils appeler. Les outils lisent les données sous RLS et appellent les modèles locaux. La réponse vérifiée repart par la sortie : traduction, synthèse vocale, flux vers l'écran.

### Le flux détaillé

```mermaid
flowchart TB
  subgraph C1["C1 · Portes d'entrée"]
    direction TB
    sol["<b>Solutions</b><br/>PLUS, SysWoe, SCoPE, Kiosk"]
    central["<b>Communalis central</b><br/>web, comptes propres"]
    micro["<b>Micro</b><br/>français ou éwé"]
  end

  subgraph C2["C2 · Accès et sécurité"]
    direction LR
    caddy["<b>Caddy</b><br/>TLS"] --> fastapi["<b>FastAPI</b><br/>validation"]
    fastapi --> authn["<b>Authentification</b><br/>clé, jeton délégué"]:::secu
    authn --> quotas["<b>Quotas</b><br/>budgets"]:::secu
    quotas --> audit["<b>Audit</b><br/>sans contenu"]:::secu
  end

  subgraph C3["C3 · Entrée multimodale"]
    direction LR
    asr["<b>ASR</b><br/>voix → texte"] --> langue["<b>Langue</b><br/>français, éwé"]
    langue --> trin["<b>Traduction</b><br/>éwé → français"]
  end

  subgraph C4["C4 · Orchestrateur LangGraph"]
    direction TB
    ctx["<b>Charger le contexte</b><br/>STM, fiche, prompt"] --> gf["<b>Garde-fous</b><br/>lignes rouges"]:::secu
    gf --> rt["<b>Routeur</b><br/>règles, petit modèle"]:::mixte
    rt --> direct["<b>Réponse directe</b>"]:::mixte
    rt --> agent["<b>Agent à outils</b><br/>4 pas au plus"]:::modele
    rt --> action["<b>Action</b><br/>après confirmation"]:::secu
    direct --> verif["<b>Vérification</b><br/>sources, nombres, dates"]:::secu
    agent --> verif
    action --> verif
    verif --> comp["<b>Composer</b>"]
  end

  subgraph C5["C5 · Outils, déclarés par fiche"]
    direction TB
    t1["<b>Connaissance et données</b><br/>repondre, chercher, orienter,<br/>rapprocher, composer"]
    t2["<b>Monde réel et langues</b><br/>etat_capteurs, traduire,<br/>transcrire, dire"]
    t3["<b>Actions et externe</b><br/>reserver_outil, meteo"]:::secu
    t3 -.-> ext["<b>API des solutions · Open-Meteo</b><br/>jeton délégué · réseau, cache"]:::ext
  end

  subgraph C6["C6 · Modèles locaux"]
    direction TB
    ollama["<b>Ollama</b><br/>modèle principal,<br/>petit modèle de routage"]:::modele
    emb["<b>Embeddings</b><br/>reranker en option"]
    speech["<b>Service speech</b><br/>ASR, traduction, synthèse"]
  end

  subgraph C7["C7 · Données et mémoire · PostgreSQL + pgvector, sous RLS"]
    direction TB
    knowledge["<b>knowledge</b> · LTM<br/>documents, vecteurs"] ~~~ memory["<b>memory</b> · STM<br/>conversations, 7 jours"]
    metier["<b>metier</b> · LTM<br/>référentiel, modélisation"] ~~~ authdb["<b>auth</b><br/>clés, comptes"]
    iot["<b>iot</b><br/>relevés, agrégats"] ~~~ auditdb["<b>audit</b><br/>sans contenu"]
  end

  subgraph C8["C8 · Perception"]
    direction LR
    sim["<b>Simulateur</b><br/>Python"] --> mqtt["<b>Mosquitto</b><br/>MQTT, ACL"]
    kits["<b>Kits SCoPE</b><br/>LoRa"]:::ext -.-> mqtt
    mqtt --> ingestion["<b>Ingestion</b><br/>validation, anomalies"]
  end

  subgraph S["Sortie · la réponse remonte vers la porte d'entrée"]
    direction LR
    trout["<b>Traduction</b><br/>français → éwé"] --> tts["<b>Synthèse vocale</b>"]
    tts --> sse["<b>Flux SSE</b><br/>étapes, jetons, sources"]
    sse --> aff["<b>Affichage</b><br/>« traduit automatiquement »"]
  end

  C1 -->|"clé de la solution + jeton de la personne"| C2
  C2 -->|"contexte d'appel"| C3
  C3 -->|"question en français"| C4
  C4 -->|"appel d'outil validé"| C5
  C5 -->|"embeddings, voix"| C6
  C4 -.->|"inférence"| C6
  C6 ~~~ C7
  C5 -->|"requêtes préparées"| C7
  C7 ~~~ C8
  C8 -->|"relevés validés"| C7
  C8 ~~~ S
  C4 -->|"réponse vérifiée"| S

  classDef secu stroke:#B3261E,stroke-width:2px
  classDef modele fill:#F8E7A0,color:#15140F
  classDef mixte fill:#FBF1C6,color:#15140F
  classDef ext stroke-dasharray:5 4
  style C4 fill:#F8E7A0,stroke:#CFC3A4
  style S fill:#FFFCF3,stroke:#15140F
```

Chaque couche est détaillée dans [Architecture en couches](./architecture). Le bouton **Agrandir** ouvre le diagramme à taille réelle. Une [version imprimable (SVG)](/diagrams/flux-communalis.svg) reprend le même flux.

## Les choix en bref

| Couche | Choix | Pourquoi, en une ligne | Détail |
|---|---|---|---|
| Portes d'entrée | Composant `<communalis-assistant>`, Communalis central, API pour les applications natives | Une solution s'intègre en deux lignes ou par un appel HTTP, sans dépendance | [API et intégration](./api-integration) |
| Accès | Caddy (TLS) devant FastAPI | FastAPI porte déjà la v0.1 et publie son contrat OpenAPI | [Sécurité](./securite-authentification) |
| Authentification | Clé ou jeton par solution, jeton de la personne délégué par la solution, comptes propres pour Communalis central | Communalis ne gère pas les comptes des habitants des solutions | [Sécurité](./securite-authentification) |
| Orchestration | LangGraph | Graphe d'états explicite, reprise après interruption, confirmation humaine, nombre de pas borné | [Moteur IA](./moteur-ia) |
| Modèles | Ollama, un modèle principal mesuré (gemma4:e4b) et un petit modèle de routage, en cascade | Sur CPU, deux grands modèles en parallèle se ralentissent l'un l'autre | [Moteur IA](./moteur-ia) |
| Outils | Une fiche YAML standard par outil ; les gestes v0.1 deviennent les premiers outils | Une seule déclaration donne l'outil de l'agent, l'adresse REST et, plus tard, MCP | [Outils](./outils) |
| Données | PostgreSQL seul : relationnel, `pgvector`, `JSONB` | Une base, une sauvegarde, une règle de sécurité (RLS) pour tout | [Données et mémoire](./donnees-et-memoire) |
| Mémoire | Long terme : connaissances et données métier. Court terme : état des conversations, avec durée de vie | L'agent doit reprendre une conversation et attendre une confirmation | [Données et mémoire](./donnees-et-memoire) |
| Perception | Capteurs simulés en Python, courtier MQTT Mosquitto, puis kits SCoPE réels | Le même chemin sert la simulation et le terrain | [Perception](./perception-iot) |
| Voix et langues | Modèles éwé de l'équipe (`tg_nlp_toolkit`), Whisper pour le français, MMS-TTS pour la synthèse | Réutiliser ce qui existe et le mesurer avant de promettre | [Voix et langues](./voix-et-langues) |
| Actions | Trois niveaux : lire, proposer, agir après confirmation ; jamais d'argent ni de modération | Un agent ne doit pas décider à la place des habitants | [Agent et actions](./agent-et-actions) |
| Déploiement | Docker Compose sur la machine du WoeLab, CI GitHub Actions, sauvegardes `pg_dump` | Reproductible, hors ligne, administrable par une personne | [Déploiement](./deploiement) |

Le registre complet, avec les alternatives écartées, est dans [Décisions techniques](./decisions).

## Ce que la proposition initiale a gardé, corrigé et ajouté

La proposition de l'équipe (atelier du 19 décembre) a été contrôlée point par point.

| Proposition | Verdict | Raison |
|---|---|---|
| Base de données en deux mémoires, long terme et court terme | **Gardé** | C'est la bonne séparation : ce qui dure (connaissances) et ce qui expire (conversations) |
| « LSTM » pour la mémoire à long terme | **Corrigé** : LTM (*long-term memory*) et STM (*short-term memory*) | LSTM désigne une architecture de réseau de neurones (*Long Short-Term Memory*), sans rapport avec une base de données |
| Le prompt système dans la mémoire à long terme | **Corrigé** : configuration versionnée dans le dépôt | Un prompt change par une revue de code, pas par une conversation ; il doit être relu et daté |
| PostgreSQL, pgvector, ChromaDB et MongoDB | **Corrigé** : PostgreSQL seul, avec `pgvector` et `JSONB` | ChromaDB double `pgvector` et MongoDB double `JSONB` : deux services, deux sauvegardes et deux trous dans la sécurité par lignes (RLS) en plus |
| Données des conversations en mémoire à court terme | **Gardé, avec conditions** | Remplace l'ADR 0008 (historique tenu par l'interface) : durée de vie courte, identifiant pseudonyme, effacement à la demande, aucun profilage |
| Plusieurs modèles en parallèle | **Corrigé** : une cascade | Sur CPU, deux modèles de langue se partagent les mêmes cœurs ; un petit modèle trie, le principal rédige seulement quand il le faut |
| Llama, « Qween », Gemma | **Gardé** : Llama, Qwen, Gemma, départagés par un banc d'essai | Le choix se fait sur la mesure (français, appel d'outils, latence, mémoire, licence), pas sur la réputation |
| LangChain / LangGraph | **Précisé** : LangGraph orchestre ; LangChain seulement pour quelques connecteurs | Une seule couche d'abstraction pour la logique, plus facile à lire et à déboguer |
| Fonctions exposées par des endpoints | **Gardé et étendu** | La même fiche produit l'outil de l'agent, l'adresse REST et, plus tard, l'outil MCP |
| Fiche standard par outil | **Gardé** et formalisé | Modèle de fiche et catalogue dans [Outils](./outils) |
| Simulation des capteurs avec « mskitto » ou « zurrik » | **Corrigé** : Mosquitto transporte, un script simule | Mosquitto est un courtier MQTT, il ne produit pas de données ; « zurrik » n'a pas été identifié et reste à préciser par l'équipe |
| Entrée vocale, sortie en langues locales | **Gardé, par étapes** | Éwé d'abord, avec les modèles de l'équipe ; kabiyè en synthèse vocale seulement, faute de modèle de traduction mesuré |
| État agentique qui agit | **Gardé, encadré** | Lire librement, proposer, agir après confirmation ; argent, crédit et modération restent interdits |
| Couche de sécurité RLS | **Gardé** et détaillé | Politiques par solution et par personne, rôle applicatif non propriétaire des tables |
| Système d'authentification | **Ajouté** | Deux niveaux : les solutions et les personnes |
| Modélisation des données (Jerry) | **Gardé** : le schéma métier lui revient | Cette section fixe les schémas de connaissance, de mémoire, de capteurs et d'audit autour du sien |
| Météo par Open-Meteo | **Gardé, marqué « réseau »** | Seul outil qui sort de la machine : cache, horodatage, réponse dégradée hors ligne (ADR 0002) |

## La démarche, de la conception au déploiement

| Étape | Dates | Ce qui a été fait ou reste à faire | Où le lire |
|---|---|---|---|
| 1. Cadrage | 1–3 déc. | Vision, inventaire de l'existant, contraintes | [01](/01-contexte-et-vision), [02](/02-inventaire-existant), [04](/04-contraintes) |
| 2. Cas d'usage | 3–11 déc. | Cas par solution, priorités, faisabilité | [03](/03-cas-usage), [Solutions](/solutions/), [Faisabilité](/faisabilite/) |
| 3. Architecture v0.1 | 3–8 déc. | Service local, RAG avant entraînement, contrat d'API, pas de profilage | [05](/05-architecture), [ADR 0001 à 0006](/adr/0001-rag-avant-entrainement) |
| 4. Données et connaissances | 7–17 déc. | Manifeste de provenance, un dossier par solution, situations concrètes | [06](/06-donnees-et-connaissances), [ADR 0011](/adr/0011-situations-concretes) |
| 5. Prototype v0.1 | 8–17 déc. | Moteur commun, six gestes, fiches de branchement, maquettes | [09](/09-inference), [10](/10-integration), [15](/15-cas-usage-du-moteur), [ADR 0007 à 0010](/adr/0010-moteur-commun-et-norme-de-branchement) |
| 6. Évaluation | continu | 96 questions, Recall@4 = 1,0, refus et lignes rouges = 1,0 ; jeu encore petit | [11](/11-evaluation-et-gouvernance), [Journal](/journal) |
| 7. Conception v1 | 19 déc. | Mémoire, outils, orchestrateur, perception, voix, actions, authentification | Cette section |
| 8. Construction v1 | janv.–févr. 2027 | Lots 1 à 5 du [plan de migration](./deploiement#plan-de-migration-de-la-v0-1-a-la-v1) | [Déploiement](./deploiement) |
| 9. Déploiement | à chaque lot | Docker Compose sur la machine du WoeLab, sauvegardes, supervision | [Déploiement](./deploiement) |
| 10. Exploitation | ensuite | Revue des corpus, recalibrage, mesures de terrain, gouvernance | [11](/11-evaluation-et-gouvernance) |

Les dates des étapes 8 à 10 sont des propositions : elles dépendent de la machine cible et de l'accès aux données réelles des solutions.

## Ordre de lecture

1. [Cadre et exigences](./cadre) : ce qui s'impose à toute la conception.
2. [Architecture en couches](./architecture) : le diagramme détaillé et le trajet d'une demande.
3. [Données et mémoire](./donnees-et-memoire) : PostgreSQL, LTM, STM, schémas et RLS.
4. [Moteur IA](./moteur-ia) : modèles, cascade, graphe LangGraph, garde-fous.
5. [Outils](./outils) : la fiche standard et le catalogue.
6. [API et intégration](./api-integration) : l'API commune et les portes d'entrée.
7. [Perception](./perception-iot) : capteurs simulés puis réels.
8. [Voix et langues](./voix-et-langues) : éwé, kabiyè, français.
9. [Agent et actions](./agent-et-actions) : ce que l'agent peut faire, et sous quelles conditions.
10. [Sécurité et authentification](./securite-authentification).
11. [Déploiement](./deploiement) : services, machine, CI, sauvegardes, plan de migration.
12. [Décisions techniques](./decisions) : le registre des choix et des alternatives.
