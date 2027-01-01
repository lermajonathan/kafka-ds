// Prose on paper (DDR-KF-005): subheadings have air on both sides and give the text back to the baseline grid, and every
// paragraph is indented, the first one too. A drop cap takes the place of the indent.
//   node tests/print-prose.mjs            (KAFKA_PROSE_OUT=file.pdf keeps the book sample)
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { renderPdf, reporter, root } from './lib/pdf.mjs'

const r = reporter('Print prose')
const { check } = r
const styles = pathToFileURL(path.join(root, 'src/styles')).href
const text = 'La tinta se seca despacio sobre el papel y la página guarda la voz de quien escribe, aunque nadie la lea todavía. '.repeat(2)
const p = (id, extra = '') => `<p id="${id}"${extra}>${text}</p>`

const sample = (kind) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Prosa</title>
${['tokens', 'fonts', 'print'].map((f) => `<link rel="stylesheet" href="${styles}/${f}.css">`).join('\n')}</head>
<body class="kafka-print kafka-print--${kind}">
<section class="kafka-print__chapter">
  <header class="kafka-print__chapter-head"><p class="kafka-print__chapter-number" id="number">Capítulo primero</p><h2 id="chapter">La carpeta</h2></header>
  ${p('opening')}${p('second')}
  <h3 id="small">Una tarde con Ernesto</h3>${p('after-small')}
  <h2 id="large">Los paraguas</h2>${p('after-large')}
  <h2 id="large-first">Dos títulos</h2><h3 id="small-after-large">Uno detrás de otro</h3>${p('after-both')}
  <blockquote><p id="quoted">${text}</p></blockquote>${p('after-quote')}
  <ul><li><p id="item">${text}</p></li></ul>
</section>
<section class="kafka-print__chapter">${p('with-letter', ' class="kafka-drop-cap"')}${p('after-letter')}</section>
</body></html>`

const inspect = () => {
  const box = (id) => document.getElementById(id).getBoundingClientRect()
  const em = (id) => { const s = getComputedStyle(document.getElementById(id)); return parseFloat(s.textIndent) / parseFloat(s.fontSize) }
  const line = parseFloat(getComputedStyle(document.getElementById('second')).lineHeight)
  const gap = (above, below) => (box(below).top - box(above).bottom) / line
  return {
    small: [gap('second', 'small'), gap('small', 'after-small')],
    large: [gap('after-small', 'large'), gap('large', 'after-large')],
    chapterToText: gap('chapter', 'opening'),
    grid: Object.fromEntries(['after-small', 'after-large', 'after-both'].map((id) => [id, (box(id).top - box('opening').top) / line])),
    indent: Object.fromEntries(['opening', 'second', 'after-small', 'after-large', 'after-both', 'after-quote', 'after-letter', 'with-letter', 'number', 'quoted', 'item'].map((id) => [id, em(id)])),
  }
}

const near = (a, b) => Math.abs(a - b) < 0.02
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kafka-prose-'))
process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }))
for (const kind of ['book', 'magazine']) {
  const file = path.join(dir, `${kind}.html`)
  fs.writeFileSync(file, sample(kind))
  const { dom } = await renderPdf(file, { inspect, keepEnv: kind === 'book' ? 'KAFKA_PROSE_OUT' : undefined })

  // 1 · Air: more above than below, so the subheading belongs to the text it opens
  check(near(dom.small[0], 1.5) && near(dom.small[1], 0.5), `${kind}: an h3 has 1.5 lines above and 0.5 below, got ${dom.small.map((n) => n.toFixed(2)).join(' and ')}`)
  check(near(dom.large[0], 2) && near(dom.large[1], 0.5), `${kind}: an h2 has 2 lines above and 0.5 below, got ${dom.large.map((n) => n.toFixed(2)).join(' and ')}`)
  check(near(dom.chapterToText, 2), `${kind}: the title of a chapter keeps its own two lines below, got ${dom.chapterToText.toFixed(2)}`)

  // 2 · Grid: the text after a subheading falls on the same lines as the rest of the page
  for (const [id, lines] of Object.entries(dom.grid)) check(near(lines, Math.round(lines)), `${kind}: the text leaves the baseline grid at #${id} (${lines.toFixed(2)} lines down)`)

  // 3 · Indent: one rule for every paragraph of the prose; what has a mark of its own goes without it
  for (const id of ['opening', 'second', 'after-small', 'after-large', 'after-both', 'after-quote', 'after-letter']) check(near(dom.indent[id], 1.5), `${kind}: #${id} must be indented 1.5em, got ${dom.indent[id].toFixed(2)}em`)
  for (const id of ['with-letter', 'number', 'quoted', 'item']) check(near(dom.indent[id], 0), `${kind}: #${id} must not be indented, got ${dom.indent[id].toFixed(2)}em`)
}

r.finish('subheadings with air and on the grid, every paragraph indented, in book and magazine')
