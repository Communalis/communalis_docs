# ADR 0008 — Questions de relance : un contexte tenu par l'interface, jamais conservé

::: warning Décision à revoir (19 décembre 2026)
La [conception technique v1](/conception/decisions#d3) propose de remplacer cette décision par une mémoire de conversation côté serveur, pseudonyme et limitée à 7 jours, nécessaire aux actions confirmées. Tant qu'elle n'est pas validée, cet ADR reste en vigueur.
:::

- **Statut** : proposé
- **Contexte** : dans une conversation, l'usager enchaîne naturellement : « Comment participer à l'atelier indigo ? » puis « Et c'est où ? ». Prise seule, la seconde question ne dit rien de son sujet. En v0.1, Communalis traitait chaque question isolément et demandait une question complète. L'ADR 0005 écarte une mémoire de conversation persistante par utilisateur et toute personnalisation fondée sur l'historique.
- **Décision** : l'interface renvoie avec chaque requête les dernières questions de la conversation (`history`, quatre au plus). Le moteur s'en sert seulement si la question est elliptique (connecteur « Et… », pronom repris, question de trois mots au plus). Il ne conserve ni ne journalise cet historique : le journal d'audit indique seulement `relance: true`. Le composant garde les questions en mémoire dans la page, sans stockage dans le navigateur, et les efface avec « Nouvelle conversation ».
  Sans modèle, les termes de la question précédente orientent la recherche avec un poids moindre. L'extrait retenu doit porter sur le même sujet et couvrir ce que la relance demande en propre : le contexte ne justifie jamais une réponse à lui seul. Les lignes rouges sont aussi vérifiées dans la conversation : « Qui peut obtenir un crédit mutuel ? » puis « Et moi, j'y ai droit ? » reçoit le refus motivé de SysWoe. Avec un modèle local, la question précédente figure dans le prompt. La réponse indique la question à laquelle la relance a été rattachée (`context`), affichée « En lien avec : … ».
- **Conséquences** :
  - (+) Des échanges naturels sans profil ni mémoire côté serveur : l'historique appartient à l'interface et disparaît avec elle.
  - (+) Le rattachement est visible : l'usager voit comment sa question a été comprise.
  - (−) Les règles de détection sont simples et peuvent manquer une relance (« Le matériel est fourni ? ») ou en voir une qui n'en est pas. Dans ce cas, la question est traitée seule, comme avant, ou les extraits sont filtrés plus strictement.
  - (−) Une application native qui appelle `/v1/ask` doit elle-même renvoyer `history` pour profiter des relances.
- **Alternatives écartées** : identifiant de session et historique stocké côté serveur (contraire à l'ADR 0005) ; réécriture systématique de la question par un modèle (20 à 60 s sur les machines du territoire, et impossible sans modèle).
