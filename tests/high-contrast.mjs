// High contrast (DDR-KF-021): the generated stylesheet carries the light and dark high-contrast values, forced with
// data-contrast="more" and, unless the page says data-contrast="normal", from the reader's system (prefers-contrast: more).
// Pure Node: reads what `pnpm tokens` writes. The ratios themselves are checked by tests/contrast.mjs.
import fs from 'node:fs'
import { resolve, ratio } from '../scripts/contrast.mjs'

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }

const HC = [
  ['(prefers-contrast: more)', ":root:not([data-contrast='normal'])", 'high-contrast'],
  [null, ":root[data-contrast='more']", 'high-contrast'],
  ['(prefers-contrast: more) and (prefers-color-scheme: dark)', ":root:not([data-contrast='normal']):not([data-theme='light'])", 'high-contrast-dark'],
  ['(prefers-contrast: more)', ":root[data-theme='dark']:not([data-contrast='normal'])", 'high-contrast-dark'],
  ['(prefers-color-scheme: dark)', ":root[data-contrast='more']:not([data-theme='light'])", 'high-contrast-dark'],
  [null, ":root[data-contrast='more'][data-theme='dark']", 'high-contrast-dark'],
]
const rule = (css, media, selector) => {
  const open = media ? `@media ${media} {\n  ${selector} {` : `\n${selector} {`
  const at = css.indexOf(open)
  return at < 0 ? null : { at, body: css.slice(at + open.length, css.indexOf('}', at + open.length)) }
}
const primitive = (path, mode) => { // the primitive a semantic colour lands on, as the CSS writes it
  const sem = JSON.parse(read('tokens/semantic.json'))
  const node = path.split('.').reduce((n, k) => n[k], sem)
  return `var(--kafka-${node.$extensions['kafka.modes'][mode].slice(1, -1).replace(/\./g, '-')})`
}

const css = read('src/styles/tokens.css')
const darkAt = css.indexOf(":root[data-theme='dark'] {")
let last = darkAt
for (const [media, selector, mode] of HC) {
  const r = rule(css, media, selector)
  check(r !== null, `tokens.css has no rule for ${selector}${media ? ` inside @media ${media}` : ''}`)
  if (!r) continue
  check(r.at > last, `${selector}: the rule must come after the dark one and in order, or the cascade gives the wrong value`)
  last = r.at
  for (const t of ['color.bg.page', 'color.fg.default', 'color.fg.muted', 'color.border.default', 'color.border.focus']) {
    const line = `--kafka-${t.replace(/\./g, '-')}: ${primitive(t, mode)};`
    check(r.body.includes(line), `${selector}: expected ${line}`)
  }
  check(r.body.includes('--kafka-elevation-card: var(--kafka-shadow-none);'), `${selector}: shadows must go, edges separate the surfaces`)
}

// What the mode promises, measured: text at 7:1 or more is in contrast.mjs; here, that it is clearly more than the default.
for (const [normal, high] of [['light', 'high-contrast'], ['dark', 'high-contrast-dark']]) {
  for (const t of ['color.fg.muted', 'color.border.default', 'color.border.strong']) {
    check(ratio(t, 'color.bg.page', high) > ratio(t, 'color.bg.page', normal), `${high}: ${t} must stand out more than in ${normal}`)
  }
  check(ratio('color.border.default', 'color.bg.page', high) >= 4.5, `${high}: hairlines must reach 4.5:1 on the page`)
  check(resolve('button.primary.edge', normal) === '#00000000', `the edge of the primary button must not be seen in ${normal}`)
}

// Themes: what a theme changes for looks gives way inside its scope too.
for (const f of fs.readdirSync(new URL('../src/styles/themes/', import.meta.url))) {
  const themeCss = read(`src/styles/themes/${f}`)
  if (!themeCss.includes('--kafka-color-bg-sunken')) continue
  const scoped = themeCss.slice(themeCss.indexOf('/* high contrast'))
  check(themeCss.includes('/* high contrast') && scoped.includes(`--kafka-color-bg-sunken: ${primitive('color.bg.sunken', 'high-contrast')}`) && scoped.includes(`--kafka-color-bg-sunken: ${primitive('color.bg.sunken', 'high-contrast-dark')}`), `${f}: the theme keeps its own bg.sunken in high contrast`)
}

// Links get a thicker underline by both routes, and the provider's inline script applies the remembered choice.
const components = read('src/styles/components.css')
check(components.includes(":root[data-contrast='more'] .kafka-prose a") && components.includes(":root:not([data-contrast='normal']) .kafka-prose a"), 'components.css: the thicker link underline needs both the attribute and the system route')
const theme = read('src/components/theme.tsx')
check(/themeInitScript[\s\S]*data-contrast[\s\S]*export interface ThemeProviderProps/.test(theme), 'themeInitScript must set data-contrast before the first paint')

if (failures.length) { console.log(failures.map((f) => `  ✗ ${f}`).join('\n')); process.exit(1) }
console.log('✓ High contrast: light and dark rules, by attribute and by system preference, in the base and in the themes')
