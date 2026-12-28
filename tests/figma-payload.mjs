// Contract of the Figma payload (figma/variables.json), generated from tokens/*.json by scripts/build-figma.mjs.
// A professional Figma library needs: every variable scoped (never ALL_SCOPES), WEB code syntax = the real CSS variable,
// aliases that resolve, Light/Dark values for every token that has a dark value, and nothing that is not a variable.
import fs from 'node:fs'
import { buildPayload } from '../scripts/figma/payload.mjs'
import { buildIcons, WEIGHTS } from '../scripts/figma/icons.mjs'

const errors = []
const fail = (m) => errors.push(m)
const p = buildPayload()
const names = new Map()
for (const c of p.collections) for (const v of c.variables) names.set(`${c.key}/${v.name}`, { c, v })

const cols = Object.fromEntries(p.collections.map((c) => [c.name, c]))
if (!cols.Primitives || !cols.Semantic || !cols.Components) fail('collections must include Primitives, Semantic, Components')
if (cols.Semantic && cols.Semantic.modes.join() !== 'Light,Dark,High contrast,High contrast dark') fail('Semantic modes must be Light, Dark, High contrast, High contrast dark')
if (cols.Primitives && cols.Primitives.modes.join() !== 'Value') fail('Primitives has one mode: Value')

