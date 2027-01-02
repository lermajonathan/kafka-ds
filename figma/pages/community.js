// Community previews · the images of the Figma Community listing, 1920 × 1080 each: the cover as thumbnail and eight views of the system.
// Every view is built with instances of the masters and bound to variables, so a rebuild brings it up to date.
const AF = Object.getPrototypeOf(async function () {}).constructor
const cols = await figma.variables.getLocalVariableCollectionsAsync()
const colName = new Map(cols.map((c) => [c.id, c.name]))
const V = new Map((await figma.variables.getLocalVariablesAsync()).map((v) => [colName.get(v.variableCollectionId) + '/' + v.name, v]))
const SEM = cols.find((c) => c.name === 'Semantic'), TYPE = cols.find((c) => c.name === 'Typography')
const modeOf = (col, name) => { const m = col.modes.find((x) => x.name === name); if (!m) throw new Error('missing mode ' + name); return m.modeId }
const S = 'Semantic/color/'
const paint = (n) => { const v = V.get(n); if (!v) throw new Error('missing variable ' + n); return figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v) }
const styles = await figma.getLocalTextStylesAsync()
for (const { fontName } of await figma.listAvailableFontsAsync()) if (/^(Literata|Fraunces|Inter|Geist Mono)$/.test(fontName.family)) await figma.loadFontAsync(fontName) // a mode can ask for any weight of the two sets
const styleOf = async (name) => { const s = styles.find((x) => x.name === name); if (!s) throw new Error('missing text style ' + name); await figma.loadFontAsync(s.fontName); return s }
for (const name of ['Preview Overline', 'Preview Title', 'Preview Lead', 'Preview Figure']) if (!styles.some((x) => x.name === 'Doc/' + name)) {
  const [family, style, size, leading, tracking] = { 'Preview Overline': ['Inter', 'Bold', 22, 140, 8], 'Preview Title': ['Literata', 'Bold', 76, 110, -1], 'Preview Lead': ['Literata', 'Regular', 30, 140, 0], 'Preview Figure': ['Literata', 'Bold', 88, 100, -1] }[name]
  await figma.loadFontAsync({ family, style })
  const s = figma.createTextStyle(); s.name = 'Doc/' + name; s.fontName = { family, style }; s.fontSize = size; s.lineHeight = { unit: 'PERCENT', value: leading }; s.letterSpacing = { unit: 'PERCENT', value: tracking }; styles.push(s)
}
const tx = async (chars, style, fill) => { const s = await styleOf(style); const t = figma.createText(); await t.setTextStyleIdAsync(s.id); t.characters = chars; t.fills = [paint(fill || S + 'fg/default')]; return t }
const H = { figma, V, tx, code: async () => { throw new Error('no code blocks here') } }
await new AF('H', figma.root.getSharedPluginData('kafka.ds', 'dsl'))(H)

const nf = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
let page = figma.root.children.find((p) => p.name === 'Community previews')
if (!page) { page = figma.createPage(); page.name = 'Community previews'; const archive = figma.root.children.findIndex((p) => p.name === '— Archive'); figma.root.insertChild(archive < 0 ? figma.root.children.length : archive, page) }
await figma.setCurrentPageAsync(page)
const coverPage = figma.root.children.find((p) => p.name === 'Cover'); await coverPage.loadAsync()
page.backgrounds = coverPage.backgrounds
const only = DATA.only ? new Set(DATA.only) : null
const place = (n, i) => { n.x = (i % 2) * 2040; n.y = Math.floor(i / 2) * 1200 }
const made = []

const box = (o) => ({ frame: true, dir: 'VERTICAL', gap: 24, p: 40, fill: S + 'bg/surface', stroke: S + 'border/default', sw: 1, radius: 'Semantic/radius/card', ...o })
const label = (t) => ({ text: t, style: 'UI/Overline', fill: S + 'fg/brand' })
const inst = (name, variant, o = {}) => ({ inst: name, variant, ...o })

