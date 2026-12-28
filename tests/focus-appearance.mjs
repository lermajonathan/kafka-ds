// Focus you can see (WCAG 2.4.7, 1.4.11 and the area of 2.4.13): in every component, in light, dark and high contrast, compare a
// picture of each focused control with one of it unfocused. The pixels that change by 3:1 or more must cover most of a 2 px line
// around it. A ring too close to the page colour, clipped by its container or missing fails, whatever the CSS says.
import { PNG } from 'pngjs'
import { withBrowser, url } from './lib/server.mjs'
import { registry } from '../examples/index.ts'

const TABS = 6
const PAD = 8 // the ring sits 3 px outside the border and is 3 px wide
const MIN_COVER = 0.8
const MODES = [{ theme: 'light' }, { theme: 'dark' }, { theme: 'light', contrast: 'more' }, { theme: 'dark', contrast: 'more' }]
const failures = []
let checked = 0

const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
const changed = (a, b) => {
  const [x, y] = [PNG.sync.read(a), PNG.sync.read(b)]
  const lum = (d, i) => 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2])
  let n = 0
  for (let i = 0; i < x.data.length; i += 4) {
    const [p, q] = [lum(x.data, i), lum(y.data, i)]
    if ((Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05) >= 3) n++
  }
  return n
}

await withBrowser(async (browser) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  for (const mode of MODES) for (const id of Object.keys(registry)) {
    await page.goto(url({ only: id, contrast: 'normal', ...mode }))
    await page.waitForSelector('main')
    const seen = new Set()
    for (let i = 0; i < TABS; i++) {
      await page.keyboard.press('Tab')
      const f = await page.evaluate(async () => {
        // Even with reduced motion a change takes 0.01 ms, so the ring is read two frames later, once it is drawn.
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        const a = document.activeElement
        if (!a || a === document.body || !a.closest('main') || a.tagName === 'IFRAME') return null
        // Past the last control the focus leaves the page and the browser still names it: each one is measured once.
        if (a.measured) return null
        a.measured = true
        // A slider shows its focus on the thumb; a hidden input, on what is drawn next to it or on the box that holds it.
        const thumb = a.matches('input[type=range]')
        const ringed = (e) => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 && s.opacity !== '0' && b.width > 2 && b.height > 2 }
        const around = [a, ...(a.matches('input') ? a.parentElement.querySelectorAll('span') : [])]
        for (let e = a.parentElement; e && !e.matches('main'); e = e.parentElement) around.push(e)
        const shown = (thumb ? null : around.find(ringed)) ?? (a.classList.contains('sr-only') ? a.nextElementSibling : null) ?? a
        const r = shown.getBoundingClientRect()
        const lines = [...shown.getClientRects()].reduce((n, b) => n + 2 * (b.width + b.height), 0) // a link can take two lines
        const side = parseFloat(getComputedStyle(a).getPropertyValue('--kafka-slider-thumb-size')) * 16 || 24
        return {
          what: `${a.tagName.toLowerCase()} "${(a.getAttribute('aria-label') ?? shown.textContent ?? '').trim().slice(0, 30)}"`,
          chain: around.map((e) => { const s = getComputedStyle(e); return `${e.tagName}:${s.outlineStyle}/${s.outlineWidth}/${s.opacity}/${e.matches(':focus-visible')}/${e.matches(':has(:focus-visible)')}` }).join(' '),
          x: r.x, y: r.y, w: r.width, h: r.height, edge: thumb ? 2 * (side + side) : lines,
        }
      })
      if (!f || seen.has(f.what) || f.w < 2 || f.h < 2) continue
      seen.add(f.what)
      const { width, height } = page.viewportSize()
      const x = Math.max(0, Math.floor(f.x - PAD)), y = Math.max(0, Math.floor(f.y - PAD))
      const clip = { x, y, width: Math.min(width, Math.ceil(f.x + f.w + PAD)) - x, height: Math.min(height, Math.ceil(f.y + f.h + PAD)) - y }
      if (clip.width < 4 || clip.height < 4) continue
      const on = await page.screenshot({ clip, animations: 'disabled', caret: 'hide' })
      // Hide only the ring: blurring would also close menus and validate fields, which changes more than the focus.
      const hide = await page.addStyleTag({ content: '*, ::-webkit-slider-thumb { outline: none !important }' })
      const off = await page.screenshot({ clip, animations: 'disabled', caret: 'hide' })
      await hide.evaluate((el) => el.remove())
      const need = Math.round(MIN_COVER * 2 * Math.min(f.edge, 2 * (clip.width + clip.height)))
      const got = changed(on, off)
      checked++
      if (got < need) failures.push(`${mode.theme}${mode.contrast ? ' high contrast' : ''} · ${id}: ${f.what} shows too little focus (${got} px change by 3:1, needs ${need}) ${f.chain}`)
    }
  }
})

if (failures.length) { console.log(failures.map((f) => `  ✗ ${f}`).join('\n')); process.exit(1) }
console.log(`✓ Focus is seen: ${checked} focused controls in ${MODES.length} modes`)
