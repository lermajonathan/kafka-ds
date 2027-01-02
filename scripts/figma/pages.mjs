// Phase B pages of the Figma file (Cover, Getting started, Foundations, Icons, Decisions, Community previews). Numbers come from the repo; the page code lives in figma/pages/<id>.js.
// Print one with:  node scripts/figma/print-page.mjs <id>   and paste the result in use_figma.
import { readFileSync } from 'node:fs'
import { buildDocs } from './docs.mjs'
import { buildPayload } from './payload.mjs'

export const PAGES = ['cover', 'getting-started', 'foundations', 'icons', 'decisions', 'community']

const leaves = (o) => Object.entries(o).reduce((n, [k, v]) => n + (k.startsWith('$') ? 0 : v && typeof v === 'object' ? ('$value' in v ? 1 : leaves(v)) : 0), 0)
const countTokens = () => ['primitives', 'semantic', 'components'].reduce((n, f) => n + leaves(JSON.parse(readFileSync(new URL(`../../tokens/${f}.json`, import.meta.url), 'utf8'))), 0)

const FAMILY_NOTES = {
  Reading: 'Prosa, citas, versos, notas',
  Actions: 'Botones y enlaces',
  'Data display': 'Insignias, avatares, tablas',
  Forms: 'Campos, selección, fechas',
  Navigation: 'Pestañas, rutas, pasos',
  Overlays: 'Menús, diálogos, avisos',
  Feedback: 'Alertas, progreso, vacíos',
  Layout: 'Tarjeta, panel, divisor',
}

const NEW_DDRS = [
  { id: 'DDR-KF-013', slug: 'notas-al-final-del-capitulo-en-impresion', title: 'Notas al final del capítulo', status: 'Aceptada · 2026-10-26', body: 'Chromium no soporta notas al pie por página (float: footnote). En impresión las notas van al final de cada capítulo, sobre la rejilla y sin enlace de vuelta.', note: 'Paged.js solo si un texto real lo pide.' },
  { id: 'DDR-KF-014', slug: 'botones-unidos-y-split-en-un-solo-elemento', title: 'Botones unidos y SplitButton', status: 'Aceptada · 2026-10-26', body: 'SplitButton y ButtonGroup unido son un solo elemento con divisor interno y foco hacia dentro. Button gana la variante link, siempre subrayada.', note: 'Reemplaza el espacio de 2 px de DDR-KF-012.' },
  { id: 'DDR-KF-015', slug: 'etiquetas-pequenas-dentro-del-campo', title: 'Etiquetas pequeñas dentro del campo', status: 'Aceptada · 2026-10-26', body: 'TagInput usa etiquetas de 32 px dentro del campo de 44 px, en varias filas. RadioCard lleva un icono cuadrado con radius.tile.', note: 'Quitar mide 32 px: cumple WCAG 2.5.8, no nuestra regla de 44.' },
  { id: 'DDR-KF-016', slug: 'tooltip-con-flecha-y-valores-truncados', title: 'Tooltip con flecha y valores cortados', status: 'Aceptada · 2026-10-26', body: 'Tooltip con flecha en cuatro lados que se voltea con su lado. DateRangePicker se queda en una línea y muestra un tooltip solo si el texto se corta.', note: 'Un contenido vacío apaga el tooltip.' },
  { id: 'DDR-KF-017', slug: 'drawer-con-radio-y-esqueleto-visible', title: 'Drawer con radio y esqueleto visible', status: 'Aceptada · 2026-10-26', body: 'Drawer redondea las esquinas que miran a la página. El esqueleto usa color.bg.placeholder (≥ 1,4:1 en claro y oscuro). ConfirmDialog alinea icono y mensaje.', note: 'La auditoría de Figma mide las sombras recortadas.' },
  { id: 'DDR-KF-018', slug: 'patrones-tarjeta-completa-y-notificaciones-separadas', title: 'Patrones: tarjeta completa y notificaciones', status: 'Aceptada · 2026-10-26', body: 'ProgramCard en Figma es la tarjeta completa: portada, insignia, precio y acción. Cada notificación sin leer es una pieza propia con inset de 4 px.', note: 'La separación de notificaciones queda abierta a ajuste.' },
  { id: 'DDR-KF-019', slug: 'sitio-de-documentacion', title: 'Sitio de documentación', status: 'Aceptada · 2026-10-26', body: 'El sitio es una app de Vite y React dentro del repositorio, publicada en GitHub Pages. Usa los componentes de Kafka y corre cada ejemplo sobre su código.', note: 'Se publica al fusionar a main.' },
  { id: 'DDR-KF-020', slug: 'sets-tipograficos', title: 'Sets tipográficos y papel con más aire', status: 'Aceptada · 2026-12-27', body: 'Un segundo set libre (Fraunces, Inter y Geist Mono) se activa con un atributo, sin tocar los componentes. En papel, el cuerpo pasa a 17 pt de interlineado en los dos sets.', note: 'Literata sigue siendo el set de fábrica.' },
  { id: 'DDR-KF-021', slug: 'alto-contraste', title: 'Alto contraste propio', status: 'Aceptada · 2026-12-28', body: 'Dos modos más en los tokens semánticos, en claro y en oscuro. El texto sube a 7:1 y los bordes a 4,5:1, sin sombras. Sigue al dispositivo y el lector lo puede elegir.', note: 'También cuida los temas de contraste de Windows.' },
  { id: 'DDR-KF-022', slug: 'tabla-busqueda-y-estructura', title: 'Tabla, búsqueda y estructura', status: 'Aceptada · 2026-12-28', body: 'Llegan Table, SearchField, Fieldset, SkipLink y VisuallyHidden, las piezas que un sitio editorial acababa haciendo a mano. Kafka pasa de 70 a 75 componentes.', note: 'Sin cuadrícula de datos ni gráficos: Kafka es para leer.' },
  { id: 'DDR-KF-023', slug: 'sitio-un-solo-lugar', title: 'El sitio: un solo lugar', status: 'Aceptada · 2026-12-28', body: 'Una sola página de componentes con filtro y buscador, fichas por pestañas y una referencia visual de tokens con el contraste medido.', note: 'Cambia la portada de DDR-KF-019.' },
  { id: 'DDR-KF-024', slug: 'referencia-para-agentes', title: 'Referencia para agentes de código', status: 'Aceptada · 2026-12-28', body: 'llms.txt, llms-full.txt y una skill, generados desde la misma fuente que la documentación, para que un agente busque los nombres en vez de inventarlos.', note: 'Sin servidor MCP por ahora.' },
  { id: 'DDR-KF-025', slug: 'chip-pequeno', title: 'Chip pequeño', status: 'Aceptada · 2027-01-01', body: 'Chip gana un tamaño de 32 px para barras con muchos filtros. El de 44 px sigue siendo el de fábrica.', note: 'Cumple WCAG 2.5.8 (24 px), no nuestra regla de 44.' },
]

