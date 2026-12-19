# 06 — Données et connaissances : collecter, structurer, stocker, gouverner

Complète la *Fiche collecte et stockage* du dossier de préparation, appliquée ici aux quatre solutions.

## 1. Principe

On ne collecte pas « des données » : on collecte ce qui permet de répondre aux **questions réelles** d'un scénario (doc 03). On commence donc par écrire 30 à 50 questions d'utilisateurs, puis on cherche les sources qui y répondent.

## 2. Ce qu'on collecte, par solution

| Solution | Corpus textuel prioritaire | Données structurées | Autres |
|---|---|---|---|
| **PLUS** | Fiches acteurs (biographies, activités), fiches lieux, événements, textes d'expositions, CGU, politique de confidentialité | Table acteurs / lieux / événements avec `zone`, dates, catégories | Coordonnées GPS des lieux |
| **SCoPE** | Processus de collecte, matières acceptées, règles de points, FAQ, partenaires de recyclage | Collectes (date, zone, poids), kits (id, état, dernier relevé), prix de rachat | Relevés capteurs (voir 3) |
| **SysWoe** | Charte collective, conditions d'adhésion, règles de conversion, crédits mutuels, FAQ, calendrier des Pop Up | Offres et demandes (catégorie, zone) — **jamais de soldes individuels** | — |
| **Kiosk** | Catalogue d'outils, **fiches d'usage et de sécurité par outil**, conditions de location, charte du don diaspora | Outils (id, état, disponibilité), réservations agrégées | Photos d'outils |
| **HubCity** | Vision, glossaire (LowHighTech, WoeLab, WOE…), organisation des WoeLabs | — | — |

**Point d'attention Kiosk** : les fiches de sécurité n'existent pas dans le document ; elles sont à **rédiger avec un artisan ou technicien et à faire valider** avant tout usage. Une IA qui improviserait des consignes de sécurité est un risque réel.

## 3. Données de capteurs (volet « monde réel »)

Format minimal d'un relevé :

| Champ | Exemple | Remarque |
|---|---|---|
| `sensor_id` | `scope-kit-0042` | Identifiant de kit, **sans lien nominatif** public |
| `ts_utc` | `2026-12-08T10:15:00Z` | ISO 8601, UTC |
| `metric` | `fill_level` | `fill_level`, `battery`, `rssi`… |
| `value` | `0.74` | Fraction 0–1 pour le remplissage |
| `unit` | `ratio` | Unité explicite |
| `zone` | `Apedokoe` | Maille de quartier, pas d'adresse |
| `quality_flag` | `ok` | `ok`, `suspect`, `missing`, `calibration` |

Règles : agréger à 15 minutes pour l'IA, détecter les trous (kit silencieux > 24 h), conserver l'horodatage d'ingestion. Stockage de démonstration : SQLite (schéma de la fiche de collecte et de stockage fournie séparément) ; TimescaleDB seulement si le volume le justifie.

Tant qu'aucun relevé réel n'est accessible, les démonstrations utilisent des **données simulées explicitement étiquetées**.

## 4. Manifeste du corpus (`data/manifest.jsonl`)

Une ligne par document source. Champs obligatoires (contrôlés par `communalis-validate-manifest`) : `doc_id`, `title`, `solution`, `source`, `license`, `consent`, `sensitivity`, `path`, `sha256`.

```json
{"doc_id":"plus-fiche-0007","title":"Fiche acteur — …","solution":"plus",
 "source":"Base PLUS, export du 2026-12-08","license":"CC-BY-SA (à confirmer)",
 "consent":"écrit — acteur informé","sensitivity":"public","zone":"Lomé","language":"fr",
 "path":"data/solutions/plus/collections/acteur-0007.md","sha256":"…"}
```

Un document dont le manifeste est incomplet, dont le hash ne correspond plus ou qui est « sensible » sans consentement **n'est pas indexé** : l'ingestion s'arrête et liste les erreurs.

## 5. Organisation du stockage

Un dossier par solution, un seul index pour toutes (ADR 0010). Chaque équipe travaille dans son dossier sans gêner les autres.

```
data/
├── manifest.jsonl            registre de provenance, versionné : la source de vérité
├── solutions/
│   ├── _modele/              fiche vierge à copier
│   ├── hubcity/              socle commun, lisible par toutes les solutions
│   ├── plus/ · syswoe/ · scope/ · kiosk/
│   │   ├── solution.yml      fiche de branchement : gestes, vocabulaire, partage, lignes rouges
│   │   ├── documents/        textes relus, en Markdown
│   │   ├── collections/      données à lignes : fiches (.md) ou offres (.jsonl)
│   │   └── sources/          originaux (PDF, présentations), jamais versionnés
├── processed/                chunks.jsonl, reconstructible avec make ingest
├── index/                    index vectoriel en option, reconstructible
└── eval/                     questions d'évaluation
```

### Où ranger un document reçu

| Ce qu'on reçoit | Où | Ensuite |
|---|---|---|
| Un PDF, une présentation, un document Word | `sources/` | Écrire une version Markdown relue dans `documents/` |
| Une liste : outils, annonces, lieux, événements | `collections/` | Une ligne ou une fiche par élément |
| Une donnée qui change chaque heure : disponibilité, remplissage | Nulle part dans `data/` | La déclarer `form: live, state: attendu` dans la fiche ; elle sera lue en direct |
| Un document de travail d'équipe | `documents/` avec `audience: equipe` | Il reste hors des réponses au public |
| Un document avec des noms, des soldes, des adresses | Nulle part | Section 6 |

