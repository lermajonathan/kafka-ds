// Classes and variables that do not exist: a typo in a class name or in a --kafka-* variable breaks nothing and shows nothing,
// so it is only found by eye. This compares what the source names with what the built stylesheet has.
//   node tests/classes.mjs            → src/components and examples against the playground build
//   node tests/classes.mjs <css dir> <source dir> ...
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const [cssDir = 'dist/playground', ...sources] = process.argv.slice(2)
const dirs = sources.length ? sources : ['src/components', 'examples']
const files = (dir, re) => fs.readdirSync(path.join(root, dir), { recursive: true }).filter((f) => re.test(f)).map((f) => path.join(dir, f))
const css = files(cssDir, /\.css$/).map((f) => fs.readFileSync(path.join(root, f), 'utf8')).join('\n')
if (!css) { console.log(`✗ No stylesheet in ${cssDir}. Build first.`); process.exit(1) }

const selectors = new Set([...css.matchAll(/\.((?:\\.|[\w-])+)/g)].map((m) => m[1].replace(/\\([0-9a-f]{1,6}) ?/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\\(.)/g, '$1')))
const declared = new Set([...css.matchAll(/(--kafka-[\w-]+)\s*:/g)].map((m) => m[1]))
// Hooks with no screen style of their own (the print module, the tests and apps use them), and Tailwind's own markers.
const HOOKS = new Set(['peer', 'group', 'kafka-count-badge', 'kafka-alert-title', 'kafka-panel', 'kafka-pull-quote', 'kafka-split-button', 'kafka-verse', 'menu-panel'])
// Variables a component reads with a fallback and nobody has to declare.
const OPTIONAL = new Set(['--kafka-reading-serif-family'])
const isUtility = (c) => /^(?:[a-z][\w-]*(?:\[[^\]]*\])?:)*-?[a-z][\w-]*(?:[-.](?:\([^)]*\)|\[[^\]]*\]|[\w./%-]+))*$/i.test(c)

const failures = []
let classes = 0, vars = 0
for (const dir of dirs) for (const file of files(dir, /\.tsx?$/)) {
  const src = fs.readFileSync(path.join(root, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  // Variables, wherever they are named. One built from parts (`--kafka-${…}`) cannot be checked here.
  for (const [, name] of src.matchAll(/(--kafka-[\w-]*\w)(?![\w-]*(?:\$\{|-\*))/g)) {
    vars++
    if (!declared.has(name) && !OPTIONAL.has(name) && !new RegExp(`['"\`]${name}['"\`](?: as string)?\\s*[\\]:]|setProperty\\(\\s*['"\`]${name}`).test(src)) failures.push(`${file}: ${name} is not declared in the stylesheet`)
  }
  // Classes: the strings of className="…", className={…} and cx(…)
  const strings = [
    ...[...src.matchAll(/className="([^"]*)"/g)].map((m) => m[1]),
    ...[...src.matchAll(/(?:className=\{|\bcx\()/g)].flatMap((m) => {
      let depth = 1, i = m.index + m[0].length
      const start = i
      while (i < src.length && depth) { if ('({'.includes(src[i])) depth++; else if (')}'.includes(src[i])) depth--; i++ }
      // a compared value (x === 'md') is not a class
      return [...src.slice(start, i).replace(/[=!]==?\s*'[^']*'|\?\?\s*'[^']*'/g, '').matchAll(/'([^'\n]*)'|"([^"\n]*)"/g)].map((s) => s[1] ?? s[2])
    }),
  ]
  for (const c of new Set(strings.flatMap((s) => s.split(/\s+/)).filter(Boolean))) {
    if (HOOKS.has(c) || c.endsWith('-') || !isUtility(c)) continue // 'name-' + variant is completed at run time
    classes++
    if (!selectors.has(c)) failures.push(`${file}: the class "${c}" does not exist`)
  }
}
if (failures.length) { console.log([...new Set(failures)].map((f) => `  ✗ ${f}`).join('\n')); process.exit(1) }
console.log(`✓ Every class (${classes}) and variable (${vars}) named in ${dirs.join(', ')} exists`)
