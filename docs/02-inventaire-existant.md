# 02 — Inventaire de l'existant : ce que nous avons, ce que nous n'avons pas

Cet inventaire sert à ancrer les cas d'usage (doc 03) sur le réel. Source : synthèses de projet des quatre solutions et synthèse Communalis. Les points marqués **?** sont à vérifier le 3–4 décembre (audit technique du programme).

## 1. Vue d'ensemble

| | SysWoe | SCoPE | Kiosk Kollectif | PLUS |
|---|---|---|---|---|
| **Équipe bootcamp** | Équipe 4 (Honorius Folly, chef) | Équipe 3 (Zangafigué Mathias Traoré, chef) | Équipe 1 (Jerry Noumonvi, chef) | Équipe 2 (Cherif Tenga, chef) |
| **Nature** | Monnaie complémentaire WOE + marché | Collecte de plastiques | Prêt d'outils | Réseau social culturel |
| **Produit existant** | App web/mobile (QR) décrite | Plateforme **bêta**, apps livreur et utilisateur déployées | Plateforme sur **Bubble** prévue | **App Android** « Lomé Plus » publiée |
| **Données textuelles** | Charte, valeurs, règles de conversion | Processus, partenaires, chiffres | Catalogue d'outils, modèle économique | Biographies, fiches lieux/événements, CGU |
| **Données structurées** | Comptes, transactions, offres **?** | Collectes, utilisateurs, partenaires | Outils, réservations **?** | Acteurs, lieux, événements **?** |
| **Capteurs / IoT** | — | **Kits connectés** (niveau de remplissage, radio vers passerelle WoeLab) | — | — |
| **Données sensibles** | **Financières** (soldes, crédits) | Ménages (adresses, habitudes) | Identités des emprunteurs, paiements | **Messagerie privée** (offre payante), géolocalisation |

## 2. Ce que nous avons, par solution

### SysWoe
- **[Source]** Un texte fondateur riche : la **charte collective** (valeurs, objectifs, règles d'usage et de conversion, adhésion). C'est un excellent corpus pour un assistant documentaire.
- **[Source]** Règles métier explicites : WOE adossé au FCFA à parité, principe de fonte (pas d'épargne), crédits mutuels en WOE réservés aux vendeurs avec ancienneté et volume.
- **[Source]** Marchés « Pop Up géant » dans les WoeLabs : événements récurrents, source de données d'offres.
- **Manque** : aucun jeu de transactions décrit ; la synthèse n'a pas de section « fonctionnement de l'application » renseignée.

### SCoPE
- **[Source]** La solution la plus **riche en données mesurables** : historique de collecte, kits (≈ 10–12 kg, 2–3 semaines pour se remplir), prix d'achat par recycleur, tournées.
- **[Source]** Un volet **IoT réel** : kits connectés de 2ᵉ génération, capteur de remplissage, transmission radio vers une passerelle du WoeLab (partenariat WaziUp).
- **[Source]** Un dispositif d'alerte existant (EcoBeep, par appel téléphonique), donc un **historique d'événements** exploitable.
- **Manque** : plateforme en bêta, « pas assez efficace pour un grand nombre d'utilisateurs » ; effectif réduit. Les chiffres du document ne sont pas homogènes (47 utilisateurs d'un côté, 20 enrôlements récents de l'autre ; kit de 10 ou 12 kg) : à reconfirmer.

### Kiosk Kollectif
- **[Source]** Un **catalogue d'outils** nommé (perceuse, visseuse, échelle, scie sauteuse, ponceuse, tondeuse, nettoyeur haute pression…), un modèle économique clair (location, commission diaspora).
- **[Source]** Un besoin évident d'**assistance à l'usage** : des habitants et artisans ponctuels empruntent des outils qu'ils ne maîtrisent pas toujours.
- **Manque** : le projet est à l'état de démarrage (conteneur, plateforme à développer) ; pas d'historique de réservations. Beaucoup de champs « liens utiles » sont vides.

### PLUS
- **[Source]** Un produit **déjà publié** (Android) avec site, réseaux et CGU. Contenu culturel : acteurs, lieux, événements, expositions.
- **[Source]** Une **éthique forte et contraignante** : pas de pistage, pas de publicité ciblée, portabilité des données, modération collégiale, refus des algorithmes opaques. Elle borne ce que Communalis peut faire dans PLUS (voir doc 04).
- **Manque** : taille réelle de la base de fiches, format et accès à la base (API ? export ?), qualité des données **?**.

## 3. Ce qui est transversal

| Ressource | Statut |
|---|---|
| Corpus de vision HubCity / Communalis | Disponible (synthèse Communalis, extrait *Du Sang dans la Machine*) |
| WoeLab : lieu, communauté, passerelle radio, atelier | Disponible |
| Partenariats : WaziUp (matériel IoT), Amini et AISCA (architecture, calcul GPU) | **En prospection** — non acquis |
| Machine cible au WoeLab (CPU, RAM, GPU, réseau) | **?** — décisive, à demander dès le 1er jour |
| Langues locales (éwé, kabiyè) | Aucun corpus dans les documents ; des ressources externes existent (à inventorier, voir doc 06) |
| Dépôts de code des quatre solutions | **?** — audit technique du 3 décembre |
| Équipe Communalis : 4 équipes de 3 à 4 personnes, 3 semaines | Établi |

## 4. Ce que nous n'avons pas (et qu'il ne faut pas supposer)

- **Pas de GPU garanti.** Les partenariats de calcul (AISCA) sont des pistes, pas des acquis. Tout le prototype doit tourner sur CPU.
- **Pas de gros corpus.** Les documents sont des synthèses de quelques pages. Ils suffisent pour une démonstration RAG, pas pour entraîner un modèle.
- **Pas de données d'usage réelles** accessibles pour SysWoe et Kiosk. Toute prévision ou analyse y serait simulée.
- **Pas de corpus d'éwé/kabiyè validé** dans l'écosystème. Le multilingue est un enrichissement, pas un prérequis.
- **Pas d'accord formel** sur la gouvernance des données entre solutions : c'est l'un des objets de la séance du 4 décembre.

## 5. Conséquence pour la conception

La combinaison « peu de données textuelles, quelques données structurées, un volet IoT réel (SCoPE), de fortes contraintes éthiques (PLUS, SysWoe), pas de GPU » conduit à :

1. **RAG d'abord, entraînement ensuite** (doc 07 et ADR 0001).
2. **Un noyau commun** et un **connecteur léger par solution** (doc 10).
3. **SCoPE comme terrain de démonstration du volet « monde réel »**, car c'est la seule solution avec des capteurs.
4. **Des lignes rouges techniques** (pas de profilage, pas de décision automatique financière) déclarées dans la fiche de chaque solution (`data/solutions/<id>/solution.yml`) et appliquées par le moteur.
