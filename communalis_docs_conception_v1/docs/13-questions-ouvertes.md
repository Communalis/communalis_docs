# 13 — Questions ouvertes (à poser aux organisateurs et aux équipes)

Ces points ne sont **pas** établis par les documents et conditionnent la suite. Cocher au fur et à mesure et reporter la réponse dans le dossier.

## Infrastructure
- [ ] Quelle est la **machine cible** (OS, CPU, RAM, GPU, stockage, réseau) ? Qui l'administre ?
- [ ] Le WoeLab offre-t-il un réseau local accessible depuis des téléphones ?
- [ ] Sur quel support se fait la démonstration publique du 22 décembre ?
- [ ] Où sont les dépôts de code des 4 solutions et qui y a accès ?

## Données
- [ ] **PLUS** : comment accéder à la base (export, API, lecture directe) ? combien de fiches ? dans quel format ?
- [ ] **SCoPE** : existe-t-il des relevés réels des kits connectés ? un historique des collectes et d'EcoBeep ? Les chiffres du document (47 utilisateurs, 10 ou 12 kg) sont-ils à jour ?
- [ ] **SysWoe** : quelles données de la plateforme sont exploitables (offres, événements) hors données financières ? Quels sont les **taux et règles de conversion** points SCoPE → WOE ?
- [ ] **Kiosk** : existe-t-il un catalogue chiffré et des fiches d'usage ? Qui peut valider les consignes de **sécurité** ?
- [ ] Quels corpus d'**éwé / kabiyè** sont disponibles dans la communauté ?

## Gouvernance et droit
- [ ] Qui est propriétaire de chaque corpus et peut consentir à son usage ?
- [ ] Chaque équipe confirme-t-elle le partage de ses documents avec les autres solutions (`sharing: ecosystem` dans sa fiche) ?
- [ ] Kiosk Kollectif et SCoPE valident-ils les lignes rouges proposées dans leur fiche ?
- [ ] L'équipe Kiosk accepte-t-elle par écrit l'usage de ses cinq cas d'usage dans le corpus des équipes ?
- [ ] Quelle licence pour le code et pour les données ?
- [ ] Quel cadre légal (protection des données personnelles au Togo) s'applique-t-il, et qui le valide ?
- [ ] PLUS souhaite-t-il une aide quelconque à la modération (P5) ? (par défaut : non)
- [ ] SysWoe : quelles formulations sont autorisées pour parler de la monnaie (pas de conseil financier) ?

## Programme
- [ ] Quelles dates sont « accompagnées » (la couleur n'est pas lisible dans le document) ?
- [ ] Le sprint est annoncé « 18, 21 et 22 décembre » mais le programme détaille aussi le 19 : le 19 est-il bien travaillé ?
- [ ] Comment les prototypes sont-ils évalués (jury, critères) ?
- [ ] Quels partenaires (Amini, AISCA) peuvent réellement fournir du calcul ou de l'expertise pendant le bootcamp ?
- [ ] Les **liens** de certaines solutions (pitch decks, plateforme, charte graphique) sont-ils disponibles ?

## Produit
- [x] Une application Communalis autonome est-elle souhaitée, ou seulement des intégrations ? → Les deux : Communalis central et des intégrations, sur un seul moteur (16 décembre).
- [ ] Qui a créé le visage de pierre de la maquette Figma, et peut-on l'utiliser en public ?
- [ ] Quelles langues pour l'interface au-delà du français ?
- [ ] Voix (audio) souhaitée pour les utilisatrices peu lectrices ?

## Design et intégration (4 déc.)
- [ ] Validation par la coordination de l'identité reprise du document du bootcamp (couleurs, polices, symbole dérivé du « C » de l'affiche)
- [ ] Vouvoiement ou tutoiement dans l'interface ?
- [ ] Quelles solutions peuvent héberger le widget (web) ; Android (PLUS) et Bubble (Kiosk) passent par l'API ?
- [ ] Qui détient et valide les géodonnées (points de collecte, lieux, conteneurs) pour le geo-RAG ?
- [ ] Quel modèle de génération la machine cible permet-elle (impacte la latence promise) ?

## Kiosk Kollectif (11 déc.)
- [ ] Un `Tool` est-il un exemplaire physique ou un modèle en plusieurs exemplaires ? (décide de la table `WarehouseStock`)
- [ ] Accord pour ne pas enregistrer `userId` dans `SearchLog` et arrondir la position (vie privée)
- [ ] Qui rédige et valide les fiches de bonnes pratiques et de sécurité ?
- [ ] Combien de semaines d'historique de réservations existent déjà ? (UC5 en dépend)

## SCoPE (11 déc.)
- [ ] Accès aux relevés réels des kits connectés (format, fréquence, passerelle) ou autorisation de simuler
- [ ] Règles de points et conversion en WOE, écrites et datées

## Conception technique v1 (19 déc.)
- [ ] Les quatre équipes valident-elles le [registre des décisions v1](/conception/decisions) (PostgreSQL seul, STM de 7 jours, cascade de modèles, trois niveaux d'action) ?
- [ ] Quelle machine pour la v1 : 16 Go de RAM disponibles ? Un GPU par un partenaire ?
- [ ] Quel outil désigne « zurrik » dans la proposition de simulation des capteurs ?
- [ ] HubCity accepte-t-il les licences non commerciales (CC BY-NC) de MMS-TTS et NLLB-200, ou faut-il les remplacer avant la mise en service ?
- [ ] Sous quelle licence publier les modèles éwé de l'équipe (`tg_nlp_toolkit`), au vu de leurs données d'entraînement ?
- [ ] Quelles solutions exposeront une API d'écriture avec jeton délégué et clé d'idempotence (actions confirmées) ? Kiosk en premier ?
- [ ] Qui conduit la modélisation du schéma `metier` avec Jerry, et quand est-elle validée ?
- [ ] Qui administre la machine, les comptes de Communalis central et les sauvegardes après le bootcamp ?
