// WCAG 2.2 contrast check for every token pair Kafka promises, in light, dark and high contrast, for the base and for each theme.
// The pairs and the way they are measured live in scripts/contrast.mjs. Every mode is blocking.
import { MODES, READING, applyTheme, minimum, pairs, ratio, themeExtras, themeNames } from '../scripts/contrast.mjs'

// Edges that only exist in high contrast: they close a fill that the page alone would not outline.
const edges = [
  ['button.primary.edge', 'high-contrast'],
  ['button.soft.edge', 'high-contrast'],
  ['button.soft.edge', 'high-contrast-dark'],
]

let failures = 0
const run = (label) => {
  for (const mode of MODES) {
    // the brand-gold-on-ink pair is mode-independent; run it once
    const list = pairs.filter(([f]) => mode === 'light' || f !== 'color.gold.400')
    const fails = list.filter(([f, b, min]) => ratio(f, b, mode) + 1e-9 < minimum(min, mode, f))
    failures += fails.length
    console.log(`\n${label}${mode.toUpperCase()} · ${list.length - fails.length}/${list.length} pairs pass`)
    for (const [f, b, min, what] of fails) console.log(`  ✗ ${ratio(f, b, mode).toFixed(2)}:1 < ${minimum(min, mode, f)}:1  ${what} · ${f} / ${b}`)
  }
}
run('')
for (const [edge, mode] of edges) for (const bg of ['color.bg.page', 'color.bg.surface']) {
  const got = ratio(edge, bg, mode)
  if (got < READING) { failures++; console.log(`  ✗ ${edge} on ${bg} in ${mode}: ${got.toFixed(2)}:1 < ${READING}:1`) }
}
for (const name of themeNames) {
  const restore = applyTheme(name); run(`THEME ${name} · `)
  const extras = themeExtras(name), bad = extras.filter(([r, min]) => r + 1e-9 < min)
  failures += bad.length
  console.log(`\nTHEME ${name} · ON PHOTOS AND BANDS · ${extras.length - bad.length}/${extras.length} pass`)
  for (const [r, min, what] of bad) console.log(`  ✗ ${r.toFixed(2)}:1 < ${min}:1  ${what}`)
  restore()
}
process.exit(failures ? 1 : 0)

