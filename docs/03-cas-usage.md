# 03 — Cas d'usage de Communalis

> Ce document classe les premiers cas, solution par solution (3 décembre). Les cas communs du moteur et la méthode pour en trouver de nouveaux sont dans le [doc 15](15-cas-usage-du-moteur.md).

Méthode : on part des **besoins documentés** de chaque solution et de ce que nous possédons (doc 02), pas de ce que l'IA sait faire. Chaque cas est noté, puis classé.

## 1. Grille de notation

Chaque cas reçoit 1 à 5 sur quatre critères. **Score = Valeur + Données + Faisabilité − Risque** (max 14).

| Critère | 5 = | 1 = |
|---|---|---|
| **Valeur** | Résout un besoin documenté, fort impact local | Gadget |
| **Données** | Données réelles disponibles et autorisées maintenant | Aucune donnée |
| **Faisabilité** | Réalisable en 10 jours de dev, sur CPU, hors ligne | Demande GPU, gros corpus ou partenariat |
| **Risque** | Erreur = dommage réel (argent, sécurité, vie privée) | Erreur sans conséquence |

Priorités : **P0** prototype du bootcamp · **P1** juste après (pilote WoeLab) · **P2** vision à moyen terme.

## 2. Catalogue

### Transversal (Communalis comme couche commune)

| ID | Cas d'usage | V | D | F | R | Score | Prio |
|---|---|---|---|---|---|---|---|
| **T1** | **Assistant documentaire citant ses sources** pour chaque solution (RAG) | 5 | 4 | 5 | 1 | **13** | P0 |
| **T2** | **Recherche transversale** « d'une solution à l'autre » (ex. points SCoPE → WOE → outil Kiosk) | 5 | 3 | 3 | 2 | 9 | P1 |
| **T3** | **Filtre territorial (géo-RAG)** : « près de moi / dans mon quartier » | 4 | 3 | 4 | 2 | 9 | P0/P1 |
| **T4** | **Multilingue** français ↔ éwé (entrée et sortie) | 5 | 2 | 2 | 3 | 6 | P1 |
| **T5** | **Tableau de bord territorial** : indicateurs de toutes les solutions | 4 | 2 | 3 | 1 | 8 | P2 |
| **T6** | **Aide à la gouvernance** : synthèse des règles et décisions, traçabilité des données | 3 | 3 | 4 | 1 | 9 | P1 |

### PLUS

| ID | Cas d'usage | V | D | F | R | Score | Prio |
|---|---|---|---|---|---|---|---|
| **P1** | **Guide culturel conversationnel** : « Quelles expositions ce mois-ci à Lomé ? Qui est cette artiste ? » — réponses citées depuis les fiches | 5 | 4 | 5 | 1 | **13** | **P0** |
| **P2** | **Découverte de parcours** : itinéraire culturel d'un quartier à partir de lieux et événements (géo-RAG) | 4 | 3 | 4 | 1 | 10 | P1 |
| **P3** | **Aide à la création de fiches** : structurer une biographie ou un lieu depuis un texte libre, pour les contributrices | 4 | 3 | 4 | 2 | 9 | P1 |
| **P4** | **Médiation d'exposition** : expliquer une œuvre en langage simple, éducation informelle | 4 | 2 | 3 | 2 | 7 | P2 |
| **P5** | **Aide à la modération collégiale** : signaler à des pairs un contenu à examiner (jamais décider) | 3 | 1 | 2 | 4 | 2 | P2 — voir note |

