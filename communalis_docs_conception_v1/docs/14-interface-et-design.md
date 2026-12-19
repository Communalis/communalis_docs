# 14 — Interface et design : Communalis dans les écrans des solutions

Communalis apparaît **dans** les solutions, et sur une page à lui, Communalis central, qui répond pour tout HubCity. Ce document fixe ce que l'usager voit, pourquoi, et comment une solution l'intègre. Les maquettes sont dans `web/` et servies par le moteur sur `http://localhost:8000/web/`.

## 1. Principes

- **On sait toujours qui répond.** Communalis est le même partout : son jaune, son signe, son papier. La solution garde ses couleurs autour. Le rôle (« Guide culturel », « Assistant de la charte ») dit ce qu'il fait ici. Une réponse de Communalis ne se confond pas avec un contenu de la solution.
- **Lire d'abord.** L'accueil est jaune, la conversation passe sur crème : on lit à l'encre sur un fond calme. Pas d'émoji, pas d'effet « magique ». Seule l'entrée de Communalis central a un fond sombre à halos ; on n'y lit pas de texte long.
- **Quatre états, jamais confondus.** Réponse citée, hors corpus (« Je n'ai pas cette information »), ligne rouge (« Ce n'est pas mon rôle ici »), hors ligne ou erreur. Un refus n'est pas présenté comme une panne, une panne n'est pas présentée comme un refus.
- **Aucune fausse impression.** Pas de texte qui s'écrit lettre à lettre quand la réponse est déjà là : un état « Recherche dans les documents… » de 650 ms au minimum, puis la réponse entière. Si le moteur est éteint, l'interface le dit.
- **Ne proposer que ce qui marche.** Les questions suggérées viennent de la fiche de la solution (`/v1/solutions/{id}`) et un test vérifie qu'elles obtiennent toutes une réponse citée.
- **La vie privée se voit.** Mention permanente « Questions non conservées » ; le signalement se fait par motifs (faux, incomplet, source erronée, inapproprié), sans texte libre (ADR 0005).

## 2. Identité

Source : la charte graphique de Communalis et la maquette Figma de l'équipe. Fichiers : `web/communalis/assets/`.

**Le signe** : un cercle ouvert autour d'un centre. Un territoire, une entrée. Il tourne lentement pendant la recherche ; l'animation s'arrête si l'usager a demandé à les réduire. Il se pose à l'encre sur jaune, sable ou crème, ou en jaune sur encre, jamais en jaune sur blanc.

**Couleurs** :

| Rôle | Valeur | Usage |
|---|---|---|
| Jaune Communalis | `#F2CC2F` | accueil, bouton d'ouverture, citations |
| Jaune clair | `#F8E39A` / `#FCF2CB` | pastilles, survols |
| Sable, crème | `#F3E9C6` / `#FBF6E6` | fonds de page et de conversation |
| Encre | `#15140F` / `#3D3930` / `#5C5647` | texte principal, secondaire, mentions |
| Rouge | `#B3261E` | ligne rouge uniquement |
| Prune | `#9E1F7A` | mention « fiche fictive » uniquement |

Le jaune ne porte jamais de texte sur fond clair : le contraste serait insuffisant.

**Couleurs des solutions**, relevées sur leurs propres supports. Elles ne servent qu'à dire d'où vient une réponse ou où mène un bouton :

| Solution | Couleurs | Relevées sur |
|---|---|---|
| PLUS | jaune `#FFF44A`, encre `#2B2B2A` | logo, maquette Figma |
| SysWoe | bordeaux `#760F22`, rouge du logo `#C00722`, jaune `#FFF44A` | logo, maquette Figma |
| SCoPE | jaune `#FFF44A`, turquoise `#00FDFF`, noir | logo seulement : le reste de la charte est à obtenir de l'équipe |
| Kiosk Kollectif | violet `#5925DC`, ambre `#FBB003`, encre `#111318` | logo, présentation des cas d'usage, capture du site |

Une solution est toujours montrée par son vrai logo (`web/communalis/assets/logos/<id>.svg`), jamais par une pastille de remplacement.

