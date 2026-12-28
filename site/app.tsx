import { lazy, Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { KafkaProvider, SkipLink, ThemeProvider, labelsEs } from '../src/components'
import data from 'virtual:kafka-site'
import { rememberedScroll, useRoute } from './router'
import { Footer, Header } from './chrome'
import { Landing } from './home'
import { ComponentDetail } from './detail'
import { CatalogPage } from './catalog'
import { DocPage, NextBand, NotFound } from './inner'
import { byId, Loading } from './parts'

const AltazorPage = lazy(() => import('./altazor'))
const TypographyPage = lazy(() => import('./typography'))
const TokensPage = lazy(() => import('./tokens'))

const THEME_KEY = 'kafka-site-theme'
const SITE = 'Kafka'

interface Resolved { title: string; node: ReactNode }
function resolve(route: string): Resolved {
  if (route === '') return { title: `${SITE} · Sistema de diseño`, node: <Landing /> }
  if (route === 'components') return { title: `Componentes · ${SITE}`, node: <CatalogPage /> }
  if (route === 'altazor') return { title: `Tema Altazor · ${SITE}`, node: <Suspense fallback={<Loading />}><AltazorPage /></Suspense> }
  if (route === 'typography') return { title: `Tipografía · ${SITE}`, node: <Suspense fallback={<Loading />}><TypographyPage /></Suspense> }
  if (route === 'tokens') return { title: `Tokens · ${SITE}`, node: <Suspense fallback={<Loading />}><TokensPage /></Suspense> }
  let m: RegExpMatchArray | null
  if ((m = route.match(/^components\/([a-z0-9-]+)$/)) && byId.has(m[1]!)) return { title: `${byId.get(m[1]!)!.name} · ${SITE}`, node: <ComponentDetail key={route} id={m[1]!} /> }
  const page = data.pages.find((p) => p.path === route)
  if (page) return { title: `${page.title} · ${SITE}`, node: <DocPage key={route} route={route} eyebrow={route === 'getting-started' ? 'Guía' : 'Referencia'} title={page.title} crumbs={[{ label: 'Inicio', route: '' }, { label: page.title }]} next={route === 'getting-started' ? <NextBand label="Siguiente" title={`Explora los ${data.counts.components} componentes`} to="components" action="Ir al catálogo" /> : undefined} /> }
  return { title: `No encontrada · ${SITE}`, node: <NotFound /> }
}

export function App() {
  const route = useRoute()
  const page = useMemo(() => resolve(route), [route])
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)

  // "/" jumps to the search field from anywhere that is not already a text field, as on most documentation sites.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || t?.closest('input, textarea, select, [contenteditable="true"]')) return
      e.preventDefault()
      document.querySelector<HTMLInputElement>('.search input, .c-find input')?.focus()
    }
    document.addEventListener('keydown', on)
    return () => document.removeEventListener('keydown', on)
  }, [])

  useEffect(() => {
    document.title = page.title
    document.body.dataset.route = route
    if (first.current) { first.current = false; return } // keep the browser's own focus on first load
    main.current?.focus({ preventScroll: true })
    window.scrollTo(0, rememberedScroll()) // the top, unless the reader is going back to a list they had scrolled
  }, [route, page.title])

  return (
    <KafkaProvider labels={labelsEs}>
      <ThemeProvider storageKey={THEME_KEY}>
        <SkipLink href="#contenido" onClick={(e) => { e.preventDefault(); main.current?.focus() }} />
        <Header route={route} />
        <main id="contenido" ref={main} tabIndex={-1} className="content-wide">{page.node}</main>
        <Footer onTop={() => { window.scrollTo({ top: 0 }); main.current?.focus({ preventScroll: true }) }} />
      </ThemeProvider>
    </KafkaProvider>
  )
}
