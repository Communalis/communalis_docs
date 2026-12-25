# Déployer ce site

Le site est construit avec [VitePress](https://vitepress.dev) à partir du dossier `docs/` du dépôt. Il est statique : aucun serveur n'est nécessaire.

## En local

```bash
npm install
npm run docs:dev       # aperçu sur http://localhost:5173
npm run docs:build     # site statique dans docs/.vitepress/dist
npm run docs:preview   # sert le résultat de la construction
```

Node.js 18 ou plus récent.

## Sur Vercel

1. Pousser le dépôt sur GitHub (`git push`, GitHub Desktop ou glisser-déposer sur github.com). La configuration et le thème du site sont dans `site/` ; la commande de construction les copie dans `docs/.vitepress/`, où VitePress les attend. Ce dossier caché n'a donc pas besoin d'être dans le dépôt.
2. Sur Vercel : **Add New › Project**, importer le dépôt.
3. Laisser la racine du projet à la racine du dépôt. Les réglages sont lus dans `vercel.json` :
   - commande de construction : `npm run docs:build` ;
   - dossier publié : `docs/.vitepress/dist`.
4. **Deploy**. Chaque push sur `main` redéploie le site ; chaque branche ou PR obtient une URL d'aperçu.

## Sur GitHub Pages

Le workflow `.github/workflows/deploy-pages.yml` construit le site à chaque pull request vers `main` et le publie après chaque push sur `main`.

1. Dans le dépôt GitHub, ouvrir **Settings › Pages**.
2. Sous **Build and deployment**, choisir **GitHub Actions** comme source.
3. Après le déploiement, le site est accessible à `https://communalis.github.io/communalis_docs/`.

La configuration VitePress applique automatiquement la base `/communalis_docs/` sur GitHub Actions ; en local, elle conserve `/`.

## Variables utiles

| Variable | Rôle | Exemple |
|---|---|---|
| `DOCS_REPO_URL` | Adresse du dépôt GitHub, si elle change : lien « Modifier cette page » et liens vers le code | `https://github.com/Communalis/communalis_docs` (valeur par défaut) |

À définir dans Vercel (**Settings › Environment Variables**) ou dans l'environnement avant `npm run docs:build`.

## Ajouter une page

1. Créer un fichier `.md` dans `docs/` (ou un sous-dossier).
2. L'ajouter à la barre latérale dans `site/config.mts`.
3. Les images et fichiers à servir tels quels vont dans `docs/public/` et s'appellent par `/nom-du-fichier`.
