# Architecture en couches

Communalis v1 est un service unique, découpé en huit couches. Une demande descend de la porte d'entrée jusqu'aux données, la réponse remonte, vérifiée, traduite et dite à voix haute si besoin. Chaque couche a une seule responsabilité et peut être remplacée sans toucher aux autres.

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

*Bouton **Agrandir** : diagramme à taille réelle. [Version imprimable (SVG)](/diagrams/flux-communalis.svg).*

## Les couches

### C1 · Portes d'entrée

**Rôle** : recevoir la demande là où se trouve la personne, sans qu'elle installe quoi que ce soit.

| Porte | Pour qui | Technologie | Statut |
|---|---|---|---|
| Composant `<communalis-assistant>` dans une solution web (SysWoe, SCoPE) | Usagers des solutions | Composant web sans dépendance, Shadow DOM ([ADR 0007](/adr/0007-integration-widget-api-mcp)) | Existe (v0.1) |
| Fenêtre Communalis dans une application native (PLUS Android) ou Bubble (Kiosk) | Usagers des solutions | Appel HTTP à l'API, depuis le serveur de la solution | Contrat publié |
| Communalis central | Tout HubCity, coordination | Application web à la charte, comptes propres | Maquette (v0.1), comptes en v1 |
| Micro (voix) | Personnes qui préfèrent parler, ou lisent peu | Enregistrement dans le composant, envoi à `/v2/speech/transcribe` | v1 |
| Agents externes | Autres outils d'IA | Serveur MCP sur les mêmes outils | Plus tard ([ADR 0010](/adr/0010-moteur-commun-et-norme-de-branchement)) |

**Ne fait pas** : aucune porte ne parle directement aux modèles ou à la base. Toutes passent par l'API.

### C2 · Accès et sécurité

**Rôle** : laisser entrer les bonnes demandes, au bon périmètre, et en garder une trace sans contenu.

- **Caddy** termine le TLS, sert les fichiers statiques (composant, Communalis central) et transmet à l'API. Choisi pour son certificat local automatique et sa configuration en dix lignes, plus simple que Nginx pour une machine administrée par une personne.
- **FastAPI** valide chaque requête (Pydantic), identifie la solution appelante, vérifie le jeton de la personne, applique les quotas et écrit le journal d'audit (empreinte, solution, outils appelés, durée, jamais le texte).
- Détail des jetons, des rôles et de la RLS : [Sécurité et authentification](./securite-authentification).

**Entrée** : requête HTTP. **Sortie** : un contexte d'appel fiable `{solution, personne pseudonyme, rôle, périmètre, langue}` transmis à l'orchestrateur.

### C3 · Entrée multimodale

**Rôle** : transformer ce que la personne a dit ou écrit en une question en français, la langue pivot du corpus.

1. **Voix** : l'audio est transcrit par l'ASR (`faster-whisper` pour le français, modèle éwé de l'équipe pour l'éwé).
2. **Langue** : détection sur le texte (ou choix explicite de la personne).
3. **Traduction** vers le français si la question est en éwé, en gardant la question d'origine pour la réponse.

Le texte d'origine et sa traduction circulent ensemble : la réponse affiche « traduit automatiquement » tant que les locuteurs n'ont pas validé la qualité ([Voix et langues](./voix-et-langues)).

### C4 · Orchestrateur

**Rôle** : décider quoi faire de la demande, appeler les outils dans le bon ordre, et garantir les garde-fous. C'est un **graphe LangGraph** à état explicite, pas une boucle libre.

```mermaid
flowchart TB
  debut(["début"]) --> ctx["<b>Charger le contexte</b><br/>STM, fiche, lignes rouges, prompt"]
  ctx --> gf["<b>Garde-fous d'entrée</b><br/>lignes rouges, données personnelles"]:::secu
  gf --> rt["<b>Routeur</b><br/>règles, puis petit modèle si ambigu"]:::mixte
  rt -->|"documentaire, donnée, capteur"| direct["<b>Réponse directe</b><br/>un outil, rédaction si utile"]:::mixte
  rt -->|"plusieurs outils"| agent["<b>Agent à outils</b><br/>ReAct"]:::modele
  agent -->|"4 pas au plus"| agent
  rt -->|"action"| prep["<b>Préparer l'action</b><br/>outil, paramètres, résumé"]:::mixte
  prep --> conf["<b>Confirmation</b><br/>interrupt : la personne décide"]:::secu
  conf -->|"confirmée"| exec["<b>Exécuter l'action</b><br/>API de la solution, idempotence"]:::secu
  direct --> verif["<b>Vérification</b><br/>sources, nombres, dates ; sinon repli"]:::secu
  agent --> verif
  exec --> verif
  verif --> comp["<b>Composer</b><br/>réponse, sources, suites, trace"]
  conf -.->|"refusée ou expirée"| comp
  gf -.->|"ligne rouge : refus motivé"| comp
  rt -.->|"hors périmètre : orienter"| comp
  comp --> fin(["fin"])

  classDef secu stroke:#B3261E,stroke-width:2px
  classDef modele fill:#F8E7A0,color:#15140F
  classDef mixte fill:#FBF1C6,color:#15140F
```

