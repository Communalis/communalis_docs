# ADR 0010 — Un moteur commun et une norme de branchement

- **Statut** : proposé
- **Date** : 16 décembre 2026

## Contexte

Communalis a d'abord été construit avec PLUS et SysWoe. Chaque nouveau cas ajoutait du code pour une solution précise : un registre écrit en Python, des annonces réservées à SysWoe, un brouillon réservé à PLUS. À ce rythme, quatre solutions auraient donné quatre Communalis.

Communalis doit être un moteur d'intelligence commun. Les solutions de HubCity s'y branchent toutes de la même façon, par une API standardisée, et plus tard par MCP.

## Décision

### 1. Un seul moteur, un seul index, une fiche par solution

Une solution se branche avec un dossier, `data/solutions/<id>/`, et une fiche, `solution.yml`. La fiche déclare ce que la solution apporte, les gestes du moteur qu'elle utilise, les mots qui la désignent, ce qu'elle accepte de partager et ses lignes rouges. Ajouter une solution ne demande aucune ligne de code dans le moteur.

### 2. Des gestes, pas des applications

Le moteur propose une liste fermée de gestes, nommés par un verbe. Six sont disponibles : Répondre, Chercher, Orienter, Rapprocher, Composer, Structurer. Cinq sont prévus : Synthétiser, Prévenir, Prévoir, Reconnaître, Traduire.

Un geste ne connaît aucune solution. « Rapprocher » sert les annonces de SysWoe et les outils de Kiosk avec le même code. Un cas d'usage d'équipe est donc un geste, des données et un écran (doc 15).

### 3. Orienter sans traverser

Quand une question concerne une autre solution, le moteur le dit et nomme la solution. Il ne change pas de périmètre tout seul : la personne choisit d'élargir.

Le moteur s'appuie sur trois signaux, du plus fort au plus faible : le nom de la solution, son vocabulaire déclaré, les documents qui répondent. Chaque signal est renvoyé avec sa raison, pour que l'orientation reste vérifiable.

### 4. Chaque solution décide de ce qu'elle partage

`sharing: ecosystem` ouvre les documents publics d'une solution aux questions posées ailleurs. `sharing: solution` les réserve à ses propres écrans. Les lignes rouges d'une solution s'appliquent aussi quand la question arrive d'une autre.

### 5. Une intégration vérifiable

`make check SOLUTION=<id>` contrôle la fiche : documents déclarés, données présentes, suggestions qui obtiennent une réponse citée, lignes rouges qui arrêtent leurs exemples. Le contrat d'API est publié dans `docs/contrat/openapi.json`, et un test échoue si le code s'en écarte.

### 6. MCP plus tard, sur les mêmes gestes

MCP sera une seconde porte sur le même moteur, pas un second moteur. `GET /v1/capabilities` décrit déjà chaque geste avec un nom, une description et un schéma d'entrée au format attendu par MCP. Tous ces outils sont en lecture seule.

Le serveur MCP ne sera ouvert qu'à trois conditions :

- au moins deux solutions utilisent l'API avec des usagers réels ;
- les clés et les droits par solution sont en service ;
- une règle écrite dit quels agents peuvent appeler Communalis, et pour qui.

## Alternatives écartées

| Alternative | Pourquoi non |
|---|---|
| Un Communalis par solution | Quatre corpus à tenir, quatre qualités de réponse, aucune question transversale possible |
| Un index séparé par solution | Interroger tout HubCity demanderait de fusionner des scores qui ne se comparent pas ; le filtre par solution suffit |
| Laisser un modèle de langue choisir la solution | Lent sur la machine cible, et la raison du choix ne se vérifie pas |
| Élargir automatiquement la recherche | La personne ne saurait plus qui lui répond, et une solution ne déciderait plus de son périmètre |
| Commencer par MCP | Les quatre solutions sont des applications avec des écrans : elles ont besoin d'une API aujourd'hui |

## Conséquences

- Les équipes travaillent dans des dossiers différents et ne se gênent pas.
- Le vocabulaire d'une solution devient une donnée à entretenir. Un mot trop courant fait orienter à tort : le jeu d'évaluation mesure l'orientation.
- La norme porte un numéro (`norm: "1"`). Une fiche écrite pour une autre version est refusée au démarrage, avec un message.
- Les fiches de Kiosk Kollectif et de SCoPE ont été proposées par l'équipe Communalis à partir des documents disponibles. Leurs lignes rouges restent à valider par leurs équipes.