L'original n'est jamais lu par le moteur. Une personne relit la version Markdown : elle retire ce qui ne doit pas sortir et découpe en sections, car chaque section devient un passage citable.

### Comment Communalis puise dans ces dossiers

1. L'ingestion lit le manifeste, pas les dossiers. Un fichier non déclaré est ignoré, et `make check` le signale.
2. Chaque passage garde sa solution, son quartier, son audience et sa licence.
3. Une question posée dans une solution cherche dans ses passages et dans le socle HubCity.
4. Une question posée à Communalis central cherche partout où la solution a choisi `sharing: ecosystem`.
5. Si la réponse est ailleurs, Communalis nomme la solution et la personne décide d'élargir (doc 10, section 5).

Un index unique suffit : le filtre par solution se fait à la recherche. Le corpus actuel compte quelques centaines de passages et répond en quelques millisecondes.

### Documents reçus des autres équipes

| Solution | Document | Ce qui en a été fait |
|---|---|---|
| Kiosk Kollectif | Cinq cas d'usage de l'équipe | Résumé dans `kiosk/documents/`, réservé aux équipes ; accord écrit à obtenir |
| Kiosk Kollectif | Catalogue | Absent. Dix outils fictifs servent à la démonstration |
| SCoPE | Synthèse du projet | Résumé dans `scope/documents/` |
| SysWoe | Synthèse du projet | Résumé dans `syswoe/documents/` |

### Situations concrètes et repères publics

Chaque solution a un document `cas-concrets.md` : des situations dites avec les mots des habitants, et une réponse courte (format dans `data/solutions/README.md`, décision dans l'ADR 0011). Elles ont été rédigées par l'équipe Communalis et ne contiennent que ce que disent les synthèses. Ce qui manque est écrit dans la réponse, et fait la liste de travail des équipes :

| Équipe | À fournir | À valider |
|---|---|---|
| SCoPE | Numéro EcoBeep, plastiques acceptés, valeur des points, conditions du kit, quartiers desservis, délai de passage | 15 situations, choix des repères publics |
| SysWoe | Texte de la charte, démarche et frais de conversion, calcul de la fonte, critères du crédit mutuel, partenaires, calendrier des Pop Up | 14 situations |
| Kiosk Kollectif | Adresse et horaires du conteneur, caution, règles de casse et de retard, pourcentage de la diaspora, vrai catalogue | 13 situations |
| PLUS | Critères pour être référencé, façon de signaler un contenu ou de demander un retrait, mise en ligne d'une visite virtuelle | 11 situations |
| Coordination HubCity | Horaires du WoeLab, présentation de HubCity | 15 situations |

`scope/documents/reperes-publics.md` est à part : il résume des textes publics (décret togolais n° 2011-003 sur les sachets, rapport sur la combustion des déchets, presse) et nomme chaque source dans la réponse. Une information de presse se périme : la date est donnée, et la réponse invite à vérifier.

## 6. Niveaux de sensibilité

| Niveau | Exemples | Règle |
|---|---|---|
| `public` | Fiches publiées sur PLUS, vision HubCity | Indexable, citable |
| `interne` | Synthèses de projet, procédures WoeLab | Indexable, mais usage limité au WoeLab / bootcamp tant que la licence n'est pas précisée |
| `sensible` | Données personnelles, messagerie, soldes, adresses, savoirs restreints | **Jamais renvoyé** par le moteur ; ne pas indexer sans décision explicite des détenteurs |

**Jamais dans le corpus** : messagerie privée PLUS, soldes et transactions individuelles SysWoe, adresses et noms des ménages SCoPE, pièces d'identité et paiements des emprunteurs Kiosk.

## 6 bis. Langues locales

- UTF-8 en normalisation NFC (caractères de l'éwé : ɖ, ɛ, ɔ, ŋ, ƒ, ʋ).
- Une ligne par paire parallèle, avec `source_lang`, `target_lang`, `valide_par_locuteur` (oui/non).
- Ne jamais mélanger traduction automatique et traduction validée sans étiquette.
- **À inventorier** : ressources publiques existantes (corpus parallèles, modèles de traduction multilingues) et travaux de la communauté d'IA africaine. Leur licence et leur qualité sont à vérifier avant usage.

## 7. Protocole de collecte (rappel)

1. Identifier la source et son propriétaire.
2. Obtenir l'autorisation et noter la finalité.
3. Ranger l'original dans `sources/` de la solution et écrire la version Markdown relue.
4. Déclarer **immédiatement** le document : `python -m communalis.knowledge.register <fichier>` remplit le manifeste et calcule le hash.
5. Contrôler (`make check SOLUTION=<id>`), ingérer (`make ingest`), relire 20 chunks au hasard.

## 8. Qualité et couverture

| Contrôle | Seuil |
|---|---|
| Manifeste complet | 100 % |
| Texte lisible, pas de caractères corrompus | 100 % |
| Doublons | 0 |
| Couverture des questions d'évaluation par une source | ≥ 85 % (le reste est marqué « hors corpus ») |
| Relecture humaine de 20 chunks | Aucun contresens |

Le **jeu d'évaluation précède la collecte massive** : il révèle quelles données manquent.

## 9. Gouvernance minimale à adopter le 4 décembre

1. **Propriétaire de chaque corpus** nommé (une personne côté solution).
2. **Droit de retrait** : tout document peut être retiré de l'index sur demande (suppression par `doc_id`).
3. **Finalité limitée** : usage pour Communalis uniquement, sauf accord.
4. **Hébergement local** par défaut ; aucune copie vers un service externe sans décision.
5. **Journal des consentements** (`data/consents.csv`).
6. **Revue** du manifeste avant le gel du 17 décembre.
