/**
 * What the tokens page of the site shows, taken from tokens/*.json: every token with its value in each mode (through its aliases),
 * the scales, the print pages and the measured contrast of the colour pairs. Nothing is typed twice.
 */
import fs from 'node:fs'
import path from 'node:path'
import { MODES, minimum, pairs, ratio } from '../contrast.mjs'

const TIERS = ['primitives', 'semantic', 'components']
const FALLBACK = { light: [], dark: ['dark'], 'high-contrast': ['high-contrast'], 'high-contrast-dark': ['high-contrast-dark', 'dark'] }
const REF = /^\{(.+)\}$/
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

export function loadTokens(root) {
  const raw = new Map()
  const walk = (node, p, tier) => {
    if ('$value' in node) { raw.set(p.join('.'), { value: node.$value, modes: node.$extensions?.['kafka.modes'] ?? {}, tier }); return }
    for (const [k, x] of Object.entries(node)) if (!k.startsWith('$') && x && typeof x === 'object') walk(x, [...p, k], tier)
  }
  TIERS.forEach((f, tier) => walk(JSON.parse(fs.readFileSync(path.join(root, `tokens/${f}.json`), 'utf8')), [], tier))
  const follow = (v, mode) => {
    if (typeof v === 'string') { const m = v.match(REF); return m ? get(m[1], mode) : v }
    if (Array.isArray(v)) return v.map((x) => follow(x, mode))
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, follow(x, mode)]))
    return v
  }
  const get = (key, mode = 'light') => { const t = raw.get(key); return follow(FALLBACK[mode].map((k) => t.modes[k]).find((v) => v !== undefined) ?? t.value, mode) }
  return { raw, get }
}

/** A value in one line, as a person would write it. */
export function short(v) {
  if (Array.isArray(v)) return v.map(short).join(', ')
  if (v && typeof v === 'object') {
    if (v.fontSize !== undefined) return `${[v.fontFamily].flat()[0]} ${v.fontWeight}, ${v.fontSize}, ${v.lineHeight}`
    if (v.stops) return v.stops.map((s) => s.color).join(' → ')
    if (v.offsetY !== undefined) return /^#.{6}00$/.test(v.color) ? 'ninguna' : `${v.offsetX} ${v.offsetY} ${v.blur} ${v.spread} ${v.color}`
    return Object.values(v).map(short).join(' ')
  }
  return v === '#00000000' ? 'transparente' : String(v)
}

/** Of one component: each token, the semantic it comes from and its value in light and dark. */
export function tokensOf({ raw, get }, id) {
  return [...raw].filter(([k, t]) => t.tier === 2 && k.split('.')[0] === id).map(([k, t]) => {
    const [light, dark] = [short(get(k)), short(get(k, 'dark'))]
    return [k, typeof t.value === 'string' ? (t.value.match(REF)?.[1] ?? '') : '', light, dark === light ? '' : dark]
  })
}

export function buildTokenPage({ root }) {
  const tokens = loadTokens(root)
  const { raw, get } = tokens
  const all = [...raw].map(([k, t]) => {
    const [light, ...rest] = MODES.map((m) => short(get(k, m)))
    return [k, t.tier, light, ...rest.map((v) => (v === light ? '' : v))]
  })
  const list = (re) => [...raw.keys()].filter((k) => re.test(k))
  const hex = (k) => MODES.map((m) => short(get(k, m)))
  const type = (k) => { const v = get(k); return { key: k.replace('typography.', ''), cls: `kafka-type-${kebab(k.replace('typography.', '').replace(/\./g, '-'))}`, weight: v.fontWeight, size: v.fontSize, leading: v.lineHeight } }
  const page = (kind) => {
    const g = (s) => parseFloat(get(`print.${kind}.${s}`))
    const one = raw.has(`print.${kind}.margin`) ? g('margin') : null
    return { kind, width: g('width'), height: g('height'), top: one ?? g('margin-top'), bottom: one ?? g('margin-bottom'), inner: one ?? g('margin-inner'), outer: one ?? g('margin-outer') }
  }
  const floor = (n) => Math.floor(n * 10) / 10
  const seen = new Set()
  return {
    all,
    counts: [0, 1, 2].map((t) => all.filter((x) => x[1] === t).length),
    /** Every colour role the page can show: its value in the four modes. */
    colors: Object.fromEntries(list(/^color\.(bg|fg|border|status)\./).map((k) => [k, hex(k)])),
    ramps: ['paper', 'ink', 'gold', 'red', 'green', 'amber', 'blue'].map((k) => [k, list(new RegExp(`^color\\.${k}\\.`)).map((x) => [x.split('.').pop(), get(x)])]),
    type: list(/^typography\.(reading|ui)\./).map(type),
    space: list(/^space\.\d+$/).map((k) => [k, get(k)]),
    radius: list(/^radius\.(\d+|full)$/).map((k) => [k, get(k)]),
    pages: ['book', 'magazine', 'sheet'].map(page),
    baseline: get('print.baseline'),
    /** Pairs of semantic colours: [text or edge, background, minimum, light, dark, high contrast, high contrast dark]. */
    contrast: pairs
      .filter(([f, b, min]) => raw.get(f)?.tier === 1 && raw.get(b)?.tier === 1 && min >= 3 && !seen.has(f + b) && seen.add(f + b))
      .map(([f, b, min]) => [f, b, min, ...MODES.map((m) => floor(ratio(f, b, m))), minimum(min, 'high-contrast', f)]),
  }
}
