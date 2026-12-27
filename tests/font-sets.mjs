// Font sets (DDR-KF-020): a set is a JSON file of font overrides (tokens/font-sets/<name>.json) compiled to a CSS file
// scoped to [data-kafka-font-set="<name>"]. This checks the rules a set must follow, that everything depending on what it
// changes is redeclared inside the scope, that its fonts travel with it, and that the reader's typeface choice works in it.
//   node tests/font-sets.mjs   (no browser; the printed result is checked by tests/print-font-set.mjs)
import fs from 'node:fs'
import path from 'node:path'
import { tsImport } from 'tsx/esm/api'

const root = path.resolve(import.meta.dirname, '..')
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8')
const failures = []
let passed = 0
const check = (ok, msg) => { if (ok) passed++; else failures.push(msg) }

const flat = new Map()
const walk = (node, p, into, tier, inherited) => {
  const type = node.$type ?? inherited
  if ('$value' in node) { into.set(p.join('.'), { value: node.$value, type, tier, ext: node.$extensions ?? {} }); return }
  for (const [k, v] of Object.entries(node)) if (!k.startsWith('$') && v && typeof v === 'object') walk(v, [...p, k], into, tier, type)
}
for (const tier of ['primitives', 'semantic', 'components']) walk(JSON.parse(read(`tokens/${tier}.json`)), [], flat, tier)

const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
const cssName = (p) => `--kafka-${kebab(p.replace(/\./g, '-'))}`
const PARTS = { fontFamily: 'font-family', fontSize: 'font-size', fontWeight: 'font-weight', fontStyle: 'font-style', lineHeight: 'line-height', letterSpacing: 'letter-spacing' }
const refsOf = (v) => (typeof v === 'string' ? [...v.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]) : [])
const aliasOf = (v) => (typeof v === 'string' ? v.match(/^\{([^}]+)\}$/)?.[1] : undefined)
const source = (key) => { const a = aliasOf(flat.get(key)?.value); return a ? source(a) : key }

// 1 · The base has a display role, so a set can give titles a face of their own; Literata stays in both by default.
check(JSON.stringify(flat.get('fontFamily.display')?.value) === JSON.stringify(flat.get('fontFamily.reading').value), 'base: fontFamily.display must exist and be the reading family (set A looks as it did)')
for (const role of ['reading.title', 'reading.heading-lg', 'reading.heading-md', 'reading.heading-sm', 'reading.quote', 'reading.dropcap', 'print.title', 'print.heading-lg', 'print.heading'])
  check(flat.get(`typography.${role}`).value.fontFamily === '{fontFamily.display}', `base: typography.${role} must read fontFamily.display`)
for (const role of ['reading.body', 'reading.lead', 'reading.footnote', 'print.body', 'print.lead', 'print.footnote', 'print.caption'])
  check(flat.get(`typography.${role}`).value.fontFamily === '{fontFamily.reading}', `base: typography.${role} must read fontFamily.reading`)

