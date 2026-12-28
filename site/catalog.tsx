// The catalogue: every component on one page, by family, with the real component in miniature. The home shows a sample of it and
// each component's page keeps the same list of families beside it, so there is one place to look and one way back.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import data, { exampleLoaders } from 'virtual:kafka-site'
import { CaretDown } from '@phosphor-icons/react'
import { SearchField } from '../src/components'
import type { Example } from '../examples/types'
import { href, paramsOf, rememberScroll, replaceParams } from './router'
import { byReaderOrder, familyName } from './names'
import { slug } from './doc'
import { PageHead } from './inner'
import { byId } from './parts'

export const families = byReaderOrder(data.families).map((f) => ({ ...f, es: familyName(f.name), slug: slug(familyName(f.name)) }))
export type Family = (typeof families)[number]
export const familyHref = (f: Family | null) => href('components') + (f ? `?familia=${f.slug}` : '')

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** A miniature of the component's first example: the real thing, inert. It shrinks to fit, never below half its size; what is still taller shows its top. */
export function Thumb({ id }: { id: string }) {
  const frame = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [examples, setExamples] = useState<Example[] | null>(null)
  const [near, setNear] = useState(typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const el = frame.current
    if (!el || near) return
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { setNear(true); io.disconnect() } }, { rootMargin: '300px' })
    io.observe(el)
    return () => io.disconnect()
  }, [near])

  useEffect(() => {
    if (!near) return
    let live = true
    exampleLoaders[id]?.().then((list) => live && setExamples(list), () => {})
    return () => { live = false }
  }, [near, id])

  useLayoutEffect(() => {
    const box = frame.current, node = inner.current
    if (!box || !node || !examples) return
    const fit = () => {
      if (!node.offsetWidth || !node.offsetHeight) return
      const k = Math.max(0.5, Math.min(1, (box.clientWidth - 28) / node.offsetWidth, (box.clientHeight - 28) / node.offsetHeight))
      node.style.setProperty('--k', k.toFixed(3))
      node.toggleAttribute('data-top', node.offsetHeight * k > box.clientHeight - 20)
    }
    fit()
    document.fonts?.ready.then(fit)
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(fit)
    ro.observe(box); ro.observe(node)
    return () => ro.disconnect()
  }, [examples])

  return (
    <div ref={frame} data-thumb aria-hidden="true" inert className="c-thumb">
      <div ref={inner} className="c-fit">{examples?.[0]?.render()}</div>
    </div>
  )
}

/** One component: its miniature, its name and what it is for. The whole card is the link. */
export function Card({ id }: { id: string }) {
  const c = byId.get(id)!
  return (
    <article className="c-card">
      <Thumb id={id} />
      <div className="c-card-text">
        <h3><a href={href(c.path)} onClick={rememberScroll}>{c.name}</a></h3>
        <p>{c.summary}</p>
      </div>
    </article>
  )
}

/** The column on the left. On a phone it folds under a button that says what it holds. */
export function Rail({ label, title, closed, children, top }: { label: string; title: string; closed: string; children: ReactNode; top?: ReactNode }) {
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [closed])
  return (
    <nav aria-label={label} className="c-rail" data-open={open ? '' : undefined}>
      <button type="button" className="c-btn c-rail-toggle" aria-expanded={open} onClick={() => setOpen(!open)}><span>{closed}</span><CaretDown aria-hidden="true" size={18} /></button>
      <div className="c-rail-body">
        {top}
        <p className="l-mono l-muted">{title}</p>
        {children}
      </div>
    </nav>
  )
}

export function CatalogPage() {
  const read = () => { const p = paramsOf(location.hash); return { q: p.get('q') ?? '', fam: families.find((f) => f.slug === p.get('familia')) ?? null } }
  const [{ q, fam }, setState] = useState(read)
  // The filter lives in the address, so a component's page can lead back to it and it can be shared.
  const update = (next: { q: string; fam: Family | null }) => { setState(next); replaceParams({ familia: next.fam?.slug ?? '', q: next.q.trim() }) }
  useEffect(() => {
    const on = () => setState(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const shown = useMemo(() => {
    const needle = fold(q.trim())
    return families
      .filter((f) => fam === null || f.name === fam.name)
      .map((f) => ({ ...f, ids: f.ids.filter((id) => { const c = byId.get(id)!; return needle === '' || fold(`${c.name} ${id} ${c.summary} ${f.es}`).includes(needle) }) }))
      .filter((f) => f.ids.length > 0)
  }, [q, fam])
  const n = shown.reduce((sum, f) => sum + f.ids.length, 0)
  const where = fam ? ` en ${fam.es}` : ''
  const total = data.counts.components

  return (
    <div className="landing inner">
      <PageHead crumbs={[{ label: 'Inicio', route: '' }, { label: 'Componentes' }]} title="Componentes" lead={`${total} componentes para leer, escribir e imprimir. Abre uno para ver ejemplos, propiedades y accesibilidad.`} />
      <div className="c-find" role="search">
        <SearchField className="c-search" label="Buscar un componente" hideLabel placeholder="Busca por nombre o por uso" value={q} onValueChange={(v) => update({ q: v, fam })} />
      </div>
      <div className="c-body">
        <Rail label="Familias" title="Familia" closed={`Familia: ${fam?.es ?? 'todas'}`}>
          <ul>
            <li><button type="button" aria-pressed={fam === null} onClick={() => update({ q, fam: null })}><span>Todos</span><span>{total}</span></button></li>
            {families.map((f) => <li key={f.name}><button type="button" aria-pressed={fam?.name === f.name} onClick={() => update({ q, fam: f })}><span>{f.es}</span><span>{f.ids.length}</span></button></li>)}
          </ul>
        </Rail>
        <div className="c-main" data-catalog>
          <p role="status" className="c-status">{n === 0 ? 'Sin resultados. Prueba con otra palabra o con otra familia.' : `${n} ${n === 1 ? 'componente' : 'componentes'}${where}`}</p>
          {shown.map((f) => (
            <section key={f.name} className="c-fam" aria-labelledby={'fam-' + f.slug}>
              <div className="c-fam-head"><h2 id={'fam-' + f.slug}>{f.es}</h2><span>{f.ids.length}</span></div>
              <ul className="c-cards">{f.ids.map((id) => <li key={id}><Card id={id} /></li>)}</ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
