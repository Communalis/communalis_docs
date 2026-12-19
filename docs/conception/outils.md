# Outils : la fiche standard et le catalogue

Un outil est une fonction que Communalis peut appeler pour chercher, calculer ou agir. **Chaque outil est décrit par une fiche YAML**, relue en revue de code, comme les fiches de branchement des solutions ([ADR 0010](/adr/0010-moteur-commun-et-norme-de-branchement)). De cette seule fiche, le moteur tire trois choses : l'outil proposé au modèle de langue, une adresse REST que les solutions peuvent appeler directement, et plus tard l'outil MCP.

```mermaid
flowchart LR
  fiche["<b>tools/nom.yml</b><br/>fiche d'outil"] --> agent["<b>Outil LangGraph</b><br/>nom, description, schéma"]
  fiche --> rest["<b>POST /v2/tools/nom:invoke</b><br/>pour les solutions"]
  fiche -.-> mcp["<b>Outil MCP</b><br/>plus tard"]
  fiche --> tests["<b>Tests générés</b><br/>schéma, exemples, refus"]
```

## La fiche standard

Elle suit les quatre rubriques du tableau d'atelier, **entrée, données, environnement, sortie**, et y ajoute ce qu'il faut pour la sécurité et la maintenance.

```yaml
# tools/composer_parcours.yml : fiche d'outil, norme 1
norme: "1"
nom: composer_parcours                # snake_case, verbe d'abord, unique
version: 1.2.0                        # semver : majeure = changement cassant des entrées ou sorties
geste: composer                       # geste du moteur (doc 15), ou "action"
proprietaire: equipe-2-plus           # qui maintient et répond des erreurs
statut: disponible                    # prevu | experimental | disponible | retire

description: >                        # ce que lit le modèle de langue : quoi, quand, quand ne pas l'utiliser
  Compose la journée d'une personne dans un quartier de Lomé à partir des fiches PLUS :
  lieux ouverts, événements datés, durées de visite. À utiliser pour « que faire à … ».
  Ne pas utiliser pour une question sur un seul lieu (utiliser repondre).

entree:                               # JSON Schema, validé avant tout appel
  type: object
  required: [quartier, jour]
  properties:
    quartier: { type: string, description: "Quartier de Lomé, ex. Bè" }
    jour: { type: string, format: date }
    moment: { type: string, enum: [matin, apres-midi, soir, journee], default: journee }
  additionalProperties: false

donnees:                              # ce que l'outil lit ou écrit
  lit: [knowledge.extrait (type fiche, solution plus), metier.lieu]
  ecrit: []
  personnelles: non                   # non | pseudonymes | oui (interdit sans revue de gouvernance)
  sources_citees: oui                 # chaque élément du résultat renvoie à un extrait

environnement:
  execution: local                    # local | reseau | solution (appel à l'API d'une solution)
  dependances: []                     # services nécessaires : postgres, ollama, speech, mqtt, internet
  delai_max_ms: 2000
  cache: { duree: 10m, cle: [quartier, jour, moment] }
  hors_ligne: complet                 # complet | degrade | indisponible

sortie:                               # JSON Schema du résultat
  type: object
  required: [etapes, sources]
  properties:
    etapes: { type: array, items: { $ref: "#/defs/etape" } }
    fermes: { type: array, items: { type: string } }
    sources: { type: array, items: { $ref: "#/defs/source" } }

effet: lecture                        # lecture | proposition | ecriture
risque: faible                        # faible | moyen | eleve
confirmation: non                     # oui obligatoire pour toute écriture
roles: [usager, contributeur, coordination]
solutions: [plus, hubcity]            # solutions qui peuvent l'appeler (en plus de la fiche de branchement)
lignes_rouges: [profilage_utilisateur]
quota: { par_minute: 30 }

erreurs:
  QUARTIER_INCONNU: "Le quartier n'est pas dans le référentiel : demander lequel."
  AUCUNE_FICHE: "Aucune fiche ouverte ce jour-là : le dire, ne rien inventer."

exemples:                             # servent de documentation, de prompt et de tests
  - demande: "Que faire à Bè samedi après-midi ?"
    entree: { quartier: "Bè", jour: "2026-12-19", moment: apres-midi }
    attendu: { min_etapes: 1, cite: true }
  - demande: "Un parcours à Paris"
    attendu: { erreur: QUARTIER_INCONNU }

tests: tests/outils/test_composer_parcours.py
documentation: docs/15-cas-usage-du-moteur.md#composer
```

