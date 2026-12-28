// QA audit of the Kafka Figma file. Read-only.
//   node scripts/figma/audit.mjs        prints the use_figma body that measures the file
//   judge(result)                       turns the measured numbers into { ok, failures }
import { pathToFileURL } from 'node:url'

const GLYPHS = '✓✎▦✔✕' // '×' alone also counts, but not inside "44 × 44"

export function auditCall() {
  return `const GLYPHS = ${JSON.stringify(GLYPHS)}
const SKIP = /^(Archive|Legacy)/
const names = figma.root.children.map((p) => p.name)
const out = { pages: names.length, dupPages: names.filter((n, i) => names.indexOf(n) !== i), empty: 0, unboundFills: 0, glyphs: 0, collapsed: 0, unstyled: 0, docPages: 0, patternPages: 0, pagesWithoutMaster: [], pagesWithoutSections: [], wrongCanvas: [], darkParity: [], clippedSets: [], halfNamed: [], orphans: [], shadowClipped: [], unframed: [], cutText: [], tightRows: [] }
const CANVAS = '#635841'
const hex = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')
const SECTIONS = ['§01', '§02', '§04', '§05', '§06', '§07']
for (const p of figma.root.children) {
  await p.loadAsync()
  const bg = p.backgrounds[0]
  if (!bg || bg.type !== 'SOLID' || hex(bg.color) !== CANVAS) out.wrongCanvas.push(p.name)
  out.empty += p.findAll((n) => n.type === 'FRAME' && n.name === 'Frame' && n.children.length === 0 && Math.round(n.width) === 100 && Math.round(n.height) === 100).length
  if (SKIP.test(p.name)) continue
  // Figma leaves a set out of the library when its variants do not all name the same properties
  for (const set of p.findAllWithCriteria({ types: ['COMPONENT_SET'] })) if (new Set(set.children.map((c) => c.name.split(', ').map((x) => x.split('=')[0]).join())).size > 1) out.halfNamed.push(p.name + ': ' + set.name)
  // an instance keeps drawing after its component is deleted, but it no longer changes with the one that replaced it
  for (const i of p.findAllWithCriteria({ types: ['INSTANCE'] })) {
    let m = await i.getMainComponentAsync()
    const remote = m?.remote
    while (m && m.type !== 'PAGE') m = m.parent
    if (!m && !remote) out.orphans.push(p.name + ': ' + i.name)
  }
  for (const root of p.children.filter((c) => c.type === 'FRAME' && /^(Kafka|Pattern) · /.test(c.name))) {
    const pattern = root.name.startsWith('Pattern')
    if (p.name !== 'Cover') { // every page but the cover carries the editorial frame: running head, gold rule under the title, colophon
      const lacking = ['Running head', 'Gold rule', 'Colophon'].filter((n) => !root.findOne((x) => x.name === n))
      if (lacking.length) out.unframed.push(p.name + ' (' + lacking.join(', ') + ')')
    }
    const component = !pattern && root.children.some((c) => c.name.startsWith('§01'))
    if (pattern) out.patternPages++
    if (component) {
      out.docPages++
      if (!p.findAll((n) => n.type === 'COMPONENT' || n.type === 'COMPONENT_SET').length) out.pagesWithoutMaster.push(p.name)
      if (SECTIONS.some((s) => !root.children.some((c) => c.name.startsWith(s)))) out.pagesWithoutSections.push(p.name)
      const stage = (mode) => root.findAll((n) => n.type === 'FRAME' && n.name === 'Stage · ' + mode)[0]
      const host = (st) => st && st.findAll((n) => n.type === 'FRAME' && n.name === 'Specimens')[0]
      const light = host(stage('Light')), dark = host(stage('Dark'))
      if (light && dark) {
        const l = light.children.reduce((sum, c) => sum + (c.type === 'COMPONENT_SET' ? c.children.length : 1), 0)
        if (l !== dark.children.length) out.darkParity.push(p.name + ' (light ' + l + ' / dark ' + dark.children.length + ')')
      }
      for (const set of p.findAll((n) => n.type === 'COMPONENT_SET')) if (set.clipsContent) { out.clippedSets.push(p.name); break }
    }
    // a shadow that reaches past a frame that clips is cut: measure every shadowed node against each clipping ancestor
    for (const n of root.findAll((x) => 'effects' in x && x.effects.some((e) => e.type === 'DROP_SHADOW' && e.visible !== false))) {
      const rb = n.absoluteRenderBounds
      for (let a = rb && n.parent; a && a.type !== 'PAGE'; a = a.parent) {
        const b = 'clipsContent' in a && a.clipsContent && a.absoluteBoundingBox
        if (b && (rb.x < b.x - 0.5 || rb.y < b.y - 0.5 || rb.x + rb.width > b.x + b.width + 0.5 || rb.y + rb.height > b.y + b.height + 0.5)) { out.shadowClipped.push(p.name + ': ' + a.name + ' for ' + n.name); break }
      }
    }
    const texts = root.findAll((n) => n.type === 'TEXT')
    // render bounds stop at the frame that clips: letters that end exactly on its edge are cut (the g of a tight line)
    for (const t of texts) {
      const r = t.visible && t.absoluteRenderBounds
      for (let a = r && t.parent; a && a.type !== 'PAGE'; a = a.parent) {
        const b = 'clipsContent' in a && a.clipsContent && a.absoluteBoundingBox
        if (b && r.y + r.height >= b.y + b.height - 0.3) { out.cutText.push(p.name + ': ' + t.characters.slice(0, 30)); break }
      }
    }
    for (const f of root.findAll((n) => n.layoutWrap === 'WRAP' && !n.counterAxisSpacing && n.children.length > 1)) {
      const first = f.children[0]
      if (f.children.some((c) => c.y >= first.y + first.height - 0.5)) out.tightRows.push(p.name + ': ' + f.name)
    }
    out.collapsed += texts.filter((t) => t.height < 8 || t.width < 6).length
    out.glyphs += texts.filter((t) => [...t.characters].some((ch) => GLYPHS.includes(ch)) || t.characters.trim() === '×').length
    out.unstyled += texts.filter((t) => !t.textStyleId && t.fontName !== figma.mixed && t.fontName.family !== 'Roboto Mono').length
    out.unboundFills += root.findAll((n) => 'fills' in n && n.fills !== figma.mixed && n.fills.length && n.fills[0].type === 'SOLID' && n.visible && !n.fills[0].boundVariables?.color).length
  }
}
const prim = (await figma.variables.getLocalVariablesAsync()).find((v) => v.name === 'opacity/45')
if (prim) { const col = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.id === prim.variableCollectionId); out.disabledOpacity = prim.valuesByMode[col.defaultModeId] }
return out`
}