for (const [key, { c, v }] of names) {
  if (/^color\/border\//.test(v.name) && v.scopes.join() !== 'STROKE_COLOR') fail(`${key}: a border colour is a stroke`)
  if (!v.scopes || v.scopes.includes('ALL_SCOPES')) fail(`${key}: scopes must be explicit`)
  if (c.name === 'Primitives' && v.scopes.length) fail(`${key}: primitives are hidden (scopes [])`)
  if (!/^var\(--kafka-[a-z0-9-]+\)$/.test(v.syntax)) fail(`${key}: bad WEB code syntax ${v.syntax}`)
  if (!['COLOR', 'FLOAT', 'STRING'].includes(v.type)) fail(`${key}: bad type ${v.type}`)
  for (const mode of c.modes) {
    const val = v.values[mode]
    if (val === undefined) { fail(`${key}: no value for mode ${mode}`); continue }
    if (val.alias) {
      const t = names.get(val.alias)
      if (!t) fail(`${key}: alias ${val.alias} does not exist`)
      else if (t.v.type !== v.type) fail(`${key}: alias ${val.alias} has type ${t.v.type}, expected ${v.type}`)
    } else if (v.type === 'COLOR' && !/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(val.value)) fail(`${key}: bad colour ${val.value}`)
    else if (v.type === 'FLOAT' && typeof val.value !== 'number') fail(`${key}: FLOAT needs a number`)
  }
}

// Dark values of the source must survive
const sem = fs.readFileSync(new URL('../tokens/semantic.json', import.meta.url), 'utf8')
const darkCount = (sem.match(/"dark": "/g) || []).length
const darkInPayload = cols.Semantic ? cols.Semantic.variables.filter((v) => JSON.stringify(v.values.Light) !== JSON.stringify(v.values.Dark)).length : 0
if (darkInPayload < darkCount - 6) fail(`dark values lost: source ${darkCount}, payload differs in ${darkInPayload}`)

const highIn = (n, mode) => cols.Semantic.variables.find((v) => v.name === n)?.values[mode]?.alias
if (highIn('color/fg/muted', 'High contrast') !== 'Primitives/color/ink/800' || highIn('color/fg/muted', 'High contrast dark') !== 'Primitives/color/ink/100') fail('high contrast values lost: color/fg/muted')
if (highIn('color/status/danger/bg', 'High contrast dark') !== highIn('color/status/danger/bg', 'Dark')) fail('a token with no high-contrast value must keep its dark one in High contrast dark')

// Figma reads a variable bound to a layer's opacity as a percentage (0.45 would render at 0.45 %)
const op45 = cols.Primitives && cols.Primitives.variables.find((v) => v.name === 'opacity/45')
if (!op45 || op45.values.Value.value !== 45) fail(`opacity/45 must be 45 (percent) in Figma, got ${op45 && JSON.stringify(op45.values.Value)}`)
// tracking: caption/folio 1 %, overline/running head 2 %. Text styles use these as percent, never bound (a bound variable would be read as pixels).
for (const [n, pct] of [['wide', 1], ['wider', 2]]) {
  const ls = cols.Primitives.variables.find((v) => v.name === 'letterSpacing/' + n)
  if (!ls || ls.values.Value.value !== pct) fail(`letterSpacing/${n} must be ${pct} (percent), got ${ls && JSON.stringify(ls.values.Value)}`)
}

// Font sets (DDR-KF-020): one collection with a mode per set. Text styles bind to it, so switching the mode of a page or a frame
// switches its type. Every value is a plain one (Figma reads bound sizes, leading and tracking as pixels, and print points as pixels).
const ty = cols.Typography
if (!ty) fail('missing the Typography collection (one mode per font set)')
else {
  if (ty.modes.join() !== 'Literata,Fraunces') fail(`Typography modes must be Literata, Fraunces; got ${ty.modes.join()}`)
  const at = (n, mode) => ty.variables.find((v) => v.name === `typography/${n}`)?.values[mode]?.value
  const roles = new Set(ty.variables.map((v) => v.name.split('/').slice(1, 3).join('/')))
  if (roles.size !== 23) fail(`Typography must cover the 23 roles, it has ${roles.size}`)
  for (const [n, a, b] of [
    ['reading/title/font-family', 'Literata', 'Fraunces'], ['reading/title/font-weight', 700, 500], ['reading/title/font-size', 44, 44], ['reading/title/line-height', 52.8, 48.4], ['reading/title/letter-spacing', -0.44, -0.44],
    ['reading/body/font-family', 'Literata', 'Inter'], ['reading/body/line-height', 28.8, 28.8], ['reading/quote/font-family', 'Literata', 'Fraunces'],
    ['ui/label/font-family', 'Inter', 'Inter'], ['ui/overline/font-family', 'Inter', 'Geist Mono'], ['ui/overline/letter-spacing', 0.24, 1.68],
    ['print/body/font-size', 10.5, 10], ['print/body/line-height', 17, 17],
  ]) if (at(n, 'Literata') !== a || at(n, 'Fraunces') !== b) fail(`typography/${n} must be ${a} / ${b}, got ${at(n, 'Literata')} / ${at(n, 'Fraunces')}`)
}

// Scale of the library: every colour, dimension, number, duration and opacity token is a variable
if (names.size < 800) fail(`too few variables (${names.size}); typography, shadow and gradient are styles, everything else is a variable`)
for (const must of ['Primitives/color/ink/900', 'Semantic/color/bg/page', 'Components/button/primary/bg', 'Components/program-card/body-gap'])
  if (!names.has(must)) fail(`missing ${must}`)

// Icons: every Kafka icon (src/icons.tsx) becomes a component with one variant per Phosphor weight
const iconSrc = fs.readFileSync(new URL('../src/icons.tsx', import.meta.url), 'utf8')
const exported = [...iconSrc.matchAll(/export const (Icon[A-Za-z]+): IconType/g)].map((m) => m[1])
const icons = buildIcons()
if (icons.length !== exported.length) fail(`icons: ${icons.length} in the payload, ${exported.length} in src/icons.tsx`)
for (const i of icons) {
  if (!exported.includes(i.name)) fail(`icons: ${i.name} is not exported by src/icons.tsx`)
  for (const w of WEIGHTS) if (!i.weights[w] || !i.weights[w].includes('<path')) fail(`icons: ${i.name} has no ${w} paths`)
  if (i.weights.duotone && !i.weights.duotone.includes('opacity')) fail(`icons: ${i.name} duotone lost its 20 % layer`)
}

if (errors.length) { console.error(errors.slice(0, 40).join('\n')); console.error(`\n✗ ${errors.length} figma payload problems`); process.exit(1) }
console.log(`✓ figma payload: ${names.size} variables in ${p.collections.length} collections, scoped, aliased, code-syntaxed · ${icons.length} icons × ${WEIGHTS.length} weights`)
