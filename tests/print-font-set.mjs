// Print with a font set (DDR-KF-020): the three templates, untouched, with data-kafka-font-set on <html>. Checks that the set
// reaches the paper (fonts embedded, head and folio included), that no other face slips in, and that nothing stops fitting.
//   node tests/print-font-set.mjs        (KAFKA_SET_BOOK_OUT, KAFKA_SET_MAGAZINE_OUT, KAFKA_SET_SHEET_OUT keep the PDFs)
import path from 'node:path'
import { checkGeometry, checkTemplateGlyphs, pageMm, renderPdf, reporter, root, withFontSet } from './lib/pdf.mjs'

const r = reporter('Print with the Fraunces set')
const { check } = r
const template = (name) => path.join(root, 'templates/print', `${name}.html`)
const inspect = () => {
  const cs = (q, pseudo) => { const el = document.querySelector(q); return el && getComputedStyle(el, pseudo) }
  const first = (s) => s?.fontFamily.split(',')[0].replace(/["']/g, '')
  const p = cs('.kafka-print__chapter > p:not([class]), .kafka-print__piece-body > p:not([class]), .kafka-print__facts dd')
  const title = cs('.kafka-print h1') ?? cs('.kafka-print h2')
  return {
    text: first(p), size: parseFloat(p.fontSize) * 0.75, leading: parseFloat(p.lineHeight) * 0.75,
    title: first(title), opsz: title.fontVariationSettings,
    heading: first(cs('.kafka-print h2')),
    head: getComputedStyle(document.documentElement).getPropertyValue('--kafka-typography-print-running-head-font-family'),
    dropCap: cs('.kafka-drop-cap', '::first-letter')?.fontVariationSettings,
    quote: first(cs('.kafka-pull-quote blockquote')),
  }
}

const seen = {}
for (const [name, format] of [['book', 'a5'], ['magazine', 'a4'], ['sheet', 'a4']]) {
  const pdf = await renderPdf(withFontSet(template(name), 'fraunces'), { inspect, keepEnv: `KAFKA_SET_${name.toUpperCase()}_OUT` })
  const { dom, pages } = pdf
  seen[name] = pages
  checkGeometry({ check: (ok, m) => check(ok, `${name}: ${m}`) }, pdf, pageMm(format))
  const rows = pdf.fonts().map((f) => f.row)
  check(rows.some((x) => /Fraunces/i.test(x)) && rows.some((x) => /Inter/i.test(x)), `${name}: the PDF must embed Fraunces and Inter, it has ${rows.map((x) => x.split(/\s+/)[0]).join(', ')}`)
  const other = rows.filter((x) => !/Fraunces|Inter|GeistMono|Geist-?Mono/i.test(x))
  check(other.length === 0, `${name}: only the set's fonts may print, found ${other.map((x) => x.split(/\s+/)[0]).join(', ')}`)
  check(dom.text === 'Inter' && Math.abs(dom.size - 10) < 0.05 && Math.abs(dom.leading - 17) < 0.05, `${name}: text must be Inter 10 / 17 pt, got ${dom.text} ${dom.size} / ${dom.leading}`)
  check(dom.title === 'Fraunces' && dom.heading === 'Fraunces', `${name}: titles must be Fraunces, got ${dom.title} and ${dom.heading}`)
  check(/144/.test(dom.opsz), `${name}: the 28 pt title uses the largest optical size, got ${dom.opsz}`)
  check(/Inter|--kafka-font-family-ui/.test(dom.head), `${name}: the running head must read the set's UI face from <html>, got ${dom.head}`)
  if (dom.dropCap !== undefined) check(/144/.test(dom.dropCap), `${name}: the drop cap uses the largest optical size, got ${dom.dropCap}`)
  if (name === 'magazine') check(dom.quote === 'Fraunces', `magazine: the pull quote must be Fraunces, got ${dom.quote}`)
  for (let n = 1; n <= pages; n++) check(pdf.pageText(n).replace(/\s+/g, '').length > 3, `${name}: page ${n} is blank`)
}
check(seen.sheet === 1, `the sheet must still fit on one page, got ${seen.sheet}`)
checkTemplateGlyphs(check, ['book', 'magazine', 'sheet'].map(template), { css: 'src/styles/font-sets/fraunces.css', family: 'Inter' })

r.finish(`book ${seen.book}, magazine ${seen.magazine} and sheet ${seen.sheet} page(s), only Fraunces and Inter embedded`)
