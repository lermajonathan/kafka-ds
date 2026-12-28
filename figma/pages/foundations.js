// Foundations: refreshes the numbers and the type specs, and rebuilds "Section · Typography sets", which shows the font sets
// side by side with one frame per mode of the Typography collection, the way "Section · Color semantic" shows the modes of Semantic
// (light and dark in the first row; the second row, their high contrast versions, is a copy of the first with other modes).
const cols = await figma.variables.getLocalVariableCollectionsAsync()
const colOf = (name) => { const c = cols.find((x) => x.name === name); if (!c) throw new Error('missing collection ' + name); return c }
const sem = colOf('Semantic'), prim = colOf('Primitives'), typo = colOf('Typography')
const vars = await figma.variables.getLocalVariablesAsync()
const V = (col, n) => { const v = vars.find((x) => x.variableCollectionId === col.id && x.name === n); if (!v) throw new Error('missing variable ' + n); return v }
const paint = (n) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', V(sem, n))
const styles = await figma.getLocalTextStylesAsync()
const S = (name) => { const s = styles.find((x) => x.name === name); if (!s) throw new Error('missing text style ' + name); return s }
for (const [family, list] of Object.entries({ Literata: ['Regular', 'Italic', 'Bold'], Fraunces: ['Regular', 'Italic', 'SemiBold', 'Bold'], Inter: ['Regular', 'Medium', 'Semi Bold', 'Bold'], 'Geist Mono': ['Regular', 'Medium', 'Bold'] })) for (const style of list) await figma.loadFontAsync({ family, style })

const page = figma.root.children.find((p) => p.name === 'Foundations')
await figma.setCurrentPageAsync(page)
const root = page.children.find((c) => c.name === 'Kafka · Foundations')
const section = (name) => root.children.find((c) => c.name === name)
const write = (node, text) => { if (node.characters !== text) node.characters = text }
const T = (txt, st, fill) => { const t = figma.createText(); t.textStyleId = S(st).id; t.characters = txt; t.name = txt.slice(0, 40); t.fills = [paint(fill)]; return t }
const AL = (dir, name, gap) => { const f = figma.createAutoLayout(dir); f.clipsContent = false; f.name = name; f.fills = []; f.itemSpacing = gap; return f }
const put = (parent, node, fill = true) => { parent.appendChild(node); if (fill) { if (node.type === 'TEXT') node.textAutoResize = 'HEIGHT'; node.layoutSizingHorizontal = 'FILL' } return node }
const es = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')

// 1 · Numbers in the header
const numbers = section('Header').findOne((n) => n.name === 'Numbers')
const textStat = numbers.children.find((c) => c.name === 'Stat · estilos de texto')
if (!numbers.children.some((c) => c.name.startsWith('Stat · de tipografía'))) { const c = textStat.clone(); numbers.insertChild(numbers.children.indexOf(textStat), c); c.name = 'Stat · de tipografía · dos sets' }
for (const [label, value] of [['variables', DATA.variables.total], ['primitivos', DATA.variables.Primitives], ['semánticos · cuatro modos', DATA.variables.Semantic], ['de componentes', DATA.variables.Components], ['de tipografía · dos sets', DATA.variables.Typography], ['estilos de texto', Object.keys(DATA.typography).length]]) {
  const stat = numbers.children.find((c) => c.name === 'Stat · ' + label || (label.startsWith('semánticos') && c.name.startsWith('Stat · semánticos'))); stat.name = 'Stat · ' + label; write(stat.children[0], es(value)); write(stat.children[1], label)
}

// 1b · Semantic colours in the four modes
const color = section('Section · Color semantic')
write(color.children[0].children[0], 'Color · roles semánticos, en sus cuatro modos')
write(color.children[0].children[1], 'Capa 2: lo que usa el producto. Cada marco fija su modo con la colección Semantic, así que el mismo rol cambia de valor sin cambiar de nombre. Todos los pares de texto cumplen WCAG 2.2 AA; en alto contraste el texto sube a 7:1 y los bordes a 4.5:1 (más de 350 pares por modo, comprobados en CI). En código, el alto contraste también quita las sombras; en Figma las sombras son estilos y no cambian con el modo.')
color.children.find((c) => c.name === 'Modes · High contrast')?.remove()
const hc = color.children.find((c) => c.name === 'Modes').clone(); hc.name = 'Modes · High contrast'
color.appendChild(hc); hc.layoutSizingHorizontal = 'FILL'
for (const [i, name] of ['High contrast', 'High contrast dark'].entries()) {
  const f = hc.children[i]; f.name = 'Modo · ' + name; write(f.children[0], name.toUpperCase())
  f.setExplicitVariableModeForCollection(sem, sem.modes.find((m) => m.name === name).modeId)
}