/** The frame of a view: overline, title, gold rule and one line, then the stage. */
async function view(i, name, over, title, lead, stage) {
  const id = String(i).padStart(2, '0')
  if (only && !only.has(i)) return
  for (const n of page.children.filter((c) => c.name.startsWith(`Preview ${id} — `))) n.remove()
  const f = await H.mk({ name: `Preview ${id} — ${name}`, dir: 'VERTICAL', gap: 48, px: 112, py: 72, width: 1920, height: 1080, clip: true, fill: S + 'bg/page', children: [
    { frame: true, name: 'Header', dir: 'VERTICAL', gap: 16, children: [
      { text: over, style: 'Doc/Preview Overline', fill: S + 'fg/brand' },
      { text: title, style: 'Doc/Preview Title', fill: S + 'fg/default' },
      { text: lead, style: 'Doc/Preview Lead', fill: S + 'fg/soft' }] }] }, page)
  f.layoutSizingHorizontal = 'FIXED'; f.layoutSizingVertical = 'FIXED'; f.resize(1920, 1080)
  place(f, i)
  const st = await H.mk({ name: 'Stage', dir: 'HORIZONTAL', gap: 32, align: 'MIN', children: [] }, f)
  st.layoutSizingHorizontal = 'FILL'; st.layoutSizingVertical = 'FILL'
  await stage(st, f)
  made.push({ id: f.id, name: f.name, over: st.children.map((c) => [c.name, Math.round(c.width), Math.round(c.height)]), room: [Math.round(st.width), Math.round(st.height)] })
}
/** Builds at real size and scales the result, so the components read well in a small image. */
const scaled = async (host, def, k, col, mode) => {
  const n = await H.mk(def, host); if (col) n.setExplicitVariableModeForCollection(col, modeOf(col, mode))
  const type = col === TYPE ? n.findAll((t) => t.type === 'TEXT' && !t.id.startsWith('I')).map((t) => [t, styles.find((s) => s.id === t.textStyleId)]) : []
  n.rescale(k)
  // Scaling drops the text styles and leaves the values of the first mode, so the family and the weight are bound again and the rest is written.
  for (const [t, s] of type) {
    const v = async (key) => figma.variables.getVariableByIdAsync(s.boundVariables[key].id), px = async (key) => ({ unit: 'PIXELS', value: (await v(key)).valuesByMode[modeOf(TYPE, mode)] * k })
    t.setBoundVariable('fontFamily', await v('fontFamily')); t.setBoundVariable('fontWeight', await v('fontWeight'))
    t.lineHeight = await px('lineHeight'); t.letterSpacing = await px('letterSpacing')
  }
  return n
}
/** Stretches a row and its cards to the height that is left. */
const fillHeight = (row) => { row.layoutSizingVertical = 'FILL'; for (const c of row.children) { c.layoutSizingVertical = 'FILL'; c.primaryAxisAlignItems = 'SPACE_BETWEEN' } }

// 00 · Thumbnail: the cover, at 16:9
if (!only || only.has(0)) {
  for (const n of page.children.filter((c) => c.name.startsWith('Preview 00 — '))) n.remove()
  const c = coverPage.children.find((n) => n.name === 'Kafka · Cover').clone()
  page.appendChild(c); c.name = 'Preview 00 — Thumbnail'; c.rescale(1.2); c.layoutSizingHorizontal = 'FIXED'; c.layoutSizingVertical = 'FIXED'; c.resize(1920, 1080); place(c, 0)
  made.push({ id: c.id, name: c.name })
}

await view(1, 'Components', `KAFKA · ${DATA.components} COMPONENTES`, 'Hechos para leer', 'Lectura, acciones, formularios, datos y avisos: cada uno con sus variantes, sus estados y sus tokens.', async (st) => {
  const col = (name, children) => ({ name, dir: 'VERTICAL', gap: 20, children })
  await scaled(st, col('Lectura', [
    box({ name: 'Lectura', width: 447, p: 28, gap: 20, children: [label('LECTURA'), inst('PullQuote', 'Attribution=Yes', { fillW: true }), inst('Footnote', 'Kind=Notes', { fillW: true }), inst('Author', 'Bio=No')] }),
    box({ name: 'Navegación', width: 447, p: 28, gap: 20, children: [label('NAVEGACIÓN'), inst('Breadcrumbs', 'Depth=3'), inst('Pagination', 'Page=First')] })]), 1.08)
  await scaled(st, col('Formularios', [
    box({ name: 'Acciones', width: 447, p: 28, gap: 20, children: [label('ACCIONES'), { frame: true, name: 'Row', dir: 'HORIZONTAL', gap: 12, align: 'CENTER', children: [inst('Button', 'Variant=Primary, State=Default'), inst('SplitButton', 'Variant=Soft')] }, { frame: true, name: 'Row', dir: 'HORIZONTAL', gap: 12, align: 'CENTER', children: [inst('Chip', 'Size=Md, State=Selected'), inst('Chip', 'Size=Md, State=Default'), inst('Badge', 'Tone=Success')] }] }),
    box({ name: 'Formularios', width: 447, p: 28, gap: 20, children: [label('FORMULARIOS'), inst('SearchField', 'State=Results', { fillW: true }), inst('RadioCardGroup', 'State=Selected', { fillW: true }), inst('Switch', 'State=On')] })]), 1.08)
  await scaled(st, col('Datos', [
    box({ name: 'Datos', width: 616, p: 28, gap: 20, children: [label('DATOS'), inst('Table', 'Caption=Visible', { fillW: true })] }),
    box({ name: 'Avisos', width: 616, p: 28, gap: 20, children: [label('AVISOS'), inst('Alert', 'Tone=Success', { fillW: true }), inst('Progress', 'Tone=Brand', { fillW: true })] })]), 1.08)
})

