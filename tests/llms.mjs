// llms.txt, llms-full.txt and the agent skill (DDR-KF-024): they list every component and token group, name only things that exist,
// link only to files that exist, and say nothing that the public documentation does not say.
import fs from 'node:fs'
import path from 'node:path'
import { tsImport } from 'tsx/esm/api'
import { REPO, SITE } from '../scripts/llms.mjs'

const root = path.resolve(import.meta.dirname, '..')
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8')
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }

const short = read('playground/public/llms.txt'), full = read('playground/public/llms-full.txt'), skill = read('skills/kafka/SKILL.md')
const { registry } = await tsImport('../examples/index.ts', import.meta.url)
const exported = new Set(Object.keys(await tsImport('../src/components/index.ts', import.meta.url)))

check(/^# .+\n\n> .+/.test(short), 'llms.txt must start with a title and a one-line summary')
for (const [id, { name }] of Object.entries(registry)) {
  check(short.includes(`[${name}](${REPO}docs/components/${id}.md)`), `llms.txt does not link ${name}`)
  const at = full.indexOf(`\n### ${name}\n`)
  check(at >= 0, `llms-full.txt has no section for ${name}`)
  const section = full.slice(at, full.indexOf('\n### ', at + 5) < 0 ? undefined : full.indexOf('\n### ', at + 5))
  for (const part of ['When to use it', 'Examples', 'Props', 'Accessibility']) check(section.includes(`\n#### ${part}\n`), `llms-full.txt · ${name}: missing "${part}"`)
}
const count = (node) => Object.entries(node).reduce((n, [k, v]) => (k.startsWith('$') || typeof v !== 'object' ? n : n + ('$value' in v ? 1 : count(v))), 0)
for (const tier of ['primitives', 'semantic', 'components']) for (const [group, node] of Object.entries(JSON.parse(read(`tokens/${tier}.json`)))) {
  if (!group.startsWith('$')) check(full.includes(`- \`${group}.*\`: ${count(node)} tokens`), `llms-full.txt: ${tier} · ${group} is missing or has a wrong count`)
}

// Links
for (const [name, text] of [['llms.txt', short], ['llms-full.txt', full], ['SKILL.md', skill]]) {
  for (const [, url] of text.matchAll(/\]\((https?:[^)\s]+)\)/g)) {
    if (url.startsWith(REPO)) check(fs.existsSync(path.join(root, url.slice(REPO.length).split('#')[0])), `${name}: links a file that does not exist: ${url}`)
    else if (url.startsWith(SITE + '/')) check(fs.existsSync(path.join(root, 'playground/public', url.slice(SITE.length + 1))), `${name}: links something the site does not serve: ${url}`)
  }
  check(!/DDR-KF|roadmap/i.test(text), `${name}: the decisions and the roadmap are not public documentation`)
  // The project never names the tools or companies behind the agents.
  check(!new RegExp(['cl', 'aude|anthr', 'opic|open', 'ai'].join(''), 'i').test(text), `${name}: must not name agent vendors`)
}

// The skill
const fm = skill.match(/^---\nname: (.+)\ndescription: (.+)\n---\n/)
check(fm?.[1] === 'kafka' && /^Use when/.test(fm[2]) && fm[2].length <= 400, 'SKILL.md: needs a name and a description that says when to use it')
check(skill.split('\n').length <= 80, 'SKILL.md: keep it short; the facts are in llms-full.txt')
check(skill.includes(`${SITE}/llms-full.txt`), 'SKILL.md: must send to the full reference')
const css = read('src/styles/tokens.css')
for (const [, code] of skill.matchAll(/`([^`]+)`/g)) {
  if (/^--kafka-/.test(code)) check(css.includes(`${code}:`), `SKILL.md: ${code} does not exist`)
  else if (/^[A-Z][A-Za-z]+$/.test(code) || /^(labels|theme)[A-Z]/.test(code)) check(exported.has(code), `SKILL.md: ${code} is not exported by @kafka-ds/react`)
}

if (failures.length) { console.log(failures.slice(0, 40).map((f) => `  ✗ ${f}`).join('\n')); process.exit(1) }
console.log(`✓ llms.txt, llms-full.txt (${Math.round(full.length / 1024)} kB) and the skill: ${Object.keys(registry).length} components, links and names exist`)