> **Mise en œuvre (v0.1.0, 12 décembre 2026).** P1, **P2** (parcours d'une journée par quartier, à partir des horaires et dates des fiches) et **P3** (brouillon de fiche depuis un texte libre, valeurs vérifiées contre le texte) sont en place avec des fiches fictives : ADR 0009, `POST /v1/route` et `POST /v1/draft`. P2 se limite aux horaires et à un trajet forfaitaire ; ce n'est pas encore du géo-RAG avec distances.

> **Note P5.** PLUS refuse « les algorithmes automatisés opaques » et fonde sa modération sur les pairs. Une IA qui modère serait contraire à son éthique. Seule une aide **transparente** (« ce contenu contient tel mot, pour examen ») laissée à la décision humaine est envisageable, et **uniquement si la communauté PLUS la demande**. Par défaut : **ne pas faire**.

### SCoPE

| ID | Cas d'usage | V | D | F | R | Score | Prio |
|---|---|---|---|---|---|---|---|
| **S1** | **Assistant de sensibilisation au tri** (que mettre dans le kit ? où va mon plastique ? comment gagner des points ?) | 4 | 4 | 5 | 1 | 12 | P0 |
| **S2** | **Prévision de remplissage et optimisation des tournées** à partir des capteurs des kits connectés et de l'historique d'EcoBeep | 5 | 2 | 3 | 2 | 8 | P1 |
| **S3** | **Détection d'anomalies capteurs** (capteur muet, valeur aberrante, batterie, vol) | 4 | 2 | 4 | 1 | 9 | P1 |
| **S4** | **Géo-RAG « monde réel »** : « quels kits sont pleins dans ce quartier ? » (réponse construite sur les relevés récents) | 5 | 2 | 3 | 2 | 8 | P1 |
| **S5** | **Estimation de revenus et de poids** par zone pour planifier une nouvelle Banque de Plastique | 3 | 3 | 4 | 2 | 8 | P2 |

### SysWoe

| ID | Cas d'usage | V | D | F | R | Score | Prio |
|---|---|---|---|---|---|---|---|
| **Y1** | **Assistant d'adhésion et d'usage de la charte** : comment ça marche, conversion, frais, devenir marchand | 5 | 4 | 5 | 2 | **12** | **P0** |
| **Y2** | **Mise en relation offres ↔ demandes** de biens et compétences dans le quartier | 5 | 2 | 3 | 2 | 8 | P1 |
| **Y3** | **Alerte d'anomalies sur transactions agrégées**, au bénéfice des gestionnaires | 3 | 1 | 2 | 4 | 2 | P2 — voir note |
| **Y4** | **Tableau de bord de l'économie locale** (volumes, vitalité des quartiers) | 4 | 1 | 3 | 2 | 6 | P2 |

> **Mise en œuvre (v0.1.0, 12 décembre 2026).** Y1 et **Y2** sont en place. Y2 recherche dans les annonces publiées (offres et demandes, filtre par quartier), sans note des membres ni coordonnées, sur 18 annonces fictives : ADR 0009, `POST /v1/match`.

> **Note Y3.** Le WOE est une monnaie : une erreur touche de l'argent réel. Ni décision automatique, ni blocage de compte, ni attribution de crédit par IA. Alertes à destination d'humains, sur données agrégées, avec gouvernance validée.

### Kiosk Kollectif

| ID | Cas d'usage | V | D | F | R | Score | Prio |
|---|---|---|---|---|---|---|---|
| **K1** | **Conseiller « quel outil pour mon travail ? »** (réparer une porte → perceuse + visseuse) avec fiches d'usage et consignes de sécurité sourcées | 5 | 4 | 5 | 2 | **12** | **P0** |
| **K2** | **Prévision de la demande et de la disponibilité** par outil et par saison | 4 | 1 | 3 | 1 | 7 | P2 |
| **K3** | **Appariement dons de la diaspora ↔ besoins du quartier** (quels outils envoyer en priorité ?) | 4 | 2 | 3 | 1 | 8 | P1 |
| **K4** | **Suivi de l'état des outils** : signalements d'usure, planning de maintenance simple | 3 | 1 | 3 | 1 | 6 | P2 |

## 3. Lecture du classement

1. **T1 + un assistant par solution (P1, S1, Y1, K1) sont tous au même niveau de faisabilité** : même moteur, même contrat d'API, corpus différent. C'est le cœur du bootcamp, et exactement ce que prévoit le programme (« corpus autorisé et traçable », « sources citées »).
2. Les cas **analytiques** (S2, S3, K2, Y4, T5) dépendent de données qu'on ne possède pas encore, à l'exception partielle de SCoPE. À traiter comme **extension** et à simuler honnêtement en démonstration.
3. Les cas **à risque** (Y3, P5) sont volontairement repoussés : le gain ne justifie pas le risque tant que la gouvernance n'est pas validée par les communautés concernées.
4. **T2 (transversal)** est la vraie valeur ajoutée de Communalis sur les solutions isolées. Il suppose un corpus partagé et des identifiants communs (acteur, lieu, ressource) : c'est un objectif du 4 décembre (formats d'échange).

