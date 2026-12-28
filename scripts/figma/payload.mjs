// Figma payload: turns tokens/*.json into the variable collections of the Kafka Figma library.
//   Primitives (1 mode: Value, hidden scopes)  ·  Semantic (Light / Dark / High contrast / High contrast dark, DDR-KF-021)  ·  Components (aliases only; follows Semantic's mode)
//   Typography (one mode per font set, DDR-KF-020: Literata, Fraunces): family, size, weight, leading and tracking of each role
// Shadow and gradient tokens are not variables: they become effect and paint styles. Text styles bind to Typography; what Figma cannot
// bind (capitals, the optical size axis) is not in the payload.
import fs from 'node:fs'

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../../tokens/${f}.json`, import.meta.url), 'utf8'))
const REF = /^\{([^}]+)\}$/
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
const TIERS = [
  { tier: 'primitives', name: 'Primitives', modes: ['Value'] },
  { tier: 'semantic', name: 'Semantic', modes: ['Light', 'Dark', 'High contrast', 'High contrast dark'] },
  { tier: 'components', name: 'Components', modes: ['Default'] },
]
// Figma mode → modes of the token files it reads first; what a token does not set comes from its base value, as in the CSS.
const MODE_KEYS = { Dark: ['dark'], 'High contrast': ['high-contrast'], 'High contrast dark': ['high-contrast-dark', 'dark'] }
const STYLE_TYPES = new Set(['typography', 'shadow', 'gradient'])

function loadTokens() {
  const tokens = new Map()
  const walk = (node, path, tier, type) => {
    const t = node.$type ?? type
    if ('$value' in node) {
      // A few primitive groups (the status hues) inherit no $type; the root name tells.
      const inferred = t ?? (path[0] === 'color' ? 'color' : undefined)
      tokens.set(path.join('.'), { key: path.join('.'), path, tier, type: inferred, value: node.$value, modes: node.$extensions?.['kafka.modes'] ?? {}, description: node.$description })
      return
    }
    for (const [k, v] of Object.entries(node)) if (!k.startsWith('$') && v && typeof v === 'object') walk(v, [...path, k], tier, t)
  }
  for (const { tier } of TIERS) walk(read(tier), [], tier, undefined)
  return tokens
}

const finalToken = (tokens, tok) => {
  const m = typeof tok.value === 'string' && tok.value.match(REF)
  return m ? finalToken(tokens, tokens.get(m[1])) : tok
}
const hex = (v) => {
  const s = String(v).toLowerCase()
  return /^#[0-9a-f]{3}$/.test(s) ? `#${[...s.slice(1)].map((c) => c + c).join('')}` : s
}
// Literal → Figma value + variable type
function literal(type, raw) {
  if (type === 'color') return { type: 'COLOR', value: hex(raw) }
  if (type === 'fontFamily') return { type: 'STRING', value: Array.isArray(raw) ? raw.join(', ') : String(raw) }
  if (type === 'cubicBezier') return { type: 'STRING', value: String(raw) }
  if (type === 'duration') return { type: 'FLOAT', value: parseFloat(raw) }
  if (type === 'number' || type === 'fontWeight' || type === 'opacity') return { type: 'FLOAT', value: Number(raw) }
  if (type === 'dimension') {
    const m = String(raw).match(/^(-?[\d.]+)(px|rem|em)?$/)
    if (!m) return { type: 'STRING', value: String(raw) } // ch, mm, pt, % — kept as written
    const n = parseFloat(m[1])
    return { type: 'FLOAT', value: m[2] === 'rem' ? n * 16 : m[2] === 'em' ? n * 100 : n } // em → percent, as Figma letter spacing
  }
  throw new Error(`Unsupported token type ${type}`)
}

