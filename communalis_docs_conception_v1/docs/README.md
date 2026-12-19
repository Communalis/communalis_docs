# Dossier d'étude Communalis

Étude de conception de Communalis comme **intelligence centrale** des solutions HubCity (SysWoe, SCoPE, Kiosk Kollectif, PLUS). Rédigée le 3 décembre 2026, au début du Bootcamp Communalis (1er–22 décembre, WoeLab Lomé), à partir de la synthèse du bootcamp et des synthèses de projet des quatre solutions.

## Ordre de lecture

| # | Document | Question à laquelle il répond |
|---|---|---|
| 01 | [Contexte et vision](01-contexte-et-vision.md) | Qu'est-ce que Communalis, et qu'attend-on de lui ? |
| 02 | [Inventaire de l'existant](02-inventaire-existant.md) | Que possédons-nous réellement (données, code, matériel, équipes) ? |
| 03 | [Cas d'usage](03-cas-usage.md) | Que peut faire Communalis, pour qui, et dans quel ordre ? |
| 04 | [Contraintes](04-contraintes.md) | Quelles limites techniques, éthiques et organisationnelles s'imposent ? |
| 05 | [Architecture](05-architecture.md) | Comment est-il construit ? |
| 06 | [Données et connaissances](06-donnees-et-connaissances.md) | Quoi collecter, comment le stocker et le gouverner ? |
| 07 | [Modèles et entraînement](07-modeles-et-entrainement.md) | Quels modèles, entraînés (ou non) comment ? |
| 08 | [Déploiement](08-deploiement.md) | Comment l'installer sur la machine cible du WoeLab ? |
| 09 | [Inférence](09-inference.md) | Comment répondre vite, juste et avec sources ? |
| 10 | [Intégration](10-integration.md) | Comment le brancher dans chaque solution ? |
| 11 | [Évaluation et gouvernance](11-evaluation-et-gouvernance.md) | Comment savoir que ça marche et que c'est légitime ? |
| 12 | [Plan du bootcamp](12-plan-bootcamp.md) | Que faire, quand, et qui ? |
| 13 | [Questions ouvertes](13-questions-ouvertes.md) | Ce qu'il faut encore demander aux organisateurs. |
| 14 | [Interface et design](14-interface-et-design.md) | À quoi ressemble Communalis dans les écrans des solutions ? |
| 15 | [Cas d'usage du moteur](15-cas-usage-du-moteur.md) | Que sait faire le moteur, et comment une équipe trouve-t-elle ses propres cas ? |
| — | [Conception technique v1](conception/index.md) | Comment passer du prototype au moteur agentique, couche par couche ? |

Les décisions structurantes sont consignées dans [`adr/`](adr/). La maquette interactive est dans [`public/maquette/index.html`](public/maquette/index.html) ; le logo et les jetons de design sont dans [`brand/`](brand/index.md). Ce dossier est aussi la source du site de documentation (VitePress).

## Statut des informations

Tout ce document distingue trois niveaux, pour ne pas confondre l'établi et l'hypothèse :

- **[Source]** : établi par les documents du bootcamp ou des solutions.
- **[Hypothèse]** : déduction raisonnable, à vérifier.
- **[Recommandation]** : choix proposé par cette étude, à discuter.

Les synthèses de projet datent pour certaines de plusieurs années (SCoPE y décrit 47 utilisateurs et une plateforme bêta). Les chiffres sont à reconfirmer avec chaque équipe avant d'être utilisés en démonstration.