// Type specs per role and font set, and how many variables each collection has: both read from the payload that fills the file.
function figmaData() {
  const { collections } = buildPayload()
  const count = Object.fromEntries(collections.map((c) => [c.name, c.variables.length]))
  const ty = collections.find((c) => c.name === 'Typography'), typography = {}
  for (const v of ty.variables) {
    const [, group, role, leaf] = v.name.split('/')
    const at = (typography[`${group}/${role}`] ??= Object.fromEntries(ty.modes.map((m) => [m, {}])))
    for (const m of ty.modes) at[m][{ 'font-family': 'family', 'font-size': 'size', 'font-weight': 'weight', 'line-height': 'leading', 'letter-spacing': 'tracking' }[leaf]] = v.values[m].value
  }
  for (const sets of Object.values(typography)) for (const s of Object.values(sets)) s.tracking = Math.round((s.tracking / s.size) * 1000) / 10 || 0 // px → %
  return { typography, variables: { ...count, total: Object.values(count).reduce((a, b) => a + b, 0) } }
}

export function buildPageData() {
  const docs = buildDocs()
  const counts = new Map()
  for (const d of docs) counts.set(d.category, (counts.get(d.category) || 0) + 1)
  const order = ['Reading', 'Actions', 'Data display', 'Forms', 'Navigation', 'Overlays', 'Feedback', 'Layout']
  return {
    version: JSON.parse(readFileSync(new URL('../../packages/react/package.json', import.meta.url), 'utf8')).version,
    components: docs.length,
    tokens: countTokens(),
    families: order.filter((n) => counts.has(n)).map((name) => ({ name, count: counts.get(name), note: FAMILY_NOTES[name] })),
    ...figmaData(),
    newDdrs: NEW_DDRS,
    repo: 'https://github.com/lermajonathan/kafka-ds',
    phosphor: 'https://phosphoricons.com',
  }
}

export function pageCall(id) {
  if (!PAGES.includes(id)) throw new Error('unknown page id: ' + id)
  const code = readFileSync(new URL(`../../figma/pages/${id}.js`, import.meta.url), 'utf8')
  return `const DATA = ${JSON.stringify(buildPageData())}
const AF = Object.getPrototypeOf(async function () {}).constructor
return await new AF('figma', 'DATA', ${JSON.stringify(code)})(figma, DATA)`
}

// Pages that carry the editorial frame (everything with a documentation root except Cover): names come from the file, passed in by the caller.
export function frameCall(pages) {
  const { version, components, tokens } = buildPageData()
  return `const DATA = ${JSON.stringify({ pages, version, components, tokens })}\n` + readFileSync(new URL('../../figma/page-frame.js', import.meta.url), 'utf8')
}