**Typographie** : Poiret One pour le nom « Communalis », Ubuntu pour l'interface et la lecture, Syne Mono pour les références techniques. Les polices sont servies avec le composant : rien n'est téléchargé depuis Internet.

### Ce qui vient de la maquette Figma

| Repris | Adapté | Laissé de côté |
|---|---|---|
| L'entrée sombre de Communalis central : halos, disque or, logos en orbite, titre affiche | Le message d'accueil devient le champ de saisie, posé au même endroit | Le bouton de profil : Communalis n'a pas de compte |
| Le visage de pierre, en accueil | Le rond jaune : grand sur la page centrale, une courbe en haut de la feuille dans les solutions | Les doubles cadres et ombres |
| Le noir et jaune citron de PLUS, la carte d'Afrique | La carte sert au choix de la ville, pas de fond d'écran | Les textes en capitales espacées |
| Le bordeaux de SysWoe et ses boutons sombres | Le jaune de SysWoe réservé aux montants et aux repères | Les blocs jaunes pleine largeur sous du texte long |

## 3. Le composant `<communalis-assistant>`

Décision : ADR 0007. Fichier unique, sans dépendance, styles isolés.

```html
<script src="http://localhost:8000/web/communalis/communalis-assistant.js" defer></script>
<communalis-assistant solution="syswoe" mode="panel" host-label="SysWoe"></communalis-assistant>
```

| Attribut | Rôle |
|---|---|
| `solution` | `plus`, `syswoe`, `scope`, `kiosk` : corpus, suggestions, lignes rouges |
| `mode` | `sheet` (feuille mobile, glisser vers le bas pour fermer), `panel` (panneau latéral), `inline` (dans la page) |
| `api` | adresse du moteur (défaut : origine de la page, sinon `http://localhost:8000`) |
| `api-key` | clé de la solution si le moteur en exige ; voir limites |
| `host-label` | nom de la solution |
| `greeting`, `zone`, `open` | phrase d'accueil, filtre de zone, ouverture initiale |
| `bare` | retire l'en-tête et l'accueil : pour une page qui a déjà les siens, comme Communalis central |
| `llm` | `off` pour ne jamais demander la version rédigée par le modèle local |
| `today` | date de l'usager (`AAAA-MM-JJ`) : donne son sens à « samedi » dans une demande de parcours ; défaut : date du moteur |
| `route-map` | ajoute « Voir sur la carte » sous un parcours (la solution reçoit `communalis:route`) |

Méthodes : `open({ question, scope, send, after })`, `close()`, `toggle()`, `ask(question)`, `follow(previous, question)`, `reset()`, `setScope(scope)`. Événements :
- `communalis:open`, `communalis:close` ;
- `communalis:status` : moteur joignable ou non ;
- `communalis:exchange` : requête et réponse, sans clé ;
- `communalis:answer` : question, réponse et origine (moteur ou enregistrement) ;
- `communalis:route` : parcours affiché, ou « Voir sur la carte » avec `show: true` ;
- `communalis:contact` : bouton « Contacter » d'une annonce, ou « Voir dans Kiosk Kollectif » ; `detail` donne la solution d'origine, qui ouvre sa messagerie ou sa fiche.

Le même fichier fournit un client pour les écrans faits maison : `Communalis.connect({ solution })` (doc 10, section 6).

**Anatomie.** En-tête : signe, nom, rôle dans la solution, nouvelle conversation, fermer. Fil : question de l'usager, réponse avec citations `[n]` cliquables, sources citées (titre, section, solution, mention « fiche fictive »), extraits non cités repliés, extrait exact et licence au dépliage. Actions : copier (avec les sources), utile, signaler, référence de trace. Saisie : périmètre « la solution » ou « Tout HubCity » (`scope=ecosystem`), Entrée pour envoyer, Maj+Entrée pour aller à la ligne.

**Une autre solution sait.** Quand la réponse est ailleurs, Communalis le dit, nomme la solution et propose « Demander à tout HubCity ». Rien ne s'élargit sans ce geste. Une réponse venue d'une autre solution porte « Trouvé chez SysWoe », avec son logo. Le bouton qui mène dans une solution prend sa couleur.