### Les règles de la fiche

| Règle | Pourquoi |
|---|---|
| La `description` dit aussi **quand ne pas** utiliser l'outil | C'est ce qui évite le plus d'erreurs de choix d'un petit modèle |
| `additionalProperties: false` sur l'entrée | Le modèle ne peut pas glisser un paramètre imprévu |
| `effet: ecriture` impose `confirmation: oui` et `risque` au moins `moyen` | Contrôlé par `make check` : une fiche qui l'oublie est refusée |
| `personnelles: oui` exige une revue de gouvernance signée dans la PR | [ADR 0005](/adr/0005-pas-de-profilage) |
| `execution: reseau` impose `hors_ligne: degrade` ou `indisponible` et un cache | [ADR 0002](/adr/0002-local-first) |
| Au moins deux exemples, dont un cas d'erreur | Ils deviennent des tests et une partie du prompt |
| Version semver ; une version majeure garde l'ancienne active un mois | Les solutions ont le temps de suivre |

## Le catalogue v1

Les six gestes de la v0.1 deviennent les premiers outils, sans réécriture : la fiche décrit le code qui existe déjà.

| Outil | Geste | Effet | Exécution | Statut | Solutions |
|---|---|---|---|---|---|
| `repondre` | Répondre | Lecture | Local | Disponible (v0.1) | Toutes |
| `chercher` | Chercher | Lecture | Local | Disponible (v0.1) | Toutes |
| `orienter` | Orienter | Lecture | Local | Disponible (v0.1) | Toutes |
| `rapprocher` | Rapprocher | Lecture | Local | Disponible (v0.1) | SysWoe (annonces), Kiosk (outils) |
| `composer_parcours` | Composer | Lecture | Local | Disponible (v0.1) | PLUS |
| `structurer_fiche` | Structurer | Proposition | Local, modèle | Disponible (v0.1) | PLUS |
| `disponibilites_outils` | Rapprocher | Lecture | Solution (API Kiosk) | Prévu v1 | Kiosk |
| `etat_capteurs` | Prévenir | Lecture | Local (`iot`) | Prévu v1 | SCoPE |
| `alertes_capteurs` | Prévenir | Lecture | Local (`iot`) | Prévu v1 | SCoPE |
| `meteo` | — | Lecture | Réseau (Open-Meteo), cache 1 h | Prévu v1 | PLUS, SCoPE, Kiosk |
| `traduire` | Traduire | Calcul | Local (`speech`) | Expérimental v1 | Toutes |
| `transcrire` | Traduire | Calcul | Local (`speech`) | Expérimental v1 | Toutes |
| `dire` | Traduire | Calcul | Local (`speech`) | Expérimental v1 | Toutes |
| `reserver_outil` | Action | Écriture, confirmée | Solution (API Kiosk) | Prévu v1 | Kiosk |
| `deposer_brouillon_fiche` | Action | Écriture, confirmée | Solution (API PLUS) | Prévu v1 | PLUS |
| `signaler_kit_plein` | Action | Écriture, confirmée | Solution (API SCoPE) | Prévu v1 | SCoPE |

Les outils qui touchent à l'argent ou à un compte (créditer des WOE, accorder un crédit mutuel, suspendre un membre, modérer une fiche) **n'existent pas** et ne seront pas créés : ce sont des lignes rouges de SysWoe et de PLUS ([Agent et actions](./agent-et-actions)).

## Le cycle de vie d'un outil

1. **Proposer** : une issue « nouvel outil » avec le cas d'usage (modèle du [doc 15](/15-cas-usage-du-moteur)).
2. **Écrire la fiche** dans `tools/`, statut `experimental`.
3. **Coder** la fonction dans `src/communalis/tools/<nom>.py`, avec les exemples comme tests.
4. **Contrôler** : `make check` valide la fiche (schémas, règles ci-dessus) ; `make test` et `make eval` passent.
5. **Revue** : une personne de l'équipe propriétaire et une de l'équipe Moteur IA ; revue de gouvernance si l'outil écrit ou touche des données personnelles.
6. **Publier** : statut `disponible`. L'outil apparaît dans `GET /v2/tools` et dans les outils de l'agent, pour les solutions autorisées.
7. **Retirer** : statut `retire`, l'outil reste un mois en lecture seule pour les solutions qui l'appellent, puis disparaît.