| Nœud | Ce qu'il fait | Modèle de langue ? |
|---|---|---|
| **Charger le contexte** | Lit l'état de la conversation (STM), la fiche de la solution, ses lignes rouges, le prompt système versionné | Non |
| **Garde-fous d'entrée** | Applique les lignes rouges de la solution (et de toutes en mode transversal), masque les données personnelles évidentes | Non |
| **Routeur** | Classe la demande : documentaire, donnée vivante, capteur, action, orientation vers une autre solution, hors périmètre | Règles d'abord, petit modèle si ambigu |
| **Réponse directe** | Cas le plus fréquent : un seul outil (Répondre) suffit | Non, ou modèle principal pour rédiger |
| **Agent à outils** | Boucle ReAct bornée : le modèle choisit un outil, lit le résultat, recommence, 4 pas au plus | Oui |
| **Préparer l'action** | Construit la proposition d'action et ses paramètres, sans l'exécuter | Oui ou règles |
| **Confirmation** | Interrompt le graphe (`interrupt`), attend la réponse de la personne, reprend au même point | Non |
| **Vérification** | Chaque phrase doit s'appuyer sur un résultat d'outil cité ; nombres, dates et noms présents dans les sources ; sinon repli extractif | Non |
| **Composer** | Assemble la réponse, les sources, les suites possibles, la trace | Non |

Le détail du graphe, des modèles et des prompts est dans [Moteur IA](./moteur-ia).

### C5 · Outils

**Rôle** : faire le travail réel, de façon déterministe et vérifiable. Le modèle de langue choisit et formule ; les outils cherchent, calculent et agissent.

| Famille | Exemples | Effet | Source |
|---|---|---|---|
| Connaissance | `repondre`, `chercher`, `orienter` | Lecture | Gestes v0.1 |
| Données des solutions | `rapprocher` (annonces, outils), `composer` (parcours), `disponibilites_outils` | Lecture | Gestes v0.1, API des solutions |
| Monde réel | `etat_capteurs`, `alertes_capteurs` | Lecture | Base `iot` |
| Externe | `meteo` (Open-Meteo) | Lecture, réseau | Internet, avec cache |
| Langues | `traduire`, `transcrire`, `dire` | Calcul | Modèles locaux |
| Actions | `reserver_outil`, `deposer_brouillon_fiche`, `signaler_kit_plein` | Écriture, confirmée | API de la solution |

Chaque outil a une **fiche standard** (entrées, données, environnement, sorties, risques) : [Outils](./outils).

### C6 · Modèles

**Rôle** : fournir le calcul neuronal, tous servis sur la machine.

| Modèle | Rôle | Service |
|---|---|---|
| Modèle principal (gemma4:e4b mesuré ; Qwen ou Llama en concurrence) | Rédiger, choisir des outils dans les cas ambigus | Ollama |
| Petit modèle de routage (1 à 2 milliards de paramètres, à mesurer) | Classer une demande ambiguë, extraire des paramètres | Ollama |
| Embeddings multilingues | Recherche dense, situations concrètes | Processus de l'API |
| Reranker (option) | Reclasser les passages | Processus de l'API |
| ASR, traduction, synthèse vocale | Voix et langues locales | Service `speech` |

### C7 · Données et mémoire

**Rôle** : garder ce qui dure et ce qui expire, au même endroit, sous les mêmes règles.

Une seule base **PostgreSQL** avec l'extension `pgvector`, en cinq schémas : `knowledge` (connaissances, LTM), `metier` (modélisation des solutions, LTM), `memory` (conversations, STM), `iot` (relevés et agrégats), `audit`. Les originaux des documents restent des fichiers, référencés par le manifeste. Détail : [Données et mémoire](./donnees-et-memoire).

### C8 · Perception

**Rôle** : faire entrer l'état du terrain, sans que le modèle lise un flux brut.

Capteurs simulés (puis kits SCoPE réels) → courtier **MQTT Mosquitto** → service d'ingestion → table `iot.releve` → agrégats par fenêtre → outils `etat_capteurs`. Détail : [Perception](./perception-iot).

## Le trajet d'une demande

Exemple : dans PLUS, une personne demande au micro, en éwé, quoi faire à Bè samedi et s'il pleuvra.