await view(2, 'Tokens', `KAFKA · ${nf(DATA.tokens)} TOKENS`, 'Tres niveles, una sola dirección', 'Los primitivos alimentan a los semánticos, y los semánticos a los componentes. Todo sale del repositorio.', async (st) => {
  st.layoutMode = 'VERTICAL'; st.itemSpacing = 32
  const tier = (name, n, note, samples) => box({ name, width: 450, gap: 16, children: [
    { frame: true, name: 'What', dir: 'VERTICAL', gap: 16, fillWidth: true, children: [
      { rect: true, name: 'Rule', w: 56, h: 4, fill: S + 'bg/brand' },
      { text: name, style: 'Reading/Heading MD' }, { text: n, style: 'UI/Overline', fill: S + 'fg/brand' },
      { text: note, style: 'UI/Input', fill: S + 'fg/soft', fillWidth: true }] },
    { frame: true, name: 'Samples', dir: 'VERTICAL', gap: 12, children: samples.map((s) => ({ text: s, style: 'UI/Input', fill: S + 'fg/muted' })) }] })
  const tiers = await scaled(st, { name: 'Tiers', dir: 'HORIZONTAL', gap: 24, children: [
    tier('Primitives', `${DATA.variables.Primitives} VARIABLES`, 'Los valores crudos: papel, tinta y oro, tamaños y espacio.', ['color/paper/50', 'space/16', 'radius/12']),
    tier('Semantic', `${DATA.variables.Semantic} VARIABLES · CUATRO MODOS`, 'Lo que significan: fondo, texto, borde, estado.', ['color/bg/page', 'color/fg/soft', 'color/border/focus']),
    tier('Components', `${DATA.variables.Components} VARIABLES`, 'Lo que lee cada componente, siempre a través de un semántico.', ['button/primary/bg', 'prose/quote/rule', 'table/top-border'])] }, 1.216)
  const ramp = (name, steps) => ({ frame: true, name, dir: 'HORIZONTAL', gap: 0, children: steps.map((s) => ({ rect: true, name: `${name}/${s}`, w: 1696 / 23, h: 150, fill: `Primitives/color/${name}/${s}` })) })
  const strip = await H.mk({ name: 'Papel, tinta y oro', dir: 'HORIZONTAL', gap: 0, clip: true, radius: 'Semantic/radius/card', stroke: S + 'border/default', sw: 1, children: [ramp('paper', [0, 50, 100, 200]), ramp('gold', [50, 100, 300, 400, 500, 600, 700, 800]), ramp('ink', [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950])] }, st)
  strip.clipsContent = true
  fillHeight(tiers)
})

await view(3, 'Four modes', 'KAFKA · CUATRO MODOS', 'Claro, oscuro y alto contraste', 'Cambia el modo de Semantic y cada componente lo sigue. En alto contraste, todo el texto llega a 7:1.', async (st) => {
  st.itemSpacing = 24
  for (const [mode, name] of [['Light', 'CLARO'], ['Dark', 'OSCURO'], ['High contrast', 'ALTO CONTRASTE, CLARO'], ['High contrast dark', 'ALTO CONTRASTE, OSCURO']]) {
    await scaled(st, { name: mode, dir: 'VERTICAL', gap: 24, p: 24, width: 369, fill: S + 'bg/page', stroke: S + 'border/strong', sw: 1, radius: 'Semantic/radius/card', children: [
      label(name), { text: 'Un lugar para leer', style: 'Reading/Heading MD', fillWidth: true },
      { text: 'La medida justa, el contraste medido y la letra a tu gusto.', style: 'Reading/Body', fill: S + 'fg/soft', fillWidth: true },
      inst('Field', 'State=Hint', { fillW: true }), inst('RadioCardGroup', 'State=Selected', { fillW: true }), inst('Switch', 'State=On', { fillW: true }),
      { frame: true, name: 'Actions', dir: 'HORIZONTAL', gap: 12, align: 'CENTER', children: [inst('Button', 'Variant=Primary, State=Default'), inst('Chip', 'Size=Md, State=Selected')] }] }, 1.1, SEM, mode)
  }
})

await view(4, 'Font sets', 'KAFKA · DOS SETS TIPOGRÁFICOS', 'La misma página, otra voz', 'Literata de fábrica, o Fraunces con Inter. Son dos modos de Typography: los componentes no cambian.', async (st) => {
  for (const [mode, note] of [['Literata', 'LITERATA · LA DE FÁBRICA'], ['Fraunces', 'FRAUNCES + INTER · OPCIONAL']]) {
    await scaled(st, box({ name: mode, frame: undefined, width: 664, p: 48, gap: 20, children: [
      label(note), { text: 'La casa de los espejos', style: 'Reading/Title', fillWidth: true },
      { text: 'Un buen comienzo no explica: coloca al lector en una habitación.', style: 'Reading/Lead', fill: S + 'fg/soft', fillWidth: true },
      { text: 'En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo que vivía un hidalgo de los de lanza en astillero.', style: 'Reading/Body', fillWidth: true },
      inst('PullQuote', 'Attribution=Yes', { fillW: true })] }), 1.25, TYPE, mode)
  }
})