// 2 · Specs of every role: the base set on two lines, and a third one when the Fraunces set changes something
const spec = (s) => `${s.family} ${s.weight} · ${s.size} / ${s.leading} px`
const type = section('Section · Typography')
write(type.children[0].children[1], 'Literata para lectura y títulos (peso 700 y tamaño óptico grande); sans de sistema para la interfaz (Inter la sustituye en Figma). Medida de lectura de 45 / 66 / 75 caracteres. Los estilos se enlazan a la colección Typography, que guarda cada rol en píxeles. Las medidas de impresión están en puntos: en Figma 1 pt = 1 px.')
const rows = type.findAll((n) => n.type === 'FRAME' && n.name.startsWith('Estilo · '))
for (const row of rows) {
  const name = row.name.slice(9), role = DATA.typography[name.toLowerCase().replace(/ /g, '-')]
  const card = row.children.find((c) => c.name === 'Ficha'), a = role.Literata, b = role.Fraunces
  write(card.children[0], `${a.family} ${S(name).fontName.style}`)
  write(card.children[1], `${a.size} / ${a.leading} px · tracking ${a.tracking} %`)
  for (const old of card.children.slice(2)) old.remove()
  if (JSON.stringify(a) !== JSON.stringify(b)) put(card, T(`Set Fraunces: ${spec(b)}`, 'UI/Caption', 'color/fg/muted'))
}

// 3 · Facts of the layout table
const fact = (rowName, value) => { const r = section('Section · Layout').findOne((n) => n.name.startsWith('Fila · ' + rowName)); write(r.children[1], value) }
fact('measure/', '45 · 66 · 75 ch · Fraunces 42 · 61 · 69'); fact('opacity/45', '45 %')

// 4 · The two sets, side by side
section('Section · Typography sets')?.remove()
const sets = AL('VERTICAL', 'Section · Typography sets', 32)
root.insertChild(root.children.indexOf(type) + 1, sets); sets.layoutSizingHorizontal = 'FILL'
const head = AL('VERTICAL', 'Header', 8); put(sets, head)
head.appendChild(T('Sets tipográficos · Literata y Fraunces', 'Reading/Heading LG', 'color/fg/default'))
const lead = T('Dos sets libres con los mismos roles. Cada marco fija su modo con la colección Typography, así que los estilos y los componentes cambian de fuente sin cambiar de nombre. En código, el segundo se activa con data-kafka-font-set="fraunces". Figma no permite fijar el tamaño óptico: los títulos grandes de Fraunces tienen más contraste en código que aquí.', 'UI/Input', 'color/fg/soft')
head.appendChild(lead); lead.textAutoResize = 'HEIGHT'; lead.resize(760, lead.height)
const modes = AL('HORIZONTAL', 'Modes', 32); put(sets, modes)

const master = async (pageName, set, variant) => {
  const p = figma.root.children.find((x) => x.name === pageName); await p.loadAsync()
  const s = p.findOne((n) => (n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET')) && n.name === set)
  if (!s) throw new Error('missing master ' + set)
  return s.type === 'COMPONENT' ? s : s.children.find((c) => c.name === variant)
}
const quote = await master('PullQuote', 'PullQuote', 'Attribution=Yes'), button = await master('Button', 'Button', 'Variant=Primary, State=Default'), toc = await master('TableOfContents', 'TableOfContents')

const made = []
for (const m of typo.modes) {
  const f = AL('VERTICAL', 'Modo · ' + m.name, 28); put(modes, f); f.layoutSizingVertical = 'FILL'; made.push(f.id)
  f.paddingTop = f.paddingRight = f.paddingBottom = f.paddingLeft = 32
  f.fills = [paint('color/bg/page')]; f.strokes = [paint('color/border/default')]; f.strokeWeight = 1
  for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) f.setBoundVariable(r, V(sem, 'radius/card'))
  f.setExplicitVariableModeForCollection(typo, m.modeId)
  f.appendChild(T(m.name.toUpperCase(), 'UI/Overline', 'color/fg/brand'))
  const group = (label) => { const g = AL('VERTICAL', 'Grupo · ' + label, 20); put(f, g); g.appendChild(T(label, 'UI/Label', 'color/fg/default')); return g }
  const sample = (g, st, text) => {
    const s = AL('VERTICAL', 'Muestra · ' + st, 6); put(g, s)
    put(s, T(text, st, 'color/fg/default')); put(s, T(`${st} · ${spec(DATA.typography[st.toLowerCase().replace(/ /g, '-')][m.name])}`, 'UI/Caption', 'color/fg/muted'))
  }
  const PROSE = 'En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo que vivía un hidalgo de los de lanza en astillero, adarga antigua, rocín flaco y galgo corredor.'
  const titles = group('Títulos'); sample(titles, 'Reading/Title', 'Escribir es una forma de leer'); sample(titles, 'Reading/Heading MD', 'Taller de poesía')
  sample(group('Lectura'), 'Reading/Body', PROSE)
  const parts = group('Componentes')
  put(parts, quote.createInstance()); parts.appendChild(toc.createInstance()); parts.appendChild(button.createInstance())
  const print = group('Impresión (pt)'); sample(print, 'Print/Title', 'El hidalgo que leía de noche'); sample(print, 'Print/Body', PROSE)
}
return { section: sets.id, frames: made, rows: rows.length, h: Math.round(root.height) }
