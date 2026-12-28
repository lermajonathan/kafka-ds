/**
 * llms.txt and llms-full.txt, for coding agents (DDR-KF-024): the first is an index of links; the second, everything needed to use
 * Kafka without guessing a name, in one file. Built from the same pages as the documentation, so they cannot drift.
 * They are served from the root of the site (playground/public is its public folder).
 */
import fs from 'node:fs'
import path from 'node:path'
import { scrubPrivate } from './site/data.mjs'

export const SITE = 'https://kafka-ds.jonathanlerma.com'
export const REPO = 'https://github.com/lermajonathan/kafka-ds/blob/main/'

const count = (node) => Object.entries(node).reduce((n, [k, v]) => (k.startsWith('$') || typeof v !== 'object' || v === null ? n : n + ('$value' in v ? 1 : count(v))), 0)

export const RULES = `- Import from \`@kafka-ds/react\`. Load the styles once: \`import '@kafka-ds/react/styles.css'\`, or with Tailwind v4 \`@import '@kafka-ds/react/tailwind.css'\` after \`@import 'tailwindcss'\`.
- Wrap the app in \`KafkaProvider\` (the interface texts: \`labelsEs\` or \`labelsEn\`) and in \`ThemeProvider\` (light, dark or system, and contrast). Inline \`themeInitScript()\` in \`<head>\` so the first paint is right.
- Text that is read goes inside \`Prose\`: it brings the measure, the leading and the styles of headings, lists, quotes and links.
- Colours and sizes come from tokens, as CSS variables (\`--kafka-\` and the name with hyphens: \`color.bg.surface\` is \`--kafka-color-bg-surface\`). Use the semantic ones; they change with the theme and the contrast. No hex values and no palette steps in product code.
- Gold is never text on paper: it measures 1.98:1. It is a surface with ink text on it, or text on ink.
- Links are always underlined, and a status always carries an icon and words, never colour alone.
- Every form control goes inside a \`Field\`, which brings the label, the help and the error. \`SearchField\`, \`RadioGroup\` and \`CheckboxGroup\` bring their own. Fields that answer one question go in a \`Fieldset\`.
- One \`primary\` button per view.
- High contrast follows the reader's device by itself. To force it, \`data-contrast="more"\` on \`<html>\`; to turn it off, \`data-contrast="normal"\`.
- The second font set (Fraunces, Inter and Geist Mono) is \`data-kafka-font-set="fraunces"\` plus its file, \`@kafka-ds/react/font-sets/fraunces.css\`.
- What is not listed here does not exist. If a component, a prop or a token is missing, say so instead of making one up.`

export function buildLlms({ root, pages, index, total }) {
  const version = JSON.parse(fs.readFileSync(path.join(root, 'packages/react/package.json'), 'utf8')).version
  const tiers = ['primitives', 'semantic', 'components'].map((t) => [t, JSON.parse(fs.readFileSync(path.join(root, `tokens/${t}.json`), 'utf8'))])
  const tokens = tiers.reduce((n, [, json]) => n + count(json), 0)
  const summary = `> Kafka is a React design system for literature on screen and on paper: ${total} components, ${tokens} design tokens, WCAG 2.2 AA, light, dark and high contrast, two free font sets and a print module. Packages: @kafka-ds/react and @kafka-ds/tokens, version ${version}, MIT.`

  let short = `# Kafka\n\n${summary}\n\nThe interface texts come in Spanish and English. Read the full reference in one file at the first link, or one page per component.\n\n## Start here\n\n`
  short += `- [Full reference](${SITE}/llms-full.txt): the rules, every component with its props and examples, and every token group, in one file\n`
  short += `- [Install and use](${REPO}packages/react/README.md): packages, stylesheet, Tailwind, font sets\n`
  short += `- [Getting started](${REPO}docs/getting-started.md): themes, contrast, provider and rules, in Spanish\n`
  short += `- [Tokens](${REPO}docs/tokens.md): every token with its value in light, dark and high contrast\n`
  short += `- [Agent skill](${REPO}skills/kafka/SKILL.md): how to work with Kafka, to copy into your project\n`
  for (const [family, rows] of Object.entries(index)) short += `\n## ${family}\n\n${rows.map(([id, name, use]) => `- [${name}](${REPO}docs/components/${id}.md): ${use}`).join('\n')}\n`

  let full = `# Kafka: full reference\n\n${summary}\n\nGenerated from the source of version ${version}. Index: ${SITE}/llms.txt\n\n## Rules\n\n${RULES}\n`
  for (const [family, rows] of Object.entries(index)) {
    full += `\n## Components: ${family}\n`
    for (const [id] of rows) {
      const md = scrubPrivate(pages[`docs/components/${id}.md`].replace(/^<!--[\s\S]*?-->\n/, '').replace(/\n## Tokens\n[\s\S]*?(?=\n## |$)/, '\n'))
        .replace(/\]\((?!https?:)([^)#]+)(#[^)]*)?\)/g, (_, to) => `](${REPO}${path.posix.join('docs/components', to)})`)
      // One level down and a half: the component is a "###", its sections "####". Code keeps its own "#".
      let fence = false
      full += '\n' + md.split('\n').map((l) => { if (/^```/.test(l)) fence = !fence; return fence || !/^#/.test(l) ? l : l.replace(/^#+/, (h) => '#'.repeat(h.length + 2)) }).join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n'
    }
  }
  for (const [tier, json] of tiers) {
    full += `\n## Tokens: ${tier}\n\n${{ primitives: 'Raw values. Only other tokens read them.', semantic: 'What a value is for. Use these in a product.', components: 'What each component reads. Override one to change one component.' }[tier]}\n\n`
    for (const [group, node] of Object.entries(json)) {
      if (group.startsWith('$')) continue
      full += `- \`${group}.*\`: ${count(node)} tokens`
      if (tier === 'semantic') {
        const names = []
        const walk = (n, p) => { for (const [k, v] of Object.entries(n)) if (!k.startsWith('$') && v && typeof v === 'object') '$value' in v ? names.push([...p, k].join('.')) : walk(v, [...p, k]) }
        if ('$value' in node) names.push(group); else walk(node, [group])
        full += ` (${names.map((n) => `\`${n}\``).join(', ')})`
      }
      full += '\n'
    }
  }
  return { 'playground/public/llms.txt': short, 'playground/public/llms-full.txt': full }
}