## 4. Recommandation de périmètre

### Pour l'ensemble du bootcamp
Un **noyau unique** (API + RAG + corpus + citations + refus) et **quatre scénarios P0** :

| Solution | Scénario P0 | Question type pour la démo |
|---|---|---|
| PLUS | P1 Guide culturel | « Quels acteurs culturels connaître à Lomé et où les rencontrer ? » |
| SCoPE | S1 Assistant tri (+ amorce S4 avec capteurs simulés) | « Mon kit est plein, que dois-je faire et combien de points vais-je gagner ? » |
| SysWoe | Y1 Assistant de la charte | « Comment convertir mes WOE en FCFA et qui peut obtenir un crédit mutuel ? » |
| Kiosk | K1 Conseiller outils | « Je veux poncer et repeindre une porte, quels outils réserver ? » |

Chaque scénario P0 se démontre avec : une **réponse citée**, un **refus honnête**, un **filtre** (solution ou quartier) et un **mode hors ligne**.

### Pour l'équipe 2 (PLUS)
Réaliser **P1** de bout en bout et **T3** (filtre territorial par quartier) en s'appuyant sur les fiches d'acteurs, de lieux et d'événements. Comme PLUS est déjà publié, vérifier dès le 3 décembre **comment accéder à sa base** (export, API, lecture directe) : c'est le facteur décisif pour la qualité du corpus. Respecter ses lignes rouges : aucune personnalisation fondée sur l'historique d'un utilisateur, aucune donnée de messagerie privée dans le corpus.

## 5. Fiches détaillées des cas P0

### T1 — Assistant documentaire citant ses sources
- **Utilisateur** : habitant, membre d'une solution, gestionnaire.
- **Entrée** : question en langage naturel (français ; éwé en extension).
- **Sortie** : réponse courte + liste de sources (document, page, licence, extrait) + indicateur « réponse trouvée / non trouvée ».
- **Données** : corpus autorisé par solution + socle HubCity.
- **Critères de réussite** : Recall@4 ≥ 85 % de la bonne source ; 100 % des réponses avec source ; ≥ 90 % de refus correct sur les questions hors corpus ; réponse < 5 s sur la machine cible.
- **Échecs à surveiller** : réponse inventée, source erronée, mélange de documents de solutions différentes, citation tronquée.

### P1 — Guide culturel (PLUS)
- **Scénario** : une visiteuse veut sortir ce week-end dans son quartier.
- **Parcours** : question → filtre `zone` → recherche dans fiches lieux/événements → réponse citée avec liens vers les fiches PLUS.
- **Garde-fous** : pas de recommandation fondée sur l'historique ; pas de pistage ; seules les fiches publiées et consenties sont indexées.

### S1 — Assistant de tri (SCoPE)
- **Scénario** : une commerçante demande quoi mettre dans son kit et comment fonctionne EcoBeep.
- **Données** : processus de collecte, matières acceptées, règle des points, partenaires de recyclage.
- **Amorce S4** : endpoint de démonstration qui lit des relevés de capteurs **simulés**, clairement étiquetés comme tels.

### Y1 — Assistant de la charte (SysWoe)
- **Scénario** : un vendeur veut rejoindre le système.
- **Données** : charte, conditions d'adhésion, règles de conversion, crédits mutuels.
- **Garde-fous** : l'assistant **explique** les règles de la charte, il ne **conseille pas** financièrement, ne calcule pas de soldes personnels et ne promet aucun crédit.

### K1 — Conseiller d'outils (Kiosk)
- **Scénario** : un artisan veut savoir quel outil réserver et comment l'utiliser sans se blesser.
- **Données** : catalogue d'outils + fiches d'usage et de sécurité **rédigées et validées** (aucune consigne de sécurité sans source).
- **Garde-fous** : si la fiche sécurité de l'outil manque, répondre « pas d'information validée » plutôt que d'improviser.