```mermaid
sequenceDiagram
  autonumber
  actor P as Personne
  participant S as PLUS
  participant A as API Communalis
  participant G as Orchestrateur
  participant O as Outils et données
  participant M as Modèles locaux
  P->>S: question au micro, en éwé
  S->>A: audio, clé de PLUS, jeton délégué
  Note over A: authentification, quotas,<br/>audit sans contenu
  A->>M: transcrire, puis traduire en français
  M-->>A: question en français
  A->>G: message dans la conversation (thread_id)
  G->>O: charger le contexte (STM, fiche, lignes rouges)
  Note over G: garde-fous, routeur à règles
  G->>O: composer_parcours(Bè, samedi), meteo(Lomé, samedi)
  O-->>G: résultats et sources
  G->>M: rédiger à partir des seuls résultats
  M-->>G: réponse, en flux
  Note over G: vérification : heures,<br/>lieux, prévision
  G->>O: enregistrer l'état (STM, 7 jours)
  G-->>A: réponse vérifiée
  A->>M: traduire en éwé, synthèse vocale
  A-->>S: flux SSE : réponse, sources, audio
  S-->>P: réponse en éwé et en français
```

Les mêmes étapes, avec la couche concernée et la durée visée :

| # | Couche | Ce qui se passe | Durée visée sur CPU |
|---|---|---|---|
| 1 | C1 | Le composant envoie l'audio à `POST /v2/speech/transcribe`, puis le texte à `POST /v2/conversations/{id}/messages` avec le jeton de la personne | — |
| 2 | C2 | Caddy, puis FastAPI : clé de PLUS valide, jeton de la personne valide, périmètre = PLUS + socle HubCity ; audit par empreinte | < 50 ms |
| 3 | C3 | ASR éwé → texte ; langue = éwé ; traduction vers le français | 2 à 6 s |
| 4 | C4 | Contexte chargé (conversation, fiche PLUS, lignes rouges) ; garde-fous passés | < 50 ms |
| 5 | C4 | Routeur : « parcours » + « météo » reconnus par règles, sans modèle | < 20 ms |
| 6 | C5 | `composer(quartier="Bè", jour="samedi")` puis `meteo(lieu="Lomé", jour="samedi")` | < 1 s, plus le réseau |
| 7 | C4 | Rédaction par le modèle principal, à partir des seuls résultats d'outils | 10 à 30 s, en flux |
| 8 | C4 | Vérification : heures, lieux et prévision présents dans les résultats | < 50 ms |
| 9 | C3 | Traduction de la réponse en éwé, synthèse vocale | 2 à 6 s |
| 10 | C1 | Affichage : réponse en éwé, version française, sources, étiquette « traduit automatiquement », bouton « écouter » | — |
| 11 | C7 | L'état de la conversation est enregistré (STM, 7 jours au plus) ; l'audio n'est pas gardé | < 50 ms |

Les étapes 3, 7 et 9 dominent. D'où trois règles : ne pas appeler le modèle quand une règle suffit, servir la réponse en flux, et proposer la réponse extractive immédiate pendant que le modèle rédige (comportement déjà en place en v0.1).

### Une action

« Réserve-moi une perceuse au kiosque de Djidjolé pour samedi » dans Kiosk Kollectif :

1. Routeur : action. L'agent appelle `disponibilites_outils` (lecture) et trouve une perceuse libre.
2. **Préparer l'action** construit `reserver_outil(outil, kiosque, date)` et une phrase claire : « Je réserve la perceuse P-12 au kiosque de Djidjolé, samedi 9 h à 18 h. Vous confirmez ? »
3. **Confirmation** : le graphe s'interrompt ; son état est enregistré dans la STM. La personne répond « oui » (ou ferme la page : la proposition expire après 15 minutes).
4. L'outil appelle l'API de Kiosk avec le jeton délégué de la personne et une clé d'idempotence. Kiosk crée la réservation, avec ses propres règles.
5. La réponse cite la confirmation de Kiosk ; le journal d'audit garde l'action, la solution et le résultat, sans le texte.

### Un capteur

« Quels kits sont pleins à Bè ? » dans SCoPE : routeur « capteur » → `etat_capteurs(zone="Bè", seuil=0.8)` → résumé horodaté (3 kits à plus de 80 %, un kit muet depuis 26 h) → réponse étiquetée « relevés SCoPE du 19/12 à 10 h 15 » avec l'anomalie signalée.

## Ce que l'architecture exclut

- Pas de SQL écrit par le modèle : les outils exécutent des requêtes préparées.
- Pas d'accès direct de Communalis aux bases des solutions : il passe par leurs API, avec leurs règles.
- Pas de boucle d'agent sans limite : 4 pas d'outil au plus, 2 appels au modèle principal par demande en cible.
- Pas de service distant dans le chemin de réponse, sauf l'outil météo, marqué et remplaçable.
- Pas d'orchestration de conteneurs (Kubernetes) ni de file de messages générale : démesuré pour une machine.
