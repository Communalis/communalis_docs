import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import TeamDirectory from './TeamDirectory.vue'
import SolutionTabs from './SolutionTabs.vue'
import Mermaid from './Mermaid.vue'
import './fonts.css'
import './style.css'

export default {
  extends: DefaultTheme,
  // Onglets des solutions en tête de chaque page /solutions/
  Layout: () => h(DefaultTheme.Layout, null, { 'doc-before': () => h(SolutionTabs) }),
  // Blocs ```mermaid des pages (voir markdown.config dans config.mts)
  enhanceApp({ app }) {
    app.component('Mermaid', Mermaid)
    app.component('TeamDirectory', TeamDirectory)
  },
} satisfies Theme
