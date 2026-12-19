# Décisions techniques de la v1

Ce registre rassemble les choix de la v1, avec les alternatives écartées et la condition qui ferait revenir sur chacun. Statut : **proposé** (19 décembre 2026), à valider par les quatre équipes. Une fois validé, chaque décision devient un ADR du dépôt, numéroté à partir de 0012, dans le format des [ADR existants](/adr/0001-rag-avant-entrainement).

## Vue d'ensemble

| N° | Décision | Remplace ou complète |
|---|---|---|
| [D1](#d1) | Un moteur agentique en graphe LangGraph, au-dessus des gestes v0.1 | Complète l'[ADR 0010](/adr/0010-moteur-commun-et-norme-de-branchement) |
| [D2](#d2) | PostgreSQL seul, avec `pgvector` et `JSONB` | Complète le [doc 06](/06-donnees-et-connaissances) |
| [D3](#d3) | Deux mémoires : LTM gouvernée, STM à durée de vie | **Remplace l'[ADR 0008](/adr/0008-questions-de-relance)** |
| [D4](#d4) | Une cascade de modèles locaux, choisis par banc d'essai | Complète l'[ADR 0002](/adr/0002-local-first) |
| [D5](#d5) | Une fiche standard par outil | Étend l'[ADR 0010](/adr/0010-moteur-commun-et-norme-de-branchement) aux outils |
| [D6](#d6) | Actions en trois niveaux, confirmation obligatoire pour écrire | Ouvre le niveau « opérationnel » de la vision |
| [D7](#d7) | Authentification à deux niveaux, par délégation | Complète l'[ADR 0004](/adr/0004-contrat-api-commun) |
| [D8](#d8) | Sécurité par ligne (RLS) dans PostgreSQL | Nouveau |
| [D9](#d9) | Perception par MQTT, simulation d'abord | Nouveau |
| [D10](#d10) | Voix et langues : modèles de l'équipe d'abord, licences tranchées avant la mise en service | Complète le [doc 09](/09-inference), section 7 |
| [D11](#d11) | API `/v2` ajoutée, `/v1` conservée | Applique l'[ADR 0004](/adr/0004-contrat-api-commun) |
| [D12](#d12) | Docker Compose sur une machine, kit hors ligne | Complète le [doc 08](/08-deploiement) |

## Le détail

### D1 · Moteur agentique en graphe LangGraph {#d1}

- **Contexte** : les demandes réelles mêlent plusieurs gestes (un parcours et la météo ; une disponibilité puis une réservation). Les gestes v0.1 sont isolés.
- **Décision** : un graphe d'états LangGraph orchestre les gestes devenus outils. Nœuds déterministes (garde-fous, routeur à règles, vérification) et nœuds à modèle (agent borné, rédaction) y sont distincts.
- **Alternatives écartées** : agent LangChain tout prêt (boucle opaque) ; boucle écrite à la main (reprise et flux à réécrire) ; systèmes multi-agents (trop d'appels au modèle sur CPU).
- **Conséquences** : (+) étapes lisibles et testables, reprise après confirmation, flux. (−) une dépendance de plus, à épingler ; une équipe à former.
- **Révision** : si LangGraph cesse d'être maintenu, le graphe est assez simple pour être réécrit.

### D2 · PostgreSQL seul {#d2}

- **Contexte** : la proposition comptait PostgreSQL, pgvector, ChromaDB et MongoDB.
- **Décision** : PostgreSQL avec `pgvector` (vecteurs) et `JSONB` (documents souples).
- **Alternatives écartées** : ChromaDB (double pgvector, hors RLS et hors transactions) ; MongoDB (double JSONB, autre modèle de sécurité, autre sauvegarde).
- **Conséquences** : (+) une sauvegarde, une sécurité, des transactions entre extraits et vecteurs, moins de mémoire. (−) moins de souplesse pour des documents très hétérogènes.
- **Révision** : au-delà de 5 millions de vecteurs ou de 200 ms par recherche mesurés.

### D3 · Deux mémoires {#d3}

- **Contexte** : un agent doit reprendre son graphe après une confirmation ; une application native ne renvoie pas toujours l'historique (ADR 0008).
- **Décision** : LTM (connaissances, référentiel, capteurs) gouvernée par le manifeste ; STM (conversations) côté serveur, pseudonyme, 7 jours au plus, effaçable à tout moment, sans usage secondaire. Le prompt système est de la configuration versionnée, pas de la mémoire.
- **Alternatives écartées** : historique tenu par l'interface seulement (ne permet pas la confirmation d'une action) ; mémoire des préférences d'une personne (profilage, contraire à l'[ADR 0005](/adr/0005-pas-de-profilage)).
- **Conséquences** : (+) conversations naturelles, actions possibles. (−) le serveur garde du contenu quelques jours : purge, RLS et aucune lecture humaine sont obligatoires.

### D4 · Cascade de modèles locaux {#d4}

- **Contexte** : sur CPU, gemma4:e4b met de 20 s à 4 min selon la tâche. Plusieurs modèles en parallèle se partagent la même mémoire et ralentissent.
- **Décision** : règles d'abord, petit modèle pour router et extraire, modèle principal pour rédiger, repli extractif. Llama, Qwen et Gemma départagés par un banc d'essai sur la machine cible (appel d'outils, fidélité, français, latence, mémoire, licence).
- **Alternatives écartées** : plusieurs grands modèles en parallèle ou qui votent ; modèle distant.
- **Révision** : avec un GPU, le modèle principal peut grossir ; la cascade reste.

### D5 · Une fiche standard par outil {#d5}

- **Décision** : `tools/<nom>.yml` décrit entrée, données, environnement, sortie, effet, risque, confirmation, rôles, exemples. La fiche produit l'outil de l'agent, l'adresse REST, les tests et, plus tard, l'outil MCP.
- **Alternatives écartées** : outils décrits seulement dans le code (pas de revue de gouvernance possible) ; un format par usage (REST, agent, MCP), qui divergerait.

### D6 · Trois niveaux d'action {#d6}

- **Décision** : lire, proposer, agir après confirmation explicite ; écriture par l'API de la solution, avec jeton délégué et clé d'idempotence. Argent, crédit, comptes et modération n'ont pas d'outil.
- **Alternatives écartées** : agent autonome qui agit sur événement ; écriture directe dans les bases des solutions.

### D7 · Authentification à deux niveaux {#d7}

- **Décision** : clé d'API hachée par solution, avec portées et rotation ; jeton court signé par la solution pour la personne (pseudonyme) ; comptes propres pour Communalis central, avec double facteur pour la coordination.
- **Alternatives écartées** : un fichier central des habitants dans Communalis ; Keycloak dès la v1 (lourd pour la machine). Révision : quand deux solutions voudront une connexion unique.

### D8 · RLS dans PostgreSQL {#d8}

- **Décision** : rôle applicatif non propriétaire, contexte déclaré par transaction, politiques sur `knowledge`, `memory`, `iot` et `metier`.
- **Conséquences** : (+) un bug de l'API ne suffit pas à mélanger les solutions. (−) chaque requête doit déclarer son contexte : centralisé dans une seule fonction d'accès à la base, testé.

### D9 · Perception par MQTT {#d9}

- **Décision** : Mosquitto comme courtier, simulateur Python d'abord, kits SCoPE ensuite sur le même chemin ; relevés dans PostgreSQL, résumés par des outils.
- **Alternatives écartées** : base de séries temporelles séparée (inutile au volume visé) ; lecture de flux bruts par le modèle.

### D10 · Voix et langues {#d10}

- **Décision** : français pivot ; éwé en entrée et en sortie avec les modèles de l'équipe d'abord ; kabiyè en synthèse de messages validés seulement ; mention « traduit automatiquement ». Les licences CC BY-NC de MMS-TTS et NLLB-200 sont tranchées par HubCity avant toute mise en service publique.
- **Révision** : après le banc vocal ; dès qu'un corpus parallèle français–kabiyè existe.

### D11 · API `/v2` ajoutée {#d11}

- **Décision** : conversations en flux SSE, outils, voix, documents ; `/v1` inchangée ; erreurs au format RFC 9457 ; MCP plus tard sur les mêmes outils.

### D12 · Docker Compose sur une machine {#d12}

- **Décision** : neuf services sur une machine de 16 Go recommandée, réseau interne, secrets Docker, kit hors ligne, sauvegarde chiffrée chaque nuit, restauration d'essai chaque mois.
- **Alternatives écartées** : Kubernetes ; services en nuage (contraires à l'[ADR 0002](/adr/0002-local-first)).
