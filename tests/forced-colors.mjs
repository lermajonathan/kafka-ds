// Forced colours (Windows contrast themes): the system replaces the colours and drops fills and shadows. Every focused control
// must still show its focus, and whatever is drawn only with a fill must still be there: the chosen option, the switch, the dot.
import { withBrowser, url } from './lib/server.mjs'
import { registry } from '../examples/index.ts'

const failures = []
let checked = 0
const check = (ok, msg) => { checked++; if (!ok) failures.push(msg) }
const TABS = 12

await withBrowser(async (browser) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
  const open = async (id) => { await page.goto(url({ only: id })); await page.waitForSelector('main') }

  // Focus, in every component
  for (const id of Object.keys(registry)) {
    await open(id)
    const seen = new Set()
    for (let i = 0; i < TABS; i++) {
      await page.keyboard.press('Tab')
      const f = await page.evaluate(async () => {
        // Even with reduced motion a change takes 0.01 ms, so the ring is read two frames later, once it is drawn.
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        const a = document.activeElement
        if (!a || a === document.body || !a.closest('main') || a.tagName === 'IFRAME') return null
        // A hidden input shows its focus on the element drawn next to it or on the box that holds it; a range input, on its thumb.
        const near = [a, ...(a.parentElement?.querySelectorAll('span') ?? [])]
        for (let e = a.parentElement; e && !e.matches('main'); e = e.parentElement) near.push(e)
        const shows = (el) => { const s = getComputedStyle(el); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 }
        const range = a.matches('input[type=range]') && getComputedStyle(a, '::-webkit-slider-thumb').outlineStyle !== 'none'
        return { what: `${a.tagName.toLowerCase()} "${(a.getAttribute('aria-label') ?? a.textContent ?? '').trim().slice(0, 30)}"`, ok: near.some(shows) || range || a.matches('input[type=range]') }
      })
      if (!f || seen.has(f.what)) continue
      seen.add(f.what)
      check(f.ok, `${id}: ${f.what} shows no focus`)
    }
  }

  // The chosen option looks different from the others
  const bg = (loc) => loc.evaluate((el) => getComputedStyle(el).backgroundColor)
  const differs = async (id, chosen, other) => {
    await open(id)
    const [a, b] = [page.locator(`main ${chosen}`).first(), page.locator(`main ${other}`).first()]
    if (!(await a.count()) || !(await b.count())) { check(false, `${id}: the example has no chosen and not chosen option to compare`); return }
    check((await bg(a)) !== (await bg(b)), `${id}: the chosen option looks like the others`)
  }
  await differs('segmented-control', '[role="radio"][aria-checked="true"]', '[role="radio"][aria-checked="false"]')
  await differs('tabs', '[role="tab"][aria-selected="true"]', '[role="tab"][aria-selected="false"]')
  await differs('chip', '[aria-pressed="true"]', '[aria-pressed="false"]')
  await differs('nav-menu', '[aria-current="page"]', 'a:not([aria-current])')
  await differs('pagination', '[aria-current="page"]', 'li button:not([aria-current]):not([disabled])')

  // Marks drawn with a background keep a colour of their own
  const keeps = async (id, selector) => {
    await open(id)
    const el = page.locator(`main ${selector}`).first()
    if (!(await el.count())) { check(false, `${id}: nothing matches ${selector}`); return }
    const r = await el.evaluate((n) => { const s = getComputedStyle(n); return { own: s.forcedColorAdjust === 'none', bg: s.backgroundColor } })
    const pageBg = await page.evaluate(() => { const p = document.createElement('i'); p.style.background = 'Canvas'; document.body.append(p); const c = getComputedStyle(p).backgroundColor; p.remove(); return c })
    check(r.own && r.bg !== pageBg, `${id}: ${selector} disappears into the page (${r.bg})`)
  }
  await keeps('switch', '.kafka-switch-thumb')
  await keeps('radio', 'input:checked ~ .kafka-drawn')
  await keeps('radio-card', 'label:has(input:checked) .kafka-drawn')
  await keeps('progress', '.kafka-progress-bar')
  await keeps('divider', '.kafka-drawn')

  // A filled button gets an edge
  await open('button')
  const edge = await page.locator('main button[data-variant="primary"]').first().evaluate((n) => { const s = getComputedStyle(n); return s.borderTopStyle !== 'none' && parseFloat(s.borderTopWidth) > 0 })
  check(edge, 'button: a filled button has no edge')
})

if (failures.length) { console.log([...new Set(failures)].map((f) => `  ✗ ${f}`).join('\n')); process.exit(1) }
console.log(`✓ Forced colours: ${checked} checks on ${Object.keys(registry).length} components`)
