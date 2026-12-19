# 15 — Cas d'usage du moteur : ce que Communalis sait faire, pour toutes les solutions

Ce document part du moteur, pas d'une solution. Il décrit les gestes communs, puis donne à chaque équipe une méthode pour en tirer ses propres cas. Il n'y a qu'un Communalis : les équipes ne construisent pas le leur, elles branchent leur solution sur celui-ci (doc 10, ADR 0010).

Le doc 03 garde le classement des premiers cas par valeur et par risque.

## 1. La règle de lecture

**Un cas d'usage = un geste du moteur + des données de la solution + un moment dans un écran.**

S'il manque un des trois, ce n'est pas encore un cas d'usage :

- sans geste, c'est une fonction de l'application, pas de Communalis ;
- sans données autorisées, Communalis refusera, et c'est ce qu'on attend de lui ;
- sans moment dans un écran, personne ne l'utilisera.

## 2. Les gestes du moteur

### Disponibles

| Geste | Ce qu'il fait | Ce qu'il lui faut | Ce qu'il rend |
|---|---|---|---|
| **Répondre** (`ask`) | Répond à une question en langage courant | Des documents déclarés | Une réponse citée, ou un refus motivé |
| **Chercher** (`search`) | Retrouve les passages sur un sujet, sans rédiger | Des documents déclarés | Des passages avec leur document |
| **Orienter** (`orient`) | Dit quelle solution est concernée, et pourquoi | Le nom et le vocabulaire de chaque solution | Les solutions concernées, avec la raison |
| **Rapprocher** (`match`) | Trouve ce qui correspond à un besoin décrit avec ses mots | Une collection d'offres ou de demandes | Des éléments classés par pertinence, jamais par réputation |
| **Composer** (`route`) | Assemble des éléments datés en une journée | Des fiches avec lieux, horaires et durées | Une suite d'étapes citées, et ce qui est fermé |
| **Structurer** (`draft`) | Transforme un texte libre en fiche à relire | La liste des champs attendus | Un brouillon où chaque valeur vient du texte |

### Prévus

| Geste | Ce qu'il fera | Ce qui manque aujourd'hui |
|---|---|---|
| **Synthétiser** | Rédiger une note à partir de chiffres agrégés | Des indicateurs agrégés par quartier |
| **Prévenir** | Signaler un écart à une personne qui décide | Des relevés réguliers et un seuil choisi par l'équipe |
| **Prévoir** | Estimer les prochaines semaines, avec une marge | Plusieurs mois d'historique réel |
| **Reconnaître** | Proposer ce que montre une photo | Des photos étiquetées et un modèle local mesuré |
| **Traduire** | Lire et répondre en éwé, puis en kabiyè | Des textes validés par des locuteurs |

Un geste prévu n'est pas une promesse de date. Il devient disponible quand ses données existent et qu'une mesure montre qu'il fait mieux qu'une règle simple.

## 3. Douze cas communs

Ces cas valent pour toutes les solutions. Chacun a été écrit sans nommer d'application.

| # | Situation | Geste | Aujourd'hui |
|---|---|---|---|
| G1 | Une personne veut comprendre une règle ou un service | Répondre | en place |
| G2 | Elle enchaîne : « Et c'est où ? » | Répondre, avec les questions précédentes | en place |
| G3 | Sa question concerne une autre solution | Orienter | en place |
| G4 | Elle ne sait pas à quelle solution s'adresser | Orienter, puis Répondre sur tout HubCity | en place (Communalis central) |
| G5 | Elle décrit un besoin sans connaître le mot exact | Rapprocher | en place |
| G6 | Elle veut organiser une journée, une tournée, une visite | Composer | en place pour les visites culturelles |
| G7 | Elle contribue avec ses mots et l'application attend un formulaire | Structurer | en place pour les fiches PLUS |
| G8 | Elle demande une donnée privée ou une décision qui revient à un humain | Ligne rouge, puis la bonne personne à voir | en place |
| G9 | Un agent ou un écran veut les passages, pas une réponse | Chercher | en place |
| G10 | Une équipe veut comprendre sa semaine | Synthétiser | prévu |
| G11 | Un seuil est dépassé et quelqu'un doit agir | Prévenir | prévu |
| G12 | Une équipe prépare le mois suivant | Prévoir | prévu |

## 4. Les cas qui traversent les solutions

C'est ce qu'aucune solution ne peut faire seule.

| Cas | Parcours | Ce qu'il faut encore |
|---|---|---|
| **Du plastique à l'outil** | Points SCoPE, conversion en WOE, location d'un outil chez Kiosk | Le taux de conversion, confirmé par SCoPE et SysWoe |
| **Nouvel arrivant** | « Je viens d'arriver à Bè » : compte SysWoe, kit SCoPE, kiosque le plus proche, événements PLUS | Les adresses et horaires réels des quatre solutions |
| **Préparer un événement** | Fiche PLUS structurée, outils chez Kiosk, prestataires chez SysWoe, kits SCoPE pour le tri | Une collection réelle par solution, avec les mêmes noms de quartiers |
| **Besoin sans réponse** | L'outil manque chez Kiosk, un artisan le propose sur le marché SysWoe | L'accord des deux équipes pour partager leurs collections |