// The role word nearest the end of the name decides: "option-hover-bg" → fill, "checked-fg" → text, "invalid-border" → stroke.
// Modifiers (hover, brand, selected, checked…) carry no role and are skipped.
const STROKE_WORDS = new Set(['border', 'stroke', 'outline', 'edge', 'ring', 'rule', 'line', 'separator', 'divider', 'arc', 'focus'])
const TEXT_WORDS = new Set(['fg', 'text', 'attribution', 'credit', 'name', 'role', 'bio', 'hint', 'error', 'required', 'description', 'legend', 'direction', 'value', 'current', 'caption', 'title', 'label', 'link', 'dropcap', 'ellipsis', 'empty', 'weekday', 'action', 'icon', 'placeholder', 'subtitle', 'body', 'meta', 'message', 'number', 'count', 'ink', 'muted', 'soft', 'heading'])
const FILL_WORDS = new Set(['bg', 'surface', 'fill', 'track', 'thumb', 'rail', 'scrim', 'overlay', 'page', 'sunken', 'shimmer', 'shine', 'dot', 'tone', 'status', 'handle', 'bar', 'highlight', 'indicator', 'glow', 'range', 'mark', 'progress', 'cover', 'facade'])
function colorScopes(path) {
  const words = path.flatMap((seg) => seg.split('-')).reverse()
  if (path[0] === 'color' && path[1] === 'shadow') return ['EFFECT_COLOR']
  if (path[0] === 'color' && path[1] === 'border') return ['STROKE_COLOR'] // also `on-sunken`, whose last word names the fill it closes
  if (path.join('.') === 'search-field.status') return ['TEXT_FILL', 'SHAPE_FILL'] // a line of text, not a status fill
  for (const w of words) {
    if (w === 'shadow') return ['EFFECT_COLOR']
    if (STROKE_WORDS.has(w)) return ['STROKE_COLOR']
    if (TEXT_WORDS.has(w)) return ['TEXT_FILL', 'SHAPE_FILL']
    if (FILL_WORDS.has(w)) return ['FRAME_FILL', 'SHAPE_FILL']
  }
  return ['ALL_FILLS']
}
function floatScopes(path, kind) {
  const [root] = path
  const leaf = path[path.length - 1]
  if (root === 'fontSize') return ['FONT_SIZE']
  if (root === 'lineHeight') return ['LINE_HEIGHT']
  if (root === 'fontWeight') return ['FONT_WEIGHT']
  if (root === 'letterSpacing') return ['LETTER_SPACING']
  if (root === 'space') return ['GAP']
  if (root === 'radius') return ['CORNER_RADIUS']
  if (root === 'borderWidth') return ['STROKE_FLOAT']
  if (root === 'size') return ['WIDTH_HEIGHT']
  if (root === 'opacity' || /opacity/.test(leaf)) return ['OPACITY']
  if (/radius/.test(leaf)) return ['CORNER_RADIUS']
  if (/^(padding|gap|space|margin|indent|offset-gap)/.test(leaf)) return ['GAP']
  if (/(border-width|stroke|thickness|^width$)/.test(leaf) && /border|stroke|thickness/.test(leaf)) return ['STROKE_FLOAT']
  if (/(height|width|size|^min-|^max-|track|thumb|dot|icon)/.test(leaf)) return ['WIDTH_HEIGHT']
  return kind === 'dimension' ? ['WIDTH_HEIGHT', 'GAP'] : []
}

