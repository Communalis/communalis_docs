import { defineConfig } from 'vitepress'
import path from 'node:path'

// Adresse du dépôt GitHub (lien « Modifier cette page » et liens vers le code hors de docs/).
// À définir dans Vercel ou GitHub Actions : DOCS_REPO_URL
const REPO = (process.env.DOCS_REPO_URL || 'https://github.com/Communalis/communalis_docs').replace(/\/$/, '')
const BRANCH = process.env.DOCS_REPO_BRANCH || 'main'

// Groupe de barre latérale pour une solution : mêmes pages partout, pages propres en plus.
type Item = { text: string; link: string }
function solutionGroup(id: string, name: string, extra: Item[] = []) {
  const base = `/solutions/${id}/`
  const items: Item[] = [
    { text: "Vue d'ensemble", link: base },
    { text: "Cas d'usage", link: `${base}cas-usage` },
    { text: 'Étude technique', link: `${base}etude-technique` },
    ...extra,
    { text: 'Intégration', link: `${base}integration` },
  ]
  return { text: name, collapsed: true, items }
}

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/communalis_docs/' : '/',
  lang: 'fr-FR',
  title: 'Communalis',
  titleTemplate: ':title · Communalis',
  description: "Étude, conception et faisabilité de Communalis, l'intelligence territoriale de l'écosystème HubCity.",
  cleanUrls: true,
  lastUpdated: true,
  srcExclude: [
    'README.md',
    '**/_*.md',
    // Anciens emplacements (avant les onglets par solution) : ignorés s'ils traînent encore dans le dépôt
    'integrations/**',
    'cas-usage/plus.md',
    'cas-usage/syswoe.md',
    'faisabilite/plus.md',
    'faisabilite/syswoe.md',
    // Remplacé par 14-interface-et-design.md (19 décembre)
    '14-design-ux-et-integration.md',
  ],
  // Fichiers servis tels quels depuis docs/public (présentations, maquette)
  ignoreDeadLinks: [/^\/presentations\//, /^\/maquette\//, /^\/diagrams\//],

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#15140F' }],
    ['meta', { property: 'og:title', content: 'Communalis · Documentation' }],
    ['meta', { property: 'og:description', content: "L'intelligence territoriale de l'écosystème HubCity : étude, cas d'usage, faisabilité." }],
  ],

  markdown: {
    lineNumbers: false,
    config(md) {
      // Les blocs ```mermaid deviennent des diagrammes, dessinés dans le navigateur (site/theme/Mermaid.vue).
      const fence = md.renderer.rules.fence!
      md.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const token = tokens[idx]
        if (token.info.trim().split(/\s+/)[0] === 'mermaid') {
          return `<Mermaid id="${idx}" code="${encodeURIComponent(token.content)}" />`
        }
        return fence(tokens, idx, options, env, self)
      }

      // Les liens relatifs qui sortent de docs/ (code, README racine…) pointent vers le dépôt GitHub.
      const base = md.renderer.rules.link_open
      md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        const href = tokens[idx].attrGet('href')
        if (href && href.startsWith('../') && env?.relativePath) {
          const target = path.posix.normalize(path.posix.join('docs', path.posix.dirname(env.relativePath), href))
          if (!target.startsWith('docs/')) {
            tokens[idx].attrSet('href', `${REPO}/blob/${BRANCH}/${target}`)
            tokens[idx].attrSet('target', '_blank')
            tokens[idx].attrSet('rel', 'noopener')
          }
        }
        return base ? base(tokens, idx, options, env, self) : self.renderToken(tokens, idx, options)
      }
    },
  },

  themeConfig: {
    logo: { light: '/logo.svg', dark: '/logo-dark.svg', alt: 'Communalis' },
    siteTitle: 'COMMUNALIS',

    nav: [
      {
        text: 'Étude',
        activeMatch: '^/(\\d\\d-|cas-usage/|faisabilite/|adr/|brand/|lire)',
        items: [
          { text: 'Guide de lecture', link: '/lire' },
          { text: "Dossier d'étude (01 à 15)", link: '/01-contexte-et-vision' },
          { text: "Cas d'usage : méthode et vue transverse", link: '/cas-usage/' },
          { text: 'Faisabilité : synthèse et socle commun', link: '/faisabilite/' },
          { text: "Décisions d'architecture", link: '/adr/0001-rag-avant-entrainement' },
        ],
      },
      { text: 'Conception technique', link: '/conception/', activeMatch: '^/conception/' },
      { text: 'Équipe', link: '/equipe/' },
      { text: 'SysWoe', link: '/solutions/syswoe/', activeMatch: '^/solutions/syswoe/' },
      { text: 'SCoPE', link: '/solutions/scope/', activeMatch: '^/solutions/scope/' },
      { text: 'Kiosk Kollectif', link: '/solutions/kiosk/', activeMatch: '^/solutions/kiosk/' },
      { text: 'PLUS', link: '/solutions/plus/', activeMatch: '^/solutions/plus/' },
      {
        text: 'Ressources',
        items: [
          { text: 'Maquette interactive', link: '/ressources/maquette' },
          { text: 'Présentations', link: '/ressources/presentations' },
          { text: 'Identité visuelle', link: '/brand/' },
          { text: 'Glossaire', link: '/ressources/glossaire' },
          { text: 'Préparation du bootcamp', link: '/preparation/guide' },
          { text: 'Journal', link: '/journal' },
        ],
      },
    ],

    sidebar: {
      '/solutions/': [
        {
          text: 'Solutions HubCity',
          items: [{ text: 'Communalis dans les quatre solutions', link: '/solutions/' }],
        },
        solutionGroup('syswoe', 'SysWoe'),
        solutionGroup('scope', 'SCoPE'),
        solutionGroup('kiosk', 'Kiosk Kollectif', [{ text: 'Modèle de données', link: '/solutions/kiosk/modele-de-donnees' }]),
        solutionGroup('plus', 'PLUS'),
        {
          text: 'Transverse',
          collapsed: true,
          items: [
            { text: "Cas d'usage : méthode", link: '/cas-usage/' },
            { text: 'Mise en œuvre commune', link: '/cas-usage/mise-en-oeuvre' },
            { text: 'Faisabilité : synthèse et socle', link: '/faisabilite/' },
            { text: "Plan d'exécution", link: '/faisabilite/execution' },
          ],
        },
      ],
      '/conception/': [
        {
          text: 'Conception technique v1',
          items: [
            { text: "Vue d'ensemble et démarche", link: '/conception/' },
            { text: 'Cadre et exigences', link: '/conception/cadre' },
            { text: 'Architecture en couches', link: '/conception/architecture' },
          ],
        },
        {
          text: 'Les couches',
          items: [
            { text: 'Données et mémoire', link: '/conception/donnees-et-memoire' },
            { text: 'Moteur IA', link: '/conception/moteur-ia' },
            { text: 'Outils', link: '/conception/outils' },
            { text: 'API et intégration', link: '/conception/api-integration' },
            { text: 'Perception (IoT)', link: '/conception/perception-iot' },
            { text: 'Voix et langues', link: '/conception/voix-et-langues' },
            { text: 'Agent et actions', link: '/conception/agent-et-actions' },
            { text: 'Sécurité et authentification', link: '/conception/securite-authentification' },
          ],
        },
        {
          text: 'Mettre en œuvre',
          items: [
            { text: 'Déploiement', link: '/conception/deploiement' },
            { text: 'Décisions techniques', link: '/conception/decisions' },
          ],
        },
        {
          text: "Pour aller plus loin",
          collapsed: true,
          items: [
            { text: '05 · Architecture (v0.1)', link: '/05-architecture' },
            { text: '10 · Norme de branchement', link: '/10-integration' },
            { text: '15 · Cas d\'usage du moteur', link: '/15-cas-usage-du-moteur' },
            { text: "Décisions d'architecture (ADR)", link: '/adr/0010-moteur-commun-et-norme-de-branchement' },
          ],
        },
      ],
      '/': [
        {
          text: 'Commencer',
          items: [
            { text: 'Accueil', link: '/' },
            { text: 'Guide de lecture', link: '/lire' },
            { text: 'Équipe', link: '/equipe/' },
            { text: 'Glossaire', link: '/ressources/glossaire' },
          ],
        },
        {
          text: 'Solutions',
          items: [
            { text: "Vue d'ensemble", link: '/solutions/' },
            { text: 'SysWoe', link: '/solutions/syswoe/' },
            { text: 'SCoPE', link: '/solutions/scope/' },
            { text: 'Kiosk Kollectif', link: '/solutions/kiosk/' },
            { text: 'PLUS', link: '/solutions/plus/' },
          ],
        },
        {
          text: "Dossier d'étude",
          collapsed: false,
          items: [
            { text: '01 · Contexte et vision', link: '/01-contexte-et-vision' },
            { text: "02 · Inventaire de l'existant", link: '/02-inventaire-existant' },
            { text: "03 · Cas d'usage (étude initiale)", link: '/03-cas-usage' },
            { text: '04 · Contraintes', link: '/04-contraintes' },
            { text: '05 · Architecture', link: '/05-architecture' },
            { text: '06 · Données et connaissances', link: '/06-donnees-et-connaissances' },
            { text: '07 · Modèles et entraînement', link: '/07-modeles-et-entrainement' },
            { text: '08 · Déploiement', link: '/08-deploiement' },
            { text: '09 · Inférence', link: '/09-inference' },
            { text: '10 · Norme de branchement', link: '/10-integration' },
            { text: '11 · Évaluation et gouvernance', link: '/11-evaluation-et-gouvernance' },
            { text: '12 · Plan du bootcamp', link: '/12-plan-bootcamp' },
            { text: '13 · Questions ouvertes', link: '/13-questions-ouvertes' },
            { text: '14 · Interface et design', link: '/14-interface-et-design' },
            { text: "15 · Cas d'usage du moteur", link: '/15-cas-usage-du-moteur' },
          ],
        },
        {
          text: 'Conception technique v1',
          collapsed: true,
          items: [
            { text: "Vue d'ensemble et démarche", link: '/conception/' },
            { text: 'Architecture en couches', link: '/conception/architecture' },
            { text: 'Décisions techniques', link: '/conception/decisions' },
          ],
        },
        {
          text: 'Transverse',
          collapsed: false,
          items: [
            { text: "Cas d'usage : méthode", link: '/cas-usage/' },
            { text: 'Mise en œuvre commune', link: '/cas-usage/mise-en-oeuvre' },
            { text: 'Faisabilité : synthèse et socle', link: '/faisabilite/' },
            { text: "Plan d'exécution", link: '/faisabilite/execution' },
          ],
        },
        {
          text: "Décisions d'architecture",
          collapsed: true,
          items: [
            { text: '0001 · RAG avant entraînement', link: '/adr/0001-rag-avant-entrainement' },
            { text: "0002 · Local d'abord", link: '/adr/0002-local-first' },
            { text: '0003 · Recherche lexicale par défaut', link: '/adr/0003-retriever-lexical-par-defaut' },
            { text: "0004 · Contrat d'API commun", link: '/adr/0004-contrat-api-commun' },
            { text: '0005 · Pas de profilage', link: '/adr/0005-pas-de-profilage' },
            { text: '0006 · Licence', link: '/adr/0006-licence' },
            { text: '0007 · Composant web', link: '/adr/0007-integration-widget-api-mcp' },
            { text: '0008 · Questions de relance', link: '/adr/0008-questions-de-relance' },
            { text: '0009 · Données structurées', link: '/adr/0009-donnees-structurees-et-cas-p2-y2-p3' },
            { text: '0010 · Moteur commun et branchement', link: '/adr/0010-moteur-commun-et-norme-de-branchement' },
            { text: '0011 · Situations concrètes', link: '/adr/0011-situations-concretes' },
          ],
        },
        {
          text: 'Préparation et données',
          collapsed: true,
          items: [
            { text: 'Guide de préparation', link: '/preparation/guide' },
            { text: 'Collecte et stockage des données', link: '/preparation/collecte-donnees' },
          ],
        },
        {
          text: 'Ressources',
          collapsed: true,
          items: [
            { text: 'Maquette interactive', link: '/ressources/maquette' },
            { text: 'Identité visuelle', link: '/brand/' },
            { text: 'Présentations', link: '/ressources/presentations' },
            { text: 'Journal du bootcamp', link: '/journal' },
            { text: 'Déployer ce site', link: '/ressources/deploiement-site' },
          ],
        },
      ],
    },

    outline: { level: [2, 3], label: 'Sur cette page' },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: 'Rechercher', buttonAriaLabel: 'Rechercher' },
          modal: {
            displayDetails: 'Afficher le détail',
            resetButtonTitle: 'Effacer la recherche',
            backButtonTitle: 'Fermer la recherche',
            noResultsText: 'Aucun résultat pour',
            footer: { selectText: 'choisir', navigateText: 'naviguer', closeText: 'fermer' },
          },
        },
      },
    },
    editLink: { pattern: `${REPO}/edit/${BRANCH}/docs/:path`, text: 'Modifier cette page sur GitHub' },
    socialLinks: [{ icon: 'github', link: REPO }],
    docFooter: { prev: 'Page précédente', next: 'Page suivante' },
    lastUpdated: { text: 'Mis à jour le', formatOptions: { dateStyle: 'long' } },
    darkModeSwitchLabel: 'Apparence',
    lightModeSwitchTitle: 'Passer en clair',
    darkModeSwitchTitle: 'Passer en sombre',
    sidebarMenuLabel: 'Menu',
    returnToTopLabel: 'Haut de page',
    langMenuLabel: 'Langue',
    notFound: {
      title: 'PAGE INTROUVABLE',
      quote: "Pas de source, pas de réponse : cette page n'existe pas.",
      linkText: "Retour à l'accueil",
    },
    footer: {
      message: 'Bootcamp Communalis · HubCity · WoeLab · Lomé, décembre 2026. Code sous licence MIT (provisoire) ; les corpus gardent leur licence propre.',
      copyright: 'Équipe 2 · PLUS',
    },
  },
})
