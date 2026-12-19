# ADR 0011 — Des situations concrètes pour les questions larges

- **Statut** : proposé
- **Date** : 17 décembre 2026

## Contexte

Pendant un essai, Communalis a refusé de répondre à « Qu'est-ce que Communalis ? » et n'a pas su quoi dire à « J'ai des bouteilles en plastique chez moi, comment faire ? ».

Deux causes différentes :

- la première question arrivait après une autre. Courte, avec un seul mot porteur, elle était prise pour une relance et cherchée dans le sujet précédent ;
- la seconde dit une situation, alors que les documents décrivent un service. Les deux n'emploient pas les mêmes mots.

Sur 94 questions larges écrites avant toute correction, 26 % seulement recevaient la bonne source et 68 % un refus à tort. Le jeu d'évaluation existant affichait pourtant 100 % : ses questions étaient proches des documents.

## Décision

### 1. Un document de situations par solution

`documents/cas-concrets.md` contient une section par situation : un titre dit avec les mots de l'usager, une ligne « Autres formulations : … ; … », une réponse courte déjà rédigée. Le socle HubCity a le sien, pour ce qui concerne Communalis lui-même (« Qui es-tu ? », « Bonjour », « À qui m'adresser ? »).

Une réponse dit aussi ce que les documents ne savent pas : le numéro EcoBeep, la valeur des points, l'adresse du conteneur. Ces manques sont la liste de travail des équipes.

### 2. Reconnaître la situation, puis la citer entière

La question est comparée aux formulations de chaque situation. À partir d'une ressemblance de 0,5, la réponse rédigée est donnée en entier, avec sa source. En dessous, la recherche habituelle continue, avec son seuil de refus.

La ressemblance se calcule sur les mots, avec quelques règles lisibles : les mots de conversation pèsent peu, une faute d'une lettre est corrigée vers un mot du corpus, « ponceuse » compte comme « outil », « combien » ne répond pas à « comment ».

### 3. Un petit modèle de sens, en option

« Ma télé ne s'allume plus » n'a aucun mot commun avec « appareil hors d'usage ». Avec `COMMUNALIS_CASE_MODEL`, un modèle multilingue de 470 Mo compte pour moitié dans la ressemblance. Il ne rédige rien : il aide seulement à choisir une situation déjà écrite.

Il tourne sur le processeur de la machine, sans réseau. S'il manque, Communalis revient à la comparaison par mots et le note dans son journal technique.

### 4. Un refus qui aide

Quand aucune situation n'est assez proche, Communalis refuse comme avant, et propose les situations documentées les plus voisines.

## Mesures

@@MESURES@@

## Alternatives écartées

| Alternative | Pourquoi non |
|---|---|
| Baisser le seuil de refus | Les questions larges n'ont souvent aucun mot commun avec les documents ; baisser le seuil fait surtout répondre à côté |
| Laisser le modèle de langue répondre sans document | Contraire à la règle du projet : une réponse a une source |
| Faire reformuler chaque question par le modèle de langue | 17 à 71 secondes par réponse sur la machine de développement, contre quelques dizaines de millisecondes ici |
| Passer toute la recherche au modèle de sens | Moins bon que les mots sur les noms locaux (WOE, EcoBeep), et il refuse mal les questions hors sujet |

## Conséquences

- La qualité dépend des formulations. Une question mal comprise se corrige en ajoutant une formulation, sans toucher au code.
- Les réponses ont été rédigées par l'équipe Communalis à partir des synthèses. Chaque équipe doit relire les siennes.
- La ligne rouge « sécurité » de Kiosk s'applique aussi dans Communalis central : « Est-ce dangereux de brûler du plastique ? » y reçoit le renvoi de Kiosk, alors que SCoPE a une réponse. À trancher avec les deux équipes.
- Les vraies questions des habitants restent à recueillir, avec leur accord (doc 11, section 3). Aucun jeu écrit par l'équipe ne les remplace.