await view(5, 'Reading', 'KAFKA · LECTURA', 'La lectura va primero', 'Prosa, versos, citas, notas y capitulares, con la medida de línea y el interlineado ya resueltos.', async (st) => {
  await scaled(st, box({ name: 'Prosa', frame: undefined, width: 760, p: 40, children: [inst('Prose')] }), 1.22)
  await scaled(st, { name: 'Verso y capitular', dir: 'VERTICAL', gap: 24, children: [
    box({ name: 'Verso', width: 604, children: [label('VERSO'), inst('Verse')] }),
    box({ name: 'Capitular', width: 604, children: [label('CAPITULAR'), inst('DropCap', undefined, { fillW: true })] })] }, 1.22)
})

/** A copy of a composition from its own page, scaled to a width. */
const copy = async (st, pageName, node, k) => {
  const p = figma.root.children.find((x) => x.name === pageName); await p.loadAsync()
  const src = p.findOne((n) => n.name === node); if (!src) throw new Error(`missing ${node} in ${pageName}`)
  const c = src.clone(); st.appendChild(c); if (c.width !== src.width) c.resize(src.width, src.height); c.rescale(k(src.width)); return c
}
await view(6, 'Patterns', 'KAFKA · CUATRO PATRONES', 'Pantallas completas, no solo piezas', 'Un artículo, una inscripción, un catálogo y los ajustes de una cuenta, hechos solo con componentes de Kafka.', async (st) => {
  await copy(st, 'Pattern · Reading', 'Article page', (w) => 832 / w)
  await copy(st, 'Pattern · Catalog', 'Catalog page', (w) => 832 / w)
})

await view(7, 'Component page', 'KAFKA · DOCUMENTACIÓN', 'Cada componente, explicado entero', 'Cuándo usarlo, ejemplos en claro y oscuro, propiedades, accesibilidad, tokens y su código en React.', async (st) => {
  // Only the sections above the masters: copying a master would make a second component.
  const sheet = await H.mk({ name: 'Component page', dir: 'VERTICAL', gap: 48, px: 80, py: 56, clip: true, fill: S + 'bg/page', stroke: S + 'border/default', sw: 1, radius: 'Semantic/radius/card', children: [] }, st)
  sheet.layoutSizingHorizontal = 'FILL'
  for (const part of ['Running head', 'Header', '§01 Overview', '§02 Examples']) (await copy(sheet, 'RadioCardGroup', part, () => 1.37)).layoutSizingHorizontal = 'FILL'
})

await view(8, 'Accessibility', 'KAFKA · ACCESIBILIDAD', 'Medida, no prometida', 'Cada par de colores se prueba en los cuatro modos, en cada cambio: si uno falla, no se publica.', async (st) => {
  st.layoutMode = 'VERTICAL'; st.itemSpacing = 32
  const fig = (n, t, d) => box({ name: t, width: 450, gap: 12, children: [{ text: n, style: 'Doc/Preview Figure', fill: S + 'fg/brand' }, { frame: true, name: 'What', dir: 'VERTICAL', gap: 12, fillWidth: true, children: [{ text: t, style: 'Reading/Heading SM' }, { text: d, style: 'UI/Input', fill: S + 'fg/soft', fillWidth: true }] }] })
  const figures = await scaled(st, { name: 'Figures', dir: 'HORIZONTAL', gap: 24, children: [
    fig('7:1', 'Contraste de lectura', 'WCAG AAA en el cuerpo del texto. La interfaz pide 4,5:1 y los bordes que informan, 3:1.'),
    fig('44 px', 'Objetivo táctil', 'La altura mínima de botones, campos y opciones.'),
    fig('AA', 'WCAG 2.2', 'Teclado, axe-core y árbol de accesibilidad se prueban en cada componente.')] }, 1.216)
  await scaled(st, box({ name: 'Estado visible', frame: undefined, width: 1394, dir: 'HORIZONTAL', gap: 40, align: 'CENTER', children: [
    { text: 'El estado nunca depende solo del color', style: 'Reading/Heading SM', width: 230 }, inst('SearchField', 'State=Focus'), inst('Checkbox', 'State=Checked'), inst('Badge', 'Tone=Danger'), inst('Badge', 'Tone=Success')] }), 1.216)
  fillHeight(figures)
})
return made
