// Contract of the Phase B pages (Cover, Getting started, Foundations, Icons, Decisions): data from the repo, never typed by hand
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { buildPageData, pageCall, PAGES } from '../scripts/figma/pages.mjs'

const src = (id) => readFileSync(new URL(`../figma/pages/${id}.js`, import.meta.url), 'utf8')
const d = buildPageData()

// the numbers are the repo's numbers
const leaves = (o) => Object.entries(o).reduce((n, [k, v]) => n + (k.startsWith('$') ? 0 : v && typeof v === 'object' ? ('$value' in v ? 1 : leaves(v)) : 0), 0)
const tokens = ['primitives', 'semantic', 'components'].reduce((n, f) => n + leaves(JSON.parse(readFileSync(new URL(`../tokens/${f}.json`, import.meta.url), 'utf8'))), 0)
assert.equal(d.tokens, tokens, 'cover tokens = tokens in the repo')
assert.equal(d.version, JSON.parse(readFileSync(new URL('../packages/react/package.json', import.meta.url), 'utf8')).version, 'the folio shows the published version, not the root package')
assert.equal(d.components, 75)
assert.equal(d.families.reduce((n, f) => n + f.count, 0), d.components, 'families add up to the components')
assert.ok(d.families.every((f) => f.note), 'every family has a note')

// DDR 013…025 are added to the Decisions page, with their own text
assert.deepEqual(d.newDdrs.map((x) => x.id), ['DDR-KF-013', 'DDR-KF-014', 'DDR-KF-015', 'DDR-KF-016', 'DDR-KF-017', 'DDR-KF-018', 'DDR-KF-019', 'DDR-KF-020', 'DDR-KF-021', 'DDR-KF-022', 'DDR-KF-023', 'DDR-KF-024', 'DDR-KF-025'])
for (const x of d.newDdrs) {
  for (const k of ['title', 'status', 'body', 'note']) assert.ok(x[k], x.id + ' needs ' + k)
  assert.ok(existsSync(new URL(`../docs/decisions/${x.id}-${x.slug}.md`, import.meta.url)), x.id + ' exists in docs/decisions')
}

for (const id of PAGES) assert.ok(existsSync(new URL(`../figma/pages/${id}.js`, import.meta.url)), 'missing figma/pages/' + id + '.js')

// pages are built from variables and styles, not from loose colours
for (const id of PAGES) assert.doesNotMatch(src(id).replace(/const paint = [^\n]*\n/, ''), /color:\s*\{\s*r:/, id + ': a colour is not bound to a variable')

// Cover: direction A (Pliego)
{ const c = src('cover')
  assert.match(c, /Pliego/, 'cover is the chosen direction A, Pliego')
  assert.match(c, /TOKENS/, 'cover shows tokens, not variables')
  assert.doesNotMatch(c, /VARIABLES/, 'cover no longer shows the stale variables count')
  assert.match(c, /Bécquer/, 'cover carries a public-domain verse')
  assert.doesNotMatch(c, /Altares/i, 'never sample text from Altares de sal')
  assert.match(c, /Kafka · Cover/, 'the cover keeps its root frame name')
}
// Getting started: same direction, numbers from the data, links
{ const g = src('getting-started')
  assert.match(g, /DATA\.families/, 'families come from the data')
  assert.match(g, /Kafka · Getting started/)
  assert.match(g, /setRangeHyperlink/, 'Getting started links to the repo')
}
// Foundations: the numbers and the type specs come from the payload; the font sets sit side by side, one frame per mode, like Light and Dark
{ const f = src('foundations')
  assert.equal(Object.keys(d.typography).length, 23, 'the 23 text roles')
  assert.deepEqual(d.typography['reading/title'], { Literata: { family: 'Literata', size: 44, weight: 700, leading: 52.8, tracking: -1 }, Fraunces: { family: 'Fraunces', size: 44, weight: 500, leading: 48.4, tracking: -1 } })
  assert.deepEqual(d.typography['ui/overline'].Fraunces, { family: 'Geist Mono', size: 12, weight: 500, leading: 16.8, tracking: 14 })
  assert.equal(d.variables.total, d.variables.Primitives + d.variables.Semantic + d.variables.Components + d.variables.Typography)
  assert.match(f, /DATA\.typography/); assert.match(f, /DATA\.variables/)
  assert.match(f, /setExplicitVariableModeForCollection/, 'each frame pins its font set')
  for (const m of ['High contrast', 'High contrast dark']) assert.ok(f.includes(`'${m}'`), 'Foundations shows the mode ' + m)
  assert.match(f, /Section · Typography sets/); assert.match(f, /\.remove\(\)/, 'the section is rebuilt, never duplicated')
  assert.match(f, /createInstance/, 'the sets are shown on real components')
}
// Icons: link to the Phosphor library
{ const i = src('icons')
  assert.equal(d.phosphor, 'https://phosphoricons.com', 'the Phosphor library address')
  assert.match(i, /DATA\.phosphor/, 'Icons links to Phosphor')
  assert.match(i, /setRangeHyperlink/)
}
// Decisions: every card is lifted (elevation), including the new ones
{ const x = src('decisions')
  assert.match(x, /Shadow\/md/, 'decision cards use the card elevation style')
  assert.match(x, /DATA\.newDdrs/, 'the new DDRs come from the data')
  assert.match(x, /setEffectStyleIdAsync/)
}
// the editorial frame (running head, gold rule under the title, colophon) goes on every documentation page except the cover
{ const f = readFileSync(new URL('../figma/page-frame.js', import.meta.url), 'utf8')
  for (const n of ['Running head', 'Gold rule', 'Colophon']) assert.match(f, new RegExp(n), 'page-frame builds ' + n)
  assert.match(f, /Cover/, 'page-frame skips the cover')
  assert.match(f, /Getting started/, 'page-frame skips Getting started (it already has the frame by construction)')
  assert.match(f, /remove\(\)/, 'page-frame is idempotent: it removes what it added before')
  assert.doesNotMatch(f.replace(/const paint = [^\n]*\n/, ''), /color:\s*\{\s*r:/, 'page-frame binds every colour to a variable')
  const { frameCall } = await import('../scripts/figma/pages.mjs')
  const call = frameCall(['Button', 'Tabs'])
  assert.match(call, /"Button","Tabs"|\["Button","Tabs"\]/); assert.ok(call.length < 20000)
}
// no layout frame cuts the letters that go below the line, and wrapped rows are as far apart as the columns
for (const f of ['pages/cover', 'pages/getting-started', 'pages/foundations', 'page-frame']) assert.match(readFileSync(new URL(`../figma/${f}.js`, import.meta.url), 'utf8'), /const AL = [^\n]*clipsContent = false/, f + ': its frames must not clip')
assert.match(src('getting-started'), /counterAxisSpacing = f\.itemSpacing/)
// every call is self-contained
for (const id of PAGES) { const call = pageCall(id); assert.match(call, /return /); assert.ok(call.length < 45000, id + ' call too long: ' + call.length) }
console.log('figma-pages: ok')
