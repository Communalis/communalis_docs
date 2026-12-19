# Journal du bootcamp

Une entrée par jour : fait, décisions, blocages, prochaines étapes, métriques.

## 2026-12-03
- Fait : lecture des synthèses des 4 solutions ; création du dépôt, du noyau (API, pipeline, manifeste, évaluation), du dossier d'étude et de la maquette.
- Décisions proposées : RAG avant entraînement ; retriever lexical par défaut ; contrat d'API v1 unique ; pas de profilage ; licence MIT provisoire.
- Blocages : machine cible, accès aux bases des solutions, consentements.
- Prochaines étapes : audit technique, valider la structure avec les 4 équipes, rédiger 20 questions réelles par solution.
- Métriques (corpus de démonstration) : Recall@4 = 1,0 ; refus correct = 1,0 ; 10 questions ; latence moyenne < 1 ms.

## 2026-12-12
- Fait :
  - Communalis montre qu'il réfléchit avant la réponse finale.
  - Questions libres avec le modèle local.
  - Trois cas d'usage P1 ajoutés : parcours culturel (P2, PLUS), annonces du marché (Y2, SysWoe), brouillon de fiche (P3, PLUS), avec leurs écrans dans les maquettes.
- Décisions proposées :
  - ADR 0009 : données structurées à l'ingestion, règles vérifiables d'abord, modèle en option avec valeurs vérifiées.
  - Pas d'avis ni de coordonnées des membres de SysWoe.
- Blocages : export réel de PLUS (horaires, coordonnées) et annonces réelles de SysWoe.
- Métriques : 65 questions d'évaluation, Recall@4 = 1,0, MRR = 0,988, refus correct et lignes rouges = 1,0 ; 149 tests.
  - Parcours et annonces en quelques millisecondes.
  - Brouillon par gemma4:e4b : 3 à 4 min, correct sur 3 textes d'essai.

## 2026-12-16
- Fait :
  - Communalis devient un moteur commun : les quatre solutions ont leur dossier et leur fiche de branchement.
  - Orientation d'une question vers la solution qui sait, contrat d'API publié.
  - Communalis central, PLUS et SysWoe redessinés d'après la charte et la maquette Figma.
  - Cas d'usage du moteur et atelier d'une heure pour que chaque équipe trouve les siens (doc 15).
- Décisions proposées :
  - ADR 0010 : un seul moteur, une fiche par solution, MCP plus tard sur les mêmes gestes.
  - Communalis nomme la solution qui sait, la personne décide d'élargir.
- Blocages :
  - Fiches de Kiosk Kollectif et de SCoPE à valider par leurs équipes ; catalogue réel de Kiosk.
  - Droits sur le visage de pierre avant un usage public.
- Métriques : 96 questions d'évaluation, Recall@4 = 1,0, MRR = 0,991, refus correct, lignes rouges et orientation = 1,0. Le jeu est petit et écrit par l'équipe : il protège des régressions, il ne prouve pas la qualité sur le terrain.
- Prochaine étape : gel du périmètre le 17 décembre.
