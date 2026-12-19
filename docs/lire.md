# Guide de lecture

Ce site rassemble toute l'étude de **Communalis**, conduite pendant le Bootcamp Communalis (1er–22 décembre 2026, WoeLab Lomé) : la conception du service comme intelligence centrale des solutions HubCity (SysWoe, SCoPE, Kiosk Kollectif, PLUS), les cas d'usage, la faisabilité technique et les ressources produites.

## Par où commencer

| Vous voulez… | Lisez |
|---|---|
| Comprendre le projet en dix minutes | [Contexte et vision](/01-contexte-et-vision), puis [Communalis dans les quatre solutions](/solutions/) |
| Voir ce que Communalis fait dans une solution | Les onglets [SysWoe](/solutions/syswoe/), [SCoPE](/solutions/scope/), [Kiosk Kollectif](/solutions/kiosk/), [PLUS](/solutions/plus/) |
| Savoir ce qui est faisable, quand et à quelles conditions | [Faisabilité : synthèse](/faisabilite/) et [Plan d'exécution](/faisabilite/execution) |
| Construire ou intégrer | [Conception technique v1](/conception/), [Norme de branchement](/10-integration), [Cas d'usage du moteur](/15-cas-usage-du-moteur), [Interface et design](/14-interface-et-design) |
| Préparer ou fournir des données | [Données et connaissances](/06-donnees-et-connaissances), [Collecte et stockage des données](/preparation/collecte-donnees) |
| Voir le résultat attendu | [Maquette interactive](/ressources/maquette) |

## Le dossier d'étude

| # | Document | Question à laquelle il répond |
|---|---|---|
| 01 | [Contexte et vision](/01-contexte-et-vision) | Qu'est-ce que Communalis, et qu'attend-on de lui ? |
| 02 | [Inventaire de l'existant](/02-inventaire-existant) | Que possédons-nous réellement (données, code, matériel, équipes) ? |
| 03 | [Cas d'usage](/03-cas-usage) | Que peut faire Communalis, pour qui, et dans quel ordre ? |
| 04 | [Contraintes](/04-contraintes) | Quelles limites techniques, éthiques et organisationnelles s'imposent ? |
| 05 | [Architecture](/05-architecture) | Comment est-il construit ? |
| 06 | [Données et connaissances](/06-donnees-et-connaissances) | Quoi collecter, comment le stocker et le gouverner ? |
| 07 | [Modèles et entraînement](/07-modeles-et-entrainement) | Quels modèles, entraînés (ou non) comment ? |
| 08 | [Déploiement](/08-deploiement) | Comment l'installer sur la machine cible du WoeLab ? |
| 09 | [Inférence](/09-inference) | Comment répondre vite, juste et avec sources ? |
| 10 | [La norme de branchement](/10-integration) | Comment une solution se branche-t-elle sur Communalis ? |
| 11 | [Évaluation et gouvernance](/11-evaluation-et-gouvernance) | Comment savoir que ça marche et que c'est légitime ? |
| 12 | [Plan du bootcamp](/12-plan-bootcamp) | Que faire, quand, et qui ? |
| 13 | [Questions ouvertes](/13-questions-ouvertes) | Ce qu'il faut encore demander aux organisateurs |
| 14 | [Interface et design](/14-interface-et-design) | À quoi ressemble Communalis dans les écrans des solutions ? |
| 15 | [Cas d'usage du moteur](/15-cas-usage-du-moteur) | Que sait faire le moteur, et comment une équipe trouve-t-elle ses propres cas ? |

Les études suivantes approfondissent chaque solution dans son onglet (vue d'ensemble, cas d'usage, étude technique, intégration), avec une méthode commune décrite dans [Cas d'usage : méthode](/cas-usage/) et [Faisabilité : synthèse](/faisabilite/). Les décisions structurantes sont consignées dans les [ADR](/adr/0001-rag-avant-entrainement). La suite, du prototype v0.1 au moteur agentique v1, est décrite couche par couche dans la [Conception technique](/conception/).

## Statut des informations

Toute l'étude distingue trois niveaux, pour ne pas confondre l'établi et l'hypothèse :

- **[Source]** : établi par les documents du bootcamp ou des solutions.
- **[Hypothèse]** : déduction raisonnable, à vérifier.
- **[Recommandation]** : choix proposé par l'étude, à discuter.

Les synthèses de projet datent pour certaines de plusieurs années (SCoPE y décrit 47 utilisateurs et une plateforme bêta). Les chiffres sont à reconfirmer avec chaque équipe avant d'être utilisés en démonstration.

## Le code

Le dépôt contient aussi le noyau Communalis (API FastAPI, recherche BM25, seuil de refus, génération locale, manifeste de provenance, évaluation), le widget d'intégration et le jeu de démonstration. Voir le [README du dépôt](../README.md).
