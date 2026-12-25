# Communalis · site de documentation

Site de documentation de **Communalis**, l'intelligence territoriale de l'écosystème HubCity (Bootcamp Communalis, WoeLab Lomé, décembre 2026) : dossier d'étude, cas d'usage PLUS et SysWoe, étude de faisabilité, conception, préparation et ressources.

Construit avec [VitePress](https://vitepress.dev), déployé sur Vercel et GitHub Pages.

## Démarrer

```bash
npm install
npm run docs:dev       # aperçu sur http://localhost:5173
npm run docs:build     # site statique dans docs/.vitepress/dist
npm run docs:preview   # sert le résultat de la construction
```

Node.js 18 ou plus récent.

## Structure

```
site/                    configuration (config.mts) et thème (theme/) du site
scripts/prepare-site.mjs copie site/ dans docs/.vitepress/ avant chaque construction
docs/
├── index.md             page d'accueil
├── lire.md              guide de lecture
├── 01…14-*.md           dossier d'étude
├── solutions/           un onglet par solution : syswoe/, scope/, kiosk/, plus/
│                        (vue d'ensemble, cas d'usage, étude technique, intégration)
├── equipe/              présentation commune des membres (profils dans membres.json)
├── cas-usage/           méthode et vue transverse des cas d'usage
├── faisabilite/         synthèse de faisabilité, socle commun, plan d'exécution
├── adr/                 décisions d'architecture
├── brand/               identité visuelle (logos SVG, jetons)
├── preparation/         guide de préparation, collecte des données
├── ressources/          maquette, présentations, glossaire, déploiement
└── public/              fichiers servis tels quels : maquette, polices, logos, présentations
```

## Déployer sur Vercel

1. Pousser ce dépôt sur GitHub (ligne de commande, GitHub Desktop ou glisser-déposer : aucun dossier caché n'est nécessaire).
2. Vercel › Add New › Project › importer le dépôt › Deploy. Les réglages sont dans `vercel.json`.

## Déployer sur GitHub Pages

Le workflow `.github/workflows/deploy-pages.yml` vérifie la construction sur les pull requests vers `main` et publie le site après chaque push sur `main`. Dans le dépôt GitHub, choisir **Settings › Pages › Build and deployment › Source › GitHub Actions**. Le site sera disponible à l'adresse `https://communalis.github.io/communalis_docs/`.

## Licence

Textes et code du site : MIT (provisoire, voir `docs/adr/0006-licence.md`). Polices : OFL et UFL (licences dans `docs/public/fonts/`). Les logos des partenaires restent la propriété de leurs titulaires.
