# Cadre et exigences

Toute la conception v1 obéit à un cadre fixé par HubCity, par les solutions et par la machine du territoire. Un choix technique qui sort de ce cadre est écarté, même s'il est courant ailleurs.

## Le cadre

| Contrainte | D'où elle vient | Ce qu'elle impose à la technique |
|---|---|---|
| **Local d'abord** | Vision HubCity, [ADR 0002](/adr/0002-local-first) | Tout le chemin de réponse tourne sur une machine du WoeLab, sans Internet. Aucun modèle ni service distant. Seuls les outils marqués « réseau » (météo) en sortent, avec un repli |
| **Machine modeste, sans GPU garanti** | [Inventaire](/02-inventaire-existant) | Modèles de quelques milliards de paramètres au plus, quantifiés ; peu d'appels au modèle par demande ; un seul serveur de base de données |
| **Une réponse = des sources, ou un refus** | Principe 1 du dépôt, [ADR 0001](/adr/0001-rag-avant-entrainement) | L'agent ne rédige qu'à partir de ce que ses outils ont rapporté ; vérification après rédaction |
| **Pas de profilage** | [ADR 0005](/adr/0005-pas-de-profilage), éthique de PLUS | Pas de mémoire des préférences d'une personne entre conversations ; journal d'audit sans contenu ; mémoire de conversation courte |
| **Les communautés décident** | Principe 4, fiches de branchement | Consentement par document, retrait possible, lignes rouges déclarées par chaque solution et appliquées par le moteur |
| **Pas de décision à la place des habitants** | [Contexte et vision](/01-contexte-et-vision) | L'agent propose, la personne confirme ; argent, crédit, modération et comptes restent hors de portée |
| **Un moteur commun** | [ADR 0010](/adr/0010-moteur-commun-et-norme-de-branchement) | Aucun code propre à une solution dans le moteur : outils, données et règles viennent de fiches |
| **LowHighTech** | Démarche HubCity | Le plus simple qui marche ; le plus avancé seulement s'il est mesuré meilleur |
| **Équipe de bootcamp, maintenance après** | [Plan du bootcamp](/12-plan-bootcamp) | Peu de services, documentation suffisante pour qu'une autre personne reprenne |

## Ce qui existe déjà (v0.1.0)

Le dépôt `communalis` fournit, au 17 décembre 2026 :

- une **API FastAPI** avec une adresse par geste : Répondre, Chercher, Orienter, Rapprocher, Composer, Structurer ([doc 10](/10-integration), [doc 15](/15-cas-usage-du-moteur)) ;
- une **recherche** BM25 sans dépendance, dense ou hybride en option, avec un seuil de refus et la reconnaissance de situations concrètes ([ADR 0011](/adr/0011-situations-concretes)) ;
- une **génération** extractive par défaut et une génération par modèle local (Ollama, gemma4:e4b), vérifiée, avec repli ;
- des **fiches de branchement** déclaratives pour les quatre solutions, avec leurs lignes rouges ;
- un **manifeste de provenance** (licence, consentement, empreinte) et un journal d'audit sans contenu ;
- un **composant web** et des maquettes : Communalis central, PLUS, SysWoe ([doc 14](/14-interface-et-design)) ;
- une **évaluation** : 96 questions, Recall@4 = 1,0, MRR = 0,991, refus, lignes rouges et orientation = 1,0 ([journal](/journal)).

Deux mesures pèsent sur la v1. La rédaction d'un brouillon de fiche par gemma4:e4b prend **3 à 4 minutes** sur les machines du territoire, et une question libre de 20 secondes à plusieurs minutes. Le jeu d'évaluation est petit et écrit par l'équipe : il protège des régressions, il ne prouve pas la qualité sur le terrain.

## Ce que la v1 ajoute

| Besoin | Pourquoi la v0.1 ne suffit pas | Réponse v1 |
|---|---|---|
| Enchaîner plusieurs recherches et calculs pour une demande | Chaque geste est un appel isolé | Un orchestrateur qui choisit et enchaîne des outils |
| Reprendre une conversation, attendre une confirmation | L'historique vit dans la page et disparaît | Une mémoire à court terme côté serveur, avec durée de vie |
| Lire les données vivantes des solutions | Seules les données déclarées à l'ingestion sont lues | Des outils de lecture branchés sur les API des solutions |
| Percevoir le terrain | Pas de capteurs | Un chemin MQTT, d'abord simulé |
| Parler et entendre, en éwé | Texte en français seulement | ASR, traduction et synthèse vocale locales |
| Agir (réserver, déposer un brouillon) | Le moteur ne fait que lire | Des actions confirmées par la personne, exécutées par l'API de la solution |
| Savoir qui parle, pour une mémoire et des droits | Une clé par solution, pas d'identité de personne | Authentification à deux niveaux et RLS |

## Exigences

### Fonctionnelles

| N° | Exigence | Vérifiée par |
|---|---|---|
| F1 | Répondre en langage courant, avec sources, ou refuser en le disant | Jeu d'évaluation, taux de refus correct |
| F2 | Choisir et enchaîner jusqu'à 4 outils pour une demande | Tests du graphe |
| F3 | Reprendre une conversation interrompue depuis la même porte d'entrée | Test de reprise sur `thread_id` |
| F4 | Accepter une question parlée, en français ou en éwé, et répondre par écrit et à voix haute | Jeu d'évaluation vocal |
| F5 | Lire l'état de capteurs, horodaté, et signaler une anomalie plutôt que la lisser | Test sur données simulées |
| F6 | Proposer une action, l'exécuter seulement après confirmation, et en garder la trace | Test d'interruption et de reprise |
| F7 | Brancher une solution, ou un outil, par une fiche, sans code dans le moteur | Contrôle `make check` |

### Non fonctionnelles

| N° | Qualité | Cible | Moyen |
|---|---|---|---|
| N1 | Fiabilité | 100 % des réponses sourcées ou refusées | Vérification après rédaction, repli extractif |
| N2 | Latence d'une réponse documentaire | Premier mot en moins de 5 s sur la machine cible | Routage sans modèle quand c'est possible, flux SSE |
| N3 | Latence d'une demande agentique | Moins de 30 s sur CPU, objectif à mesurer | Au plus 2 appels au modèle principal par demande |
| N4 | Hors ligne | Toutes les fonctions sauf la météo | Modèles installés, aucun téléchargement au démarrage |
| N5 | Vie privée | Aucun contenu dans les journaux ; conversations effacées après 7 jours au plus | Journal par empreinte, purge planifiée |
| N6 | Sécurité | Une solution ne lit jamais les données d'une autre hors partage déclaré | RLS, périmètre par jeton |
| N7 | Reprise | Redémarrage complet en moins de 5 minutes | `docker compose up -d`, sauvegarde quotidienne |
| N8 | Maintenabilité | Un nouvel outil en une journée | Fiche standard, tests générés |
