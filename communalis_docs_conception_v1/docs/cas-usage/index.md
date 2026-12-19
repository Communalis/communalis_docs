# Cas d'usage : méthode et vue transverse

*Présentation du 5 décembre 2026 (PLUS et SysWoe), complétée le 11 décembre avec Kiosk Kollectif et SCoPE. Diaporama téléchargeable sur la page [Présentations](/ressources/presentations).*

Cette page décrit la méthode commune et ce que Communalis est pour toutes les solutions. Les cas d'usage eux-mêmes sont détaillés dans l'onglet de chaque solution :

| Solution | Cas étudiés | Cas prototypé au bootcamp (P0) | Détail |
|---|---|---|---|
| SysWoe | 6 | Assistant de la charte et de l'adhésion | [Cas d'usage SysWoe](/solutions/syswoe/cas-usage) |
| SCoPE | 5 | Assistant de tri | [Cas d'usage SCoPE](/solutions/scope/cas-usage) |
| Kiosk Kollectif | 5 | Chat et recherche de proximité | [Cas d'usage Kiosk](/solutions/kiosk/cas-usage) |
| PLUS | 12 | Guide culturel conversationnel | [Cas d'usage PLUS](/solutions/plus/cas-usage) |

## En une page (PLUS et SysWoe, 5 décembre)

| Chiffre | Signification |
|---|---|
| **18** | cas d'usage étudiés : 12 pour PLUS, 6 pour SysWoe |
| **2** | cas prototypés au bootcamp : Guide culturel (PLUS) et Assistant de la charte (SysWoe) |
| **1** | noyau commun : même API, même moteur, corpus séparés |
| **0** | décision automatique sur une personne, un contenu ou de l'argent |

- **Version 1 = RAG documenté.** Communalis répond à partir des documents de la communauté, cite ses sources et se tait quand il ne sait pas.
- **Les notes de l'équipe sont gardées, certaines sont reformulées.** « Selon le profil » devient « selon la demande » ; le contrôle des usages reste une décision humaine.
- **Les cas qui touchent l'argent ou la réputation** attendent une gouvernance validée par la communauté concernée.

## Communalis : un service, pas un chatbot de plus

| Ce que c'est | Ce qu'il fait en v1 | Ce qu'il ne fait pas |
|---|---|---|
| Une couche d'intelligence partagée par les solutions HubCity | Comprend une question en langage courant | Profiler les personnes ou suivre leurs déplacements |
| Branchée par API REST ou MCP standardisés | Cherche dans les documents autorisés de la solution | Décider à la place d'un humain (modération, crédit, compte) |
| Visible dans chaque solution sous forme d'une petite icône, plus une interface web indépendante | Formule une réponse courte avec un modèle de génération | Donner un conseil financier ou de santé |
| Hébergée localement, utilisable hors ligne | Cite ses sources, ou refuse s'il n'en a pas | Inventer une réponse sans source |

**Version avancée (v2, après le bootcamp)** : un agent qui choisit des outils selon la demande (données des solutions, géodonnées, informations à jour, création de fichiers). Toute action d'écriture attend l'accord d'une personne. Voir [Design, UX et intégration](/14-interface-et-design).

## Un seul noyau, trois façons de le brancher

```
PLUS (Android · Express.js · MongoDB) ─┐
SysWoe (application WOE · QR) ─────────┼─► Widget · API REST /v1/ask · MCP ─► Noyau Communalis
Interface web Communalis ──────────────┘

Noyau : 1. Passerelle (clé de la solution → périmètre, lignes rouges)
        2. Recherche (BM25, dense en option, filtre quartier)
        3. Seuil (pertinence < 0,45 → refus explicite)
        4. Génération (SLM local via Ollama, ou réponse extractive)
        5. Réponse (texte court + sources + trace ; journal par empreinte)

Corpus gouverné : documents par solution + manifeste (provenance, licence, consentement)
```

Le widget n'est qu'un client de l'API : un seul chemin de sécurité pour toutes les solutions.

## Comment les cas ont été triés

**Score de priorité = Valeur + Données + Faisabilité − Risque**, chaque critère noté de 1 à 5 par l'équipe. Le risque pèse contre : un cas utile mais dangereux descend.

| Critère | Question |
|---|---|
| Valeur | Gain réel pour les habitants, les créateurs ou les gestionnaires |
| Données | Les documents ou données existent-ils, et avec consentement ? |
| Faisabilité | Réalisable avec nos moyens, sur une machine locale, en trois semaines ? |
| Risque | Éthique, vie privée, sécurité, argent, fiabilité |

| Niveau | Signification |
|---|---|
| **P0** | Prototypé pendant le bootcamp, démontré le 22 décembre |
| **P1** | Pilote au WoeLab juste après : données à rassembler, risque maîtrisé |
| **P2** | Moyen terme : données manquantes ou valeur à confirmer |
| **Sous conditions** | Possible seulement si la communauté concernée le demande et en fixe les règles |

## Suite

- Onglets par solution : [SysWoe](/solutions/syswoe/cas-usage) · [SCoPE](/solutions/scope/cas-usage) · [Kiosk Kollectif](/solutions/kiosk/cas-usage) · [PLUS](/solutions/plus/cas-usage)
- [Mise en œuvre commune : outils, données, déploiement, gouvernance](/cas-usage/mise-en-oeuvre)
