# ADR 0007 — Un composant web sans dépendance pour intégrer Communalis

- **Statut** : proposé
- **Contexte** : quatre solutions aux technologies différentes (application Android pour PLUS, application web pour SysWoe, Bubble pour Kiosk, site pour SCoPE) doivent proposer Communalis dans leurs propres écrans, avec les mêmes garanties : sources visibles, refus distinct d'une erreur, lignes rouges expliquées, bouton « signaler ». Réécrire cette interface quatre fois multiplierait les écarts et les erreurs d'affichage (une réponse sans ses sources, un refus présenté comme une panne).
- **Décision** : Communalis fournit un composant web standard, `<communalis-assistant>` (`web/communalis/communalis-assistant.js`), sans bibliothèque ni étape de construction, aux styles isolés (Shadow DOM). Trois modes d'affichage : `sheet` (feuille mobile), `panel` (panneau latéral) et `inline` (dans la page). La solution choisit le mode, son nom et sa couleur ; Communalis garde sa propre identité visuelle, pour que l'usager sache toujours qui lui répond. Le composant ne lit rien de la page hôte et n'envoie que la question, les questions précédentes de la conversation en cours (ADR 0008), la solution et le périmètre. Les applications natives qui ne peuvent pas l'embarquer appellent `/v1/ask` et suivent les règles d'affichage du document 10.
- **Conséquences** :
  - (+) Un seul endroit où les règles d'affichage sont appliquées ; une solution web s'intègre en deux lignes.
  - (+) Le moteur sert le composant (`/web`) : rien à installer côté solution, rien de distant (ADR 0002).
  - (+) Un instantané de réponses réelles (`make snapshot`) permet de présenter les maquettes sans moteur, en le signalant.
  - (−) Une clé d'API placée dans une page web est lisible par l'usager : en production, la clé reste côté serveur de la solution (relais) ou l'accès est limité au réseau local.
  - (−) Bubble (Kiosk) nécessite un élément HTML personnalisé ; à vérifier avec l'équipe.
- **Alternatives écartées** : composant React (impose un outil de construction et une version de React aux solutions) ; iframe (isolation forte mais intégration contextuelle difficile : ouvrir Communalis depuis un écran avec une question préparée) ; une interface par solution.