// 2 · Every set
const dir = path.join(root, 'tokens/font-sets')
const sets = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, '')) : []
check(sets.includes('fraunces'), 'tokens/font-sets/fraunces.json must exist')
for (const name of sets) {
  const own = new Map()
  walk(JSON.parse(read(`tokens/font-sets/${name}.json`)), [], own, 'set')
  const file = `src/styles/font-sets/${name}.css`
  check(fs.existsSync(path.join(root, file)), `${name}: ${file} must be generated (pnpm tokens)`)
  if (!fs.existsSync(path.join(root, file))) continue
  const css = read(file)
  // a set changes type and nothing else: families, measures and typography roles, plus the two variables the reader's choice uses
  for (const [key, t] of own) {
    if (key.startsWith('reading.')) continue
    check(flat.has(key), `${name}: "${key}" does not exist in the base tokens`)
    check(/^(fontFamily|measure|typography)\./.test(key), `${name}: "${key}" is not type; a set only overrides fontFamily, measure and typography`)
    for (const r of [...refsOf(t.value), ...Object.values(t.value && typeof t.value === 'object' && !Array.isArray(t.value) ? t.value : {}).flatMap(refsOf)]) check(flat.has(r), `${name}: "${key}" points at unknown token {${r}}`)
  }
  check(!/--kafka-(color|radius|space|shadow|elevation)-/.test(css), `${name}: a set must not declare colours, radii, spacing or shadows`)
  check(css.includes(`[data-kafka-font-set='${name}']`), `${name}: the CSS must be scoped to [data-kafka-font-set='${name}']`)
  check(!/(^|\n)\s*:root\s*[,{]/.test(css), `${name}: the set must never write to a bare :root`)
  check(css.includes(`:root[data-kafka-font-set='${name}']`), `${name}: on <html> the scope must win over tokens.css whatever the import order`)
  // dependents: each typography part, and each plain token, that reaches something the set changes
  const reaches = (key) => own.has(key) || refsOf(flat.get(key)?.value).some(reaches)
  const must = []
  for (const [key, t] of flat) {
    const src = flat.get(source(key))
    if (src.value && typeof src.value === 'object' && !Array.isArray(src.value) && 'fontFamily' in src.value) {
      const over = own.get(source(key))?.value ?? {}
      for (const [part, cssPart] of Object.entries(PARTS)) {
        const v = over[part] ?? src.value[part]
        if (v !== undefined && (part in over || refsOf(v).some(reaches))) must.push(`${cssName(key)}-${cssPart}`)
      }
    } else if (own.has(key) || refsOf(t.value).some(reaches)) must.push(cssName(key))
  }
  check(must.length > 100, `${name}: expected the set to reach the components, only ${must.length} declarations`)
  const missing = must.filter((v) => !css.includes(`  ${v}: `))
  check(missing.length === 0, `${name}: ${missing.length} dependents are not redeclared, so they would keep the base font inside the scope: ${missing.slice(0, 4).join(', ')}`)
  const allowed = new Set([...must, ...[...own.keys()].map(cssName)])
  const strays = [...new Set([...css.matchAll(/^\s+(--kafka-[a-z0-9-]+):/gm)].map((m) => m[1]))].filter((d) => !allowed.has(d))
  check(strays.length === 0, `${name}: declares variables that do not depend on it: ${strays.slice(0, 4).join(', ')}`)
  for (const f of ['display', 'reading', 'ui', 'mono']) check(css.includes(`  --font-${f}: var(--kafka-font-family-${f});`), `${name}: the Tailwind family --font-${f} must follow inside a section`)
  // its fonts: every url exists, every family is free and carries its licence, nothing is fetched from a third party
  const urls = [...css.matchAll(/url\('([^']+)'\)/g)].map((m) => m[1])
  check(urls.length > 0 && urls.every((u) => /^\.\.\/fonts\/[a-z0-9-]+\.woff2$/.test(u) && fs.existsSync(path.join(root, 'src/styles/font-sets', u))), `${name}: every font file must sit in src/styles/fonts (${urls.filter((u) => !fs.existsSync(path.join(root, 'src/styles/font-sets', u))).slice(0, 3).join(', ')})`)
  check(!/https?:\/\/fonts|cdn/i.test(css), `${name}: no font may come from a third party`)
  const faces = new Set([...css.matchAll(/@font-face \{ font-family: '([^']+)'/g)].map((m) => m[1]))
  const known = new Set([...faces, 'Literata'])
  for (const [key, t] of own) if (Array.isArray(t.value)) check(known.has(t.value[0]), `${name}: ${key} asks for ${t.value[0]}, which the set does not ship`)
  for (const face of faces) {
    const licence = `src/styles/fonts/OFL-${face.replace(/\s/g, '')}.txt`
    check(fs.existsSync(path.join(root, licence)) && /SIL OPEN FONT LICENSE Version 1\.1/i.test(read(licence)), `${name}: ${face} needs its licence in ${licence}`)
  }
}

// 3 · What the Fraunces set decides
if (sets.includes('fraunces') && fs.existsSync(path.join(root, 'src/styles/font-sets/fraunces.css'))) {
  const css = read('src/styles/font-sets/fraunces.css')
  const has = (line, why) => check(css.includes(line), `fraunces: ${why} (${line.trim()})`)
  has(`  --kafka-font-family-display: Fraunces, `, 'titles are set in Fraunces')
  has(`  --kafka-font-family-reading: Inter, `, 'reading text is set in Inter')
  has(`  --kafka-font-family-ui: Inter, `, 'the interface is set in Inter')
  has(`  --kafka-font-family-mono: 'Geist Mono', `, 'small labels and code are set in Geist Mono')
  for (const [m, ch] of [['min', 42], ['reading', 61], ['max', 69]]) has(`  --kafka-measure-${m}: ${ch}ch;`, 'Inter is wider than Literata, so the line is shorter')
  const rule = (sel) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => m[1].includes(sel)).map((m) => m[2]).join(' ')
  for (const sel of ['.kafka-type-reading-title', '.kafka-print h1', '.kafka-drop-cap::first-letter']) check(/'opsz' 144/.test(rule(sel)), `fraunces: ${sel} must use the largest optical size`)
  for (const sel of ['.kafka-type-reading-heading-lg', '.kafka-type-reading-heading-sm']) check(!/'opsz'/.test(rule(sel)), `fraunces: ${sel} is under 44 px and must keep the automatic optical size`)
  for (const sel of ['.kafka-type-ui-overline', '.kafka-type-toc-title-type', '.kafka-type-reading-settings-legend-type', '.kafka-type-prev-next-direction-type']) check(/text-transform: uppercase/.test(rule(sel)), `fraunces: ${sel} is a small label in capitals`)
}

// 4 · The reader's typeface: "serif" is Literata and "sans" is the UI face in every set; titles and quotes keep the display face.
const { readingStyle, defaultReadingPreferences } = await tsImport('../src/components/index.ts', import.meta.url)
const styleOf = (font) => readingStyle({ ...defaultReadingPreferences, font })['--kafka-reading-family']
check(styleOf('sans') === 'var(--kafka-typography-ui-label-font-family)', `readingStyle: "sans" must be the UI face, got ${styleOf('sans')}`)
check(styleOf('serif') === 'var(--kafka-reading-serif-family)', `readingStyle: "serif" must ask for the set's reading serif, got ${styleOf('serif')}`)
check(!read('src/styles/tokens.css').includes('--kafka-reading-serif-family'), 'the base must not define --kafka-reading-serif-family: there, "serif" is already the family of each role')
const comp = read('src/styles/components.css')
for (const h of ['h2', 'h3', 'h4']) check(new RegExp(`\\.kafka-prose ${h} \\{ font: inherit; font-family: var\\(--kafka-reading-display-family, var\\(--kafka-reading-family, `).test(comp), `Prose ${h} must keep the display face when the reader changes the typeface`)
check(/\.kafka-prose > blockquote \{[^}]*font-family: var\(--kafka-reading-display-family, inherit\)/.test(comp), 'Prose block quotes use the display face, like PullQuote')

// 5 · Typography classes: the documented short names exist, and every class the code uses is one that the build makes.
const typo = read('src/styles/typography.css')
const made = new Set([...typo.matchAll(/\.(kafka-type-[a-z0-9-]+)/g)].map((m) => m[1]))
for (const [key, t] of flat) if (key.startsWith('typography.')) {
  const long = 'kafka-type-' + key.split('.').map(kebab).join('-'), short = long.replace('typography-', '')
  check(made.has(long) && made.has(short), `typography.css must ship .${short} (and keep .${long})`)
}
const files = ['src/components', 'examples', 'playground', 'site', 'templates/print', 'docs', 'packages/tokens', 'packages/react'].flatMap((d) => fs.readdirSync(path.join(root, d), { recursive: true }).map((f) => `${d}/${f}`)).filter((f) => /\.(tsx|ts|html|md|css)$/.test(f) && !/(^|\/)(dist|node_modules)\//.test(f))
for (const f of files) for (const m of read(f).matchAll(/kafka-type-[a-z0-9]+(?:-[a-z0-9]+)*/g)) if (!made.has(m[0])) check(false, `${f} uses .${m[0]}, which typography.css does not have`)

if (failures.length) { console.log(failures.slice(0, 40).map((f) => `  ✗ ${f}`).join('\n') + (failures.length > 40 ? `\n  … and ${failures.length - 40} more` : '')); process.exit(1) }
console.log(`✓ Font sets (${sets.join(', ')}): ${passed} checks · scope reaches every dependent, fonts and licences travel, reader's choice kept`)