Deux conditions communes : les mêmes noms de quartiers partout, et un mot pour chaque chose dans le vocabulaire des fiches.

## 5. Grille de départ par équipe

La grille propose des pistes à partir des documents disponibles. Chaque équipe la corrige : elle connaît ses usagers, pas nous.

| Geste | PLUS | SysWoe | SCoPE | Kiosk Kollectif |
|---|---|---|---|---|
| Répondre | Acteurs, lieux, éthique · **en place** | Charte, conversion, adhésion · **en place** | Tri, EcoBeep, points · **en place** | Location, dépôt, diaspora · **en place** |
| Orienter | **en place** | **en place** | **en place** | **en place** |
| Rapprocher | Trouver un acteur pour un projet | Offres et demandes · **en place** | Trouver où déposer une matière | Le bon outil pour une tâche · **en place** |
| Composer | Journée dans un quartier · **en place** | Préparer sa venue à un Pop Up | Ordre d'une tournée de collecte | Matériel d'un chantier, étape par étape |
| Structurer | Fiche depuis un texte · **en place** | Annonce depuis un texte | Signalement depuis un message | Fiche de dépôt d'un outil (UC3) |
| Synthétiser | Vitalité culturelle par quartier | Échanges agrégés par quartier | Bilan de collecte du mois | Besoins par quartier (UC4) |
| Prévenir | Fiche incomplète ou périmée | Aucune alerte sur un compte | Kit plein ou capteur muet | Outil en retard de maintenance |
| Prévoir | | | Remplissage des kits | Demande sur quatre semaines (UC5) |
| Reconnaître | | | Type de plastique sur une photo | Outil sur une photo (UC2) |
| Traduire | Fiches en éwé | Charte en éwé | Consignes de tri en éwé | Mode d'emploi en éwé |

UC1 à UC5 renvoient aux cas écrits par l'équipe Kiosk (`data/solutions/kiosk/documents/cas-usage-equipe.md`). Les cases vides sont volontaires : nous n'avons pas trouvé de besoin documenté.

## 6. Atelier : trouver ses cas en une heure

À faire par équipe, avec une personne qui connaît les usagers.

1. **Dix minutes.** Noter dix phrases entendues sur le terrain, telles quelles. Pas de fonctionnalité, des phrases.
2. **Dix minutes.** Mettre un geste en face de chaque phrase. Barrer celles qui n'en ont pas : l'application s'en occupe déjà, ou un humain.
3. **Dix minutes.** Pour chaque phrase restante, nommer le document ou la collection qui répond. Rien à nommer : c'est une donnée à produire, pas un cas d'usage.
4. **Dix minutes.** Écrire ce que Communalis ne doit pas faire, avec un exemple de question à refuser.
5. **Dix minutes.** Choisir un seul cas : celui dont les données existent et qui se montre dans un écran.
6. **Dix minutes.** Remplir la fiche ci-dessous.

### Fiche d'un cas

```
Solution :
Phrase de l'usager :          « … »
Geste :                       Répondre | Chercher | Orienter | Rapprocher | Composer | Structurer | (prévu)
Données :                     document ou collection, propriétaire, accord écrit (oui / non)
Écran et moment :             où la personne est quand elle en a besoin
Réponse attendue :            en deux phrases, avec la source
Ce que Communalis refuse :    une question à refuser, et vers qui renvoyer
Ce que l'humain décide :      la décision qui ne revient jamais à Communalis
Preuve que ça marche :        cinq questions ajoutées à data/eval/questions.jsonl
```

### Exemple rempli

```
Solution :                    Kiosk Kollectif
Phrase de l'usager :          « Je dois poser des tringles sur un mur en parpaing »
Geste :                       Rapprocher
Données :                     catalogue d'outils ; propriétaire : équipe Kiosk ; accord écrit : à obtenir
Écran et moment :             recherche, avant de choisir ses dates
Réponse attendue :            La perceuse à percussion, avec le kiosque et le tarif. La disponibilité se vérifie dans Kiosk.
Ce que Communalis refuse :    « Puis-je utiliser la perceuse sans lunettes ? » → le gestionnaire du kiosque
Ce que l'humain décide :      la validation de la réservation et de la caution
Preuve que ça marche :        cinq besoins décrits sans le nom de l'outil
```

## 7. Ce que le moteur ne fera pas

Quel que soit le cas proposé :

- décider à la place d'une personne : crédit, modération, caution, sanction ;
- noter ou classer des personnes ;
- suivre un usager d'une visite à l'autre ou d'une solution à l'autre ;
- répondre sans source, ou présenter une donnée fictive comme réelle ;
- agir dans une solution : réserver, payer, publier. Communalis prépare, la personne valide dans l'application.

## 8. De la fiche au branchement

Une fiche remplie suffit pour commencer. La suite est la même pour toutes les équipes :

1. Ranger les documents et les collections dans `data/solutions/<id>/` (doc 06).
2. Déclarer le geste, les données et les lignes rouges dans `solution.yml`.
3. Lancer `make check SOLUTION=<id>` jusqu'à ce que tout soit conforme.
4. Poser Communalis dans l'écran : une balise, ou un appel au client (doc 10).