**Contexte d'écran.** Une solution ouvre Communalis avec une question préparée à partir de ce que l'usager regarde (`open({ question })`) : la fiche d'une exposition, la carte « principe de fonte ». Le composant ne lit jamais la page lui-même.

**Questions de relance.** Le composant garde en mémoire les questions de la conversation et renvoie les dernières avec chaque requête (`history`). Le moteur rattache une relance (« Et c'est où ? », « Peut-on la visiter à distance ? ») à la question précédente ; la réponse l'indique au-dessus du texte, en petit : « En lien avec : Comment participer à l'atelier indigo ? ». Rien n'est enregistré dans le navigateur ni sur le serveur ; « Nouvelle conversation » efface tout. Une relance que les documents ne couvrent pas reçoit un refus, même si le sujet de la conversation y est (ADR 0008).

**Version rédigée par un modèle local.** Quand le moteur est configuré avec un modèle Ollama installé sur la machine (`COMMUNALIS_GENERATOR=ollama`), `/health` l'annonce (`llm`). Le composant cherche d'abord les extraits (passe extractive, en coulisse), affiche « Lecture de 3 extraits… », puis « Communalis réfléchit… » avec le modèle et un compteur de secondes, pendant que le modèle rédige (`generation: "llm"`). Aucun texte provisoire ne s'affiche : l'usager voit une seule réponse, finale. C'est la version rédigée si le moteur l'a vérifiée (citations valides, nombres présents, phrases appuyées sur les extraits) ; sinon, la réponse tirée des extraits, avec la raison en une ligne. Pendant la rédaction, le bouton d'envoi devient « Arrêter » : la réponse tirée des extraits s'affiche aussitôt. L'usager peut revenir aux phrases d'origine (« Rédigée » / « Extraits »). Une ligne rouge s'affiche sans attendre le modèle. Pour une question libre (« Comment fonctionne PLUS ? »), le modèle reçoit aussi des extraits moins proches : il formule une réponse courte, éventuellement partielle, ou dit qu'il n'a pas les éléments. Les modèles `:cloud` d'Ollama sont refusés par le moteur : la question quitterait la machine. L'attribut `llm="off"` désactive cette seconde passe.

**Parcours et annonces.** Une demande de parcours (« Propose-moi un parcours à Bè samedi ») reçoit une frise horaire. Chaque étape affiche l'heure, le nom, le lieu et ce qu'on y voit en plus (une exposition), avec ses citations. Les lieux fermés ce jour-là et les expositions visibles en ligne apparaissent dans un encadré. Une recherche d'annonces (« Je cherche une couturière à Bè ») reçoit des cartes : type, catégorie, prix, titre cité, auteur et quartier, description, bouton « Contacter dans SysWoe » ou « Voir dans Kiosk Kollectif ». Ni note ni coordonnées. Ces réponses sont calculées par le moteur à partir des fiches et des annonces : le composant n'appelle pas le modèle pour les rédiger. Il affiche « Composition du parcours… » ou « Recherche dans les annonces… » pendant le calcul. Un parcours sans quartier affiche « Précisez votre demande » et la liste des quartiers (ADR 0009).

**Hors ligne.** Si le moteur ne répond pas, un bandeau le signale et le composant rejoue les réponses enregistrées par `make snapshot` (`web/communalis/snapshot.js`, produites par le moteur, jamais écrites à la main). Toute autre question reçoit « Hors ligne : réponse impossible ».

**Accessibilité.** Rôle `dialog` (feuille, panneau) et `log` avec annonce polie des réponses ; Échap ferme et rend le focus à l'élément d'origine ; tout est utilisable au clavier. Les contrastes des mentions secondaires restent à auditer.

## 4. Les maquettes

Applications **simulées** : lieux, acteurs, soldes et opérations sont fictifs. Les réponses viennent du moteur réel.

- **Communalis central** (`web/index.html`) : une seule entrée pour tout HubCity. Les logos des quatre solutions entourent le visage ; dès la première question, la conversation s'ouvre à gauche et la solution qui répond s'allume, avec la raison en une ligne. Plus bas : ce que Communalis lit chez chacune, les gestes branchés, ce qui manque encore. Ces listes viennent de l'API (`/v1/solutions`, `/v1/capabilities`), pas de la page.
- **PLUS** (`web/plus/`, téléphone Android) : écran Explorer (quartier choisi par l'usager, sans géolocalisation ; carte simplifiée de Lomé), fiche de l'exposition « Lumières de Bè », Agenda. Trois entrées : le bouton rond jaune, la carte « Une question sur cette exposition ? » de la fiche, « Composer ma journée » dans l'Agenda. Écran « Choisir une ville » sur la carte d'Afrique. Mode `sheet`.
  - **Parcours (P2)** : « Parcours de samedi » sur la carte et « Composer ma journée » dans l'Agenda. PLUS dessine les étapes numérotées sur sa carte et atténue les autres repères. Une pastille rappelle le parcours et permet de l'effacer.
  - **Proposer une fiche (P3)** : onglet Profil. La contributrice écrit avec ses mots, puis « Structurer la fiche » appelle `/v1/draft`. Les règles répondent tout de suite ; la relecture par le modèle local est une option, annoncée comme lente. Chaque champ reste modifiable et indique son origine (repris du texte, proposé et vérifié, à compléter). L'envoi à la modération entre pairs (simulé) reste bloqué tant que les trois vérifications ne sont pas cochées.
- **SysWoe** (`web/syswoe/`, application web) : Accueil avec portefeuille, principe de fonte, crédit mutuel et Pop Up géant, chacun relié à une question préparée ; Communalis en panneau ancré (`Ctrl K`), qui repousse le contenu au lieu de le masquer. Page « La charte » avec Communalis intégré dans la page (mode `inline`).
  - **Marché du quartier (Y2)** : la liste des annonces de SysWoe, filtrée par type (offres ou demandes) et par quartier. La recherche en langage courant passe par `/v1/match` : « Trouvé par Communalis », annonces numérotées comme extraits cités, mention sur l'absence de note et de coordonnées. « Écrire » renvoie vers la messagerie de SysWoe.
- **Coque de présentation** (`web/shared/`) : bascule entre Communalis central, PLUS et SysWoe, état du moteur, scénarios (réponses citées, relances, depuis un écran, parcours culturel, annonces du marché, refus, lignes rouges, transversal) et panneau « Coulisses » montrant la requête et la réponse réelles de l'API.

L'ancienne maquette `docs/mockup/index.html` est gardée pour mémoire : Communalis central la remplace.

## 5. Limites et suites

- **Relances par règles simples** (ADR 0008) : une relance non reconnue (« Le matériel est fourni ? ») est traitée comme une question seule. Aucune mémoire au-delà de la conversation en cours (ADR 0005).
- **« Arrêter » libère l'écran, pas le modèle** : la rédaction en cours se termine sur le serveur, et la question suivante attend qu'elle finisse. Annuler l'appel au modèle quand l'usager arrête demande un appel en flux continu (streaming) côté moteur.
- **Clé d'API dans le navigateur** : lisible par l'usager. En production, relais côté serveur de la solution ou accès limité au réseau local.
- **PLUS est une application Android** : la maquette montre le parcours ; l'intégration réelle se fera en natif (appel `/v1/ask` et mêmes règles d'affichage) ou par vue web.
- **Kiosk Kollectif (Bubble)** : à tester avec un élément HTML personnalisé.
- **Brouillon par le modèle local** : 3 à 4 minutes par fiche sur la machine de développement (gemma4:e4b, processeur seul). Les règles restent le chemin par défaut ; le modèle est une relecture demandée explicitement.
- **Carte du parcours** : positions approximatives sur une carte schématique. Une vraie carte demandera les coordonnées des lieux dans l'export de PLUS.
- **Langues** : textes du composant en français ; éwé et kabiyè avec la v0.4 (doc 09).
- **Visage de pierre** : image reprise de la maquette Figma de l'équipe. Son auteur et ses droits sont à confirmer avant tout usage public.
- **À faire pendant le bootcamp** : audit d'accessibilité, essais avec des habitants de Bè et des membres SysWoe.
