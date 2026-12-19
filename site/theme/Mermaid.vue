<script setup lang="ts">
// Rend un bloc ```mermaid des pages Markdown, dans le navigateur, aux couleurs de Communalis.
// Le diagramme reste sur fond clair en mode sombre, comme une planche imprimée.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{ code: string; id: string }>()
const svg = ref('')
const erreur = ref('')
const source = decodeURIComponent(props.code)

let compteur = 0
const grand = ref(false)

// Version à taille réelle pour l'agrandissement : largeur du viewBox, sans réduction
const svgGrand = computed(() => {
  const m = svg.value.match(/viewBox="[\d.\-]+ [\d.\-]+ ([\d.]+) ([\d.]+)"/)
  if (!m) return svg.value
  return svg.value
    .replace(/width="100%"/, `width="${Math.ceil(Number(m[1]))}"`)
    .replace(/style="max-width:[^"]*"/, '')
})

function ouvrir() {
  grand.value = true
  document.documentElement.style.overflow = 'hidden'
}
function fermer() {
  grand.value = false
  document.documentElement.style.overflow = ''
}
function touche(e: KeyboardEvent) {
  if (e.key === 'Escape' && grand.value) fermer()
}
onBeforeUnmount(() => {
  window.removeEventListener('keydown', touche)
  document.documentElement.style.overflow = ''
})

onMounted(async () => {
  window.addEventListener('keydown', touche)
  try {
    // Mesurer les étiquettes avec la vraie police, sinon le texte déborde des boîtes
    if (document.fonts?.ready) await document.fonts.ready
    const { default: mermaid } = await import('mermaid')
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      fontFamily: "Ubuntu, 'Segoe UI', Arial, sans-serif",
      themeVariables: {
        fontFamily: "Ubuntu, 'Segoe UI', Arial, sans-serif",
        fontSize: '14px',
        background: '#FBF6E6',
        primaryColor: '#FFFCF3',
        primaryTextColor: '#15140F',
        primaryBorderColor: '#15140F',
        secondaryColor: '#F8E7A0',
        tertiaryColor: '#F3E9C6',
        lineColor: '#15140F',
        textColor: '#15140F',
        clusterBkg: '#F3E9C6',
        clusterBorder: '#CFC3A4',
        edgeLabelBackground: '#FBF6E6',
        actorBkg: '#FFFCF3',
        actorBorder: '#15140F',
        actorTextColor: '#15140F',
        signalColor: '#15140F',
        signalTextColor: '#15140F',
        noteBkgColor: '#F8E7A0',
        noteBorderColor: '#15140F',
        noteTextColor: '#15140F',
        activationBkgColor: '#F8E7A0',
        activationBorderColor: '#15140F',
      },
      flowchart: { htmlLabels: true, curve: 'basis', padding: 14, nodeSpacing: 36, rankSpacing: 46 },
      sequence: { mirrorActors: false, messageAlign: 'left', wrap: true },
    })
    compteur += 1
    const { svg: rendu } = await mermaid.render(`mermaid-${props.id}-${compteur}`, source)
    svg.value = rendu
  } catch (e) {
    erreur.value = e instanceof Error ? e.message : String(e)
  }
})
</script>

<template>
  <figure class="cm-mermaid">
    <button v-if="svg" type="button" class="cm-mermaid__agrandir" @click="ouvrir">Agrandir</button>
    <div v-if="svg" class="cm-mermaid__svg" v-html="svg" />
    <pre v-else-if="erreur" class="cm-mermaid__erreur">Diagramme illisible : {{ erreur }}

{{ source }}</pre>
    <div v-else class="cm-mermaid__attente">Dessin du diagramme…</div>
  </figure>
  <Teleport to="body">
    <div v-if="grand" class="cm-mermaid-plein" role="dialog" aria-modal="true" aria-label="Diagramme agrandi" @click.self="fermer">
      <button type="button" class="cm-mermaid__fermer" @click="fermer">Fermer · Échap</button>
      <div class="cm-mermaid-plein__svg" v-html="svgGrand" />
    </div>
  </Teleport>
</template>

<style scoped>
.cm-mermaid {
  position: relative;
  margin: 20px 0;
  padding: 44px 12px 18px;
  background: #fbf6e6;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow-x: auto;
}
.cm-mermaid__svg :deep(svg) {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 0 auto;
}
/* Les styles des pages (.vp-doc p, li…) ne doivent pas entrer dans les étiquettes du diagramme */
.cm-mermaid__svg :deep(foreignObject p),
.cm-mermaid__svg :deep(foreignObject div),
.cm-mermaid__svg :deep(foreignObject span) {
  margin: 0;
  line-height: 1.5;
  font-size: inherit;
}
.cm-mermaid__svg :deep(foreignObject b) {
  font-weight: 700;
}
.cm-mermaid__attente {
  min-height: 120px;
  display: grid;
  place-items: center;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  color: #5c5647;
}
.cm-mermaid__erreur {
  white-space: pre-wrap;
  font-size: 12px;
  color: #b3261e;
  margin: 0;
}
.cm-mermaid__agrandir,
.cm-mermaid__fermer {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #15140f;
  background: #fffcf3;
  border: 1px solid #15140f;
  border-radius: 4px;
  padding: 4px 10px;
  cursor: pointer;
}
.cm-mermaid__agrandir {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 1;
}
.cm-mermaid__agrandir:hover,
.cm-mermaid__fermer:hover {
  background: #f2cc2f;
}
.cm-mermaid-plein {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: #fbf6e6;
  overflow: auto;
  padding: 56px 24px 24px;
}
.cm-mermaid__fermer {
  position: fixed;
  top: 12px;
  right: 16px;
}
.cm-mermaid-plein__svg :deep(svg) {
  display: block;
  margin: 0 auto;
  max-width: none;
  height: auto;
}
.cm-mermaid-plein__svg :deep(foreignObject p),
.cm-mermaid-plein__svg :deep(foreignObject div),
.cm-mermaid-plein__svg :deep(foreignObject span) {
  margin: 0;
  line-height: 1.5;
  font-size: inherit;
}
</style>