export function judge(r) {
  const failures = []
  if (r.empty) failures.push(`${r.empty} empty 100×100 frame(s)`)
  if (r.dupPages?.length) failures.push('duplicate pages: ' + r.dupPages.join(', '))
  if (r.glyphs) failures.push(`${r.glyphs} text glyph(s) where an icon belongs`)
  if (r.unboundFills) failures.push(`${r.unboundFills} unbound fill(s) (colour not tied to a variable)`)
  if (r.collapsed) failures.push(`${r.collapsed} collapsed text(s)`)
  if (r.unstyled) failures.push(`${r.unstyled} text(s) without a text style`)
  if (r.pagesWithoutMaster?.length) failures.push('no master on: ' + r.pagesWithoutMaster.join(', '))
  if (r.pagesWithoutSections?.length) failures.push('no sections on: ' + r.pagesWithoutSections.join(', '))
  if (r.wrongCanvas?.length) failures.push(`${r.wrongCanvas.length} page(s) without the canvas colour #635841: ` + r.wrongCanvas.join(', '))
  if (r.darkParity?.length) failures.push('light and dark show different specimens: ' + r.darkParity.join(', '))
  if (r.clippedSets?.length) failures.push('component sets that clip their shadows: ' + r.clippedSets.join(', '))
  if (r.halfNamed?.length) failures.push('variants that lack a property (Figma will not publish the set): ' + r.halfNamed.join(', '))
  if (r.orphans?.length) failures.push('instances of a component that is no longer in the file (rebuild the page): ' + r.orphans.join(', '))
  if (r.shadowClipped?.length) failures.push('shadows cut by a clipping frame: ' + r.shadowClipped.join(', '))
  if (r.unframed?.length) failures.push('pages without the editorial frame: ' + r.unframed.join(', '))
  if (r.cutText?.length) failures.push('letters cut by a frame: ' + r.cutText.join(', '))
  if (r.tightRows?.length) failures.push('wrapped rows with no gap between them: ' + r.tightRows.join(', '))
  if (r.disabledOpacity !== undefined && r.disabledOpacity !== 45) failures.push(`opacity/45 is ${r.disabledOpacity}; Figma binds opacity as a percentage`)
  return { ok: failures.length === 0, failures }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(auditCall())
