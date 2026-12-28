#!/usr/bin/env node
/**
 * Figma build — zero dependencies.
 *   node scripts/build-figma.mjs          writes figma/variables.json and figma/chunks/*.json
 *   node scripts/build-figma.mjs --check  fails if they are out of date (part of `pnpm verify`)
 *
 * figma/variables.json  the full payload (collections → variables → per-mode values, scopes, WEB code syntax)
 * figma/chunks/4-icons-*.json  the Phosphor icons, inner SVG paths for each weight
 * figma/chunks/*.json   the same data in compact rows, sized to be applied with figma/apply-variables.js
 *                       in one `use_figma` call each (see docs/figma.md).
 * Row: [name, "C"|"F"|"S", "SCOPE,SCOPE", first or only mode, second mode | null when it is the same, description | null, high contrast?, high contrast dark?]; an alias is "@Collection/name".
 */
import fs from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildPayload } from './figma/payload.mjs'
import { buildIcons, WEIGHTS } from './figma/icons.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes('--check')
const CHUNK = 145
const payload = buildPayload()

const val = (v) => (v.alias ? `@${v.alias}` : v.value)
const row = (c, v) => {
  const first = val(v.values[c.modes[0]])
  const second = v.values[c.modes[1]] // Dark in Semantic, the second font set in Typography
  const dark = c.modes.length > 1 && JSON.stringify(second) !== JSON.stringify(v.values[c.modes[0]]) ? val(second) : null
  const r = [v.name, { COLOR: 'C', FLOAT: 'F', STRING: 'S' }[v.type], v.scopes.join(','), first, dark]
  // The high-contrast modes go at the end, and only when the token changes in them
  const high = c.modes.slice(2).map((m) => val(v.values[m]))
  const same = high.length === 0 || (high[0] === first && high[1] === (dark ?? first))
  if (v.description || !same) r.push(v.description ?? null)
  if (!same) r.push(...high)
  return r
}
const files = new Map([['figma/variables.json', JSON.stringify(payload, null, 2) + '\n']])
payload.collections.forEach((c, ci) => {
  const rows = c.variables.map((v) => row(c, v))
  const n = Math.max(1, Math.ceil(rows.length / CHUNK))
  for (let i = 0; i < n; i++) {
    const name = `figma/chunks/${ci + 1}-${c.name.toLowerCase()}${n > 1 ? `-${i + 1}` : ''}.json`
    files.set(name, JSON.stringify({ collection: c.name, modes: c.modes, rows: rows.slice(i * CHUNK, (i + 1) * CHUNK) }) + '\n')
  }
})

// Icons: inner SVG paths per weight (24 px, viewBox 256), 6 icons per chunk
const icons = buildIcons()
const ICONS_PER_CHUNK = 6
for (let i = 0; i < icons.length; i += ICONS_PER_CHUNK) {
  const rows = icons.slice(i, i + ICONS_PER_CHUNK).map((ic) => [ic.name.replace(/^Icon/, ''), ic.phosphor, WEIGHTS.map((w) => ic.weights[w])])
  files.set(`figma/chunks/4-icons-${i / ICONS_PER_CHUNK + 1}.json`, JSON.stringify({ weights: WEIGHTS, rows }) + '\n')
}

let stale = 0
for (const [f, content] of files) {
  const p = resolve(root, f)
  if (check) {
    if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== content) { console.error(`  ✗ ${f} is out of date — run pnpm run figma`); stale++ }
  } else {
    fs.mkdirSync(dirname(p), { recursive: true })
    fs.writeFileSync(p, content)
    console.log('  ✓', f)
  }
}
if (check) {
  const known = new Set([...files.keys()].map((f) => resolve(root, f)))
  const dir = resolve(root, 'figma/chunks')
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (!known.has(resolve(dir, f))) { console.error(`  ✗ figma/chunks/${f} is not generated any more`); stale++ }
  if (stale) process.exit(1)
  console.log(`✓ figma payload up to date (${files.size} files)`)
}