// ── Typography: a role's parts, resolved for the base set and for each tokens/font-sets/<name>.json ──
const SETS = [{ mode: 'Literata', file: null }, { mode: 'Fraunces', file: 'font-sets/fraunces' }]
const PART = {
  fontFamily: { leaf: 'font-family', scope: 'FONT_FAMILY' },
  fontSize: { leaf: 'font-size', scope: 'FONT_SIZE' },
  fontWeight: { leaf: 'font-weight', scope: 'FONT_WEIGHT' },
  lineHeight: { leaf: 'line-height', scope: 'LINE_HEIGHT' },
  letterSpacing: { leaf: 'letter-spacing', scope: 'LETTER_SPACING' },
}
function typographyCollection(tokens) {
  const own = (file) => {
    const map = new Map()
    const walk = (node, path) => {
      if ('$value' in node) { map.set(path.join('.'), node.$value); return }
      for (const [k, v] of Object.entries(node)) if (!k.startsWith('$') && v && typeof v === 'object') walk(v, [...path, k])
    }
    if (file) walk(read(file), [])
    return map
  }
  const round = (n) => Math.round(n * 1000) / 1000
  const valuesOf = (key, set) => {
    const follow = (v) => { const m = typeof v === 'string' && v.match(REF); return m ? follow(set.get(m[1]) ?? tokens.get(m[1]).value) : v }
    const raw = { ...tokens.get(key).value, ...(set.get(key) ?? {}) }
    const px = (v) => parseFloat(v) * (/rem$/.test(v) ? 16 : 1) // points stay as they are: Figma has no pt
    const family = [follow(raw.fontFamily)].flat()[0]
    const size = px(follow(raw.fontSize)), leading = follow(raw.lineHeight)
    return {
      fontFamily: family === 'system-ui' ? 'Inter' : family, // Figma has no system font; the library draws it with Inter
      fontSize: size,
      fontWeight: Number(follow(raw.fontWeight)),
      lineHeight: round(typeof leading === 'number' ? leading * size : px(leading)),
      letterSpacing: round(parseFloat(follow(raw.letterSpacing)) * size),
    }
  }
  const sets = SETS.map((s) => ({ ...s, own: own(s.file) }))
  const variables = []
  for (const tok of tokens.values()) {
    if (tok.tier !== 'semantic' || tok.type !== 'typography') continue
    const byMode = Object.fromEntries(sets.map((s) => [s.mode, valuesOf(tok.key, s.own)]))
    for (const [part, { leaf, scope }] of Object.entries(PART)) {
      const name = [...tok.path, leaf].join('/')
      variables.push({ name, type: part === 'fontFamily' ? 'STRING' : 'FLOAT', scopes: [scope], syntax: `var(--kafka-${kebab(name.replace(/\//g, '-'))})`, values: Object.fromEntries(sets.map((s) => [s.mode, { value: byMode[s.mode][part] }])) })
    }
  }
  return { key: 'Typography', name: 'Typography', modes: sets.map((s) => s.mode), variables }
}

export function buildPayload() {
  const tokens = loadTokens()
  const info = Object.fromEntries(TIERS.map((t) => [t.tier, t]))
  const eligible = (tok) => !STYLE_TYPES.has(finalToken(tokens, tok).type)
  const ref = (tok) => `${info[tok.tier].name}/${tok.path.join('/')}`
  const collections = TIERS.map(({ tier, name, modes }) => {
    const variables = []
    for (const tok of tokens.values()) {
      if (tok.tier !== tier || !eligible(tok)) continue
      const end = finalToken(tokens, tok)
      const lit = literal(end.type, end.value)
      const valueFor = (raw) => {
        const m = typeof raw === 'string' && raw.match(REF)
        if (m) return { alias: ref(tokens.get(m[1])) }
        const value = literal(end.type, raw).value
        return { value: end.path[0] === 'opacity' ? Math.round(value * 10000) / 100 : value } // Figma binds opacity as a percentage
      }
      const values = {}
      for (const mode of modes) values[mode] = valueFor((MODE_KEYS[mode] ?? []).map((k) => tok.modes[k]).find((v) => v !== undefined) ?? tok.value)
      const scopes = tier === 'primitives' ? [] : lit.type === 'COLOR' ? colorScopes(tok.path) : lit.type === 'FLOAT' ? floatScopes(tok.path, end.type) : end.type === 'fontFamily' ? ['FONT_FAMILY'] : []
      const v = { name: tok.path.join('/'), type: lit.type, scopes, syntax: `var(--kafka-${kebab(tok.path.join('-'))})`, values }
      if (tok.description && tier !== 'components') v.description = tok.description
      variables.push(v)
    }
    return { key: name, name, modes, variables }
  })
  return { collections: [...collections, typographyCollection(tokens)] }
}
