// A component's page: the example first, then how to use it. The families stay beside it, open at its own.
import { useMemo, type ReactNode } from 'react'
import data, { exampleLoaders, pageLoaders } from 'virtual:kafka-site'
import { ArrowLeft } from '@phosphor-icons/react'
import { Table } from '../src/components'
import type { Example } from '../examples/types'
import { href } from './router'
import { LiveExample } from './live'
import { propsInSpanish, sectionsOf, splitDetail } from './doc'
import { Card, families, familyHref, Rail, type Family } from './catalog'
import { PageHead } from './inner'
import { Html, LoadFailed, Loading, byId, useActive, useLoaded } from './parts'

function FamilyRail({ id, family }: { id: string; family: Family }) {
  return (
    <Rail label="Familias" title="Familia" closed="Ver otro componente" top={<a className="c-btn c-back" href={familyHref(family)}><ArrowLeft aria-hidden="true" size={18} />Volver al catálogo</a>}>
      <ul>
        <li><a href={familyHref(null)}><span>Todos</span><span>{data.counts.components}</span></a></li>
        {families.map((f) => (
          <li key={f.name}>
            <a href={familyHref(f)} aria-current={f === family ? 'true' : undefined}><span>{f.es}</span><span>{f.ids.length}</span></a>
            {f === family && <ul className="c-sub">{f.ids.map((x) => <li key={x}><a href={href('components/' + x)} aria-current={x === id ? 'page' : undefined}>{byId.get(x)!.name}</a></li>)}</ul>}
          </li>
        ))}
      </ul>
    </Rail>
  )
}

const TABS = [{ id: 'ejemplos', text: 'Ejemplos' }, { id: 'uso', text: 'Uso' }, { id: 'propiedades', text: 'Propiedades' }, { id: 'accesibilidad', text: 'Accesibilidad' }, { id: 'tokens', text: 'Tokens' }]

function Tabs() {
  const { active, choose } = useActive(TABS)
  return (
    <nav aria-label="Secciones" className="c-tabs">
      {TABS.map((h) => <button key={h.id} type="button" aria-current={h.id === active ? 'true' : undefined} onClick={() => choose(h.id)}>{h.text}</button>)}
    </nav>
  )
}

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section className="c-sec" aria-labelledby={id}><h2 id={id}>{title}</h2>{children}</section>
}

/** A token's value, with a chip when it is a colour. Light first; the dark one only when it changes. */
function Value({ light, dark }: { light: string; dark: string }) {
  const one = (v: string) => <span className="c-value">{v.startsWith('#') && <i className="c-chip" style={{ background: v }} aria-hidden="true" />}{v}</span>
  return <>{one(light)}{dark && <><span className="c-value-note">en oscuro</span>{one(dark)}</>}</>
}

export function ComponentDetail({ id }: { id: string }) {
  const c = byId.get(id)!
  const route = 'components/' + id
  const family = families.find((f) => f.ids.includes(id))!
  const at = family.ids.indexOf(id)
  const prev = at > 0 ? byId.get(family.ids[at - 1]!) : undefined
  const next = at < family.ids.length - 1 ? byId.get(family.ids[at + 1]!) : undefined
  const doc = useLoaded(route, pageLoaders[route])
  const ex = useLoaded<Example[]>(id, exampleLoaders[id])
  const parts = useMemo(() => {
    if (doc.value === null) return null
    const { importLine, body } = splitDetail(doc.value.html)
    const s = sectionsOf(body)
    const related = [...(s.get('related') ?? '').matchAll(/<code>([^<]+)<\/code>/g)].map((m) => data.components.find((x) => x.name === m[1])).filter((x) => x !== undefined)
    return { importLine, s, related, tokens: doc.value.tokens }
  }, [doc.value])
  const examples = ex.value

  return (
    <div className="landing inner" data-detail>
      <PageHead crumbs={[{ label: 'Inicio', route: '' }, { label: 'Componentes', route: 'components' }, { label: family.es, route: familyHref(family).slice(2) }, { label: c.name }]} title={c.name} lead={c.summary} />
      <div className="c-body">
        <FamilyRail id={id} family={family} />
        <div className="c-main">
          {doc.failed || ex.failed ? <LoadFailed /> : parts === null || examples === null ? <Loading /> : (
            <>
              {!c.once && examples[0] && <div className="c-hero" data-hero><LiveExample title={examples[0].title}>{examples[0].render()}</LiveExample></div>}
              <pre className="c-code" data-import data-alone={c.once ? '' : undefined} tabIndex={0} aria-label="Cómo se importa"><code>{parts.importLine ?? `import { ${c.name} } from '@kafka-ds/react'`}</code></pre>
              <Tabs />
              <Part id="ejemplos" title="Ejemplos">
                <div className="c-doc">
                  {(parts.s.get('examples') ?? '').split(/<!--live:(\d+)-->/).map((part, i) => {
                    if (i % 2 === 0) return <Html key={i} html={part} />
                    const e = examples[Number(part)]
                    return e ? <LiveExample key={i} title={e.title}>{e.render()}</LiveExample> : null
                  })}
                </div>
              </Part>
              <Part id="uso" title="Uso">
                <div className="c-use">
                  <div data-tone="yes"><h3>Cuándo usarlo</h3><Html html={parts.s.get('when to use it') ?? ''} /></div>
                  <div data-tone="no"><h3>Cuándo no</h3><Html html={parts.s.get('when not to') ?? ''} /></div>
                </div>
                {parts.s.has('content') && <div className="c-list"><h3>Contenido</h3><Html html={parts.s.get('content')!} /></div>}
              </Part>
              <Part id="propiedades" title="Propiedades"><div className="c-props"><Html html={propsInSpanish(parts.s.get('props') ?? '')} /></div></Part>
              <Part id="accesibilidad" title="Accesibilidad"><div className="c-list"><Html html={parts.s.get('accessibility') ?? ''} /></div></Part>
              <Part id="tokens" title="Tokens">
                {parts.tokens.length === 0 ? <p>No tiene tokens propios.</p> : (
                  <>
                    <p>Cada token del componente, el semántico del que sale y su valor.</p>
                    <Table
                      className="c-panel"
                      caption={`Tokens de ${c.name}`}
                      hideCaption
                      minWidth="36rem"
                      columns={[{ key: 'token', header: 'Token', width: '36%' }, { key: 'from', header: 'Viene de', width: '34%' }, { key: 'value', header: 'Valor' }]}
                      rows={parts.tokens.map(([name, from, light, dark]) => ({ id: name, token: <code>{name}</code>, from: from && <code>{from}</code>, value: <Value light={light} dark={dark} /> }))}
                    />
                  </>
                )}
              </Part>
              {parts.related.length > 0 && <Part id="relacionados" title="Relacionados"><ul className="c-cards" data-three>{parts.related.map((r) => <li key={r.id}><Card id={r.id} /></li>)}</ul></Part>}
            </>
          )}
          <nav aria-label="Anterior y siguiente" className="c-pager">
            {prev ? <a href={href(prev.path)}><span>Anterior en {family.es}</span>{prev.name}</a> : <span />}
            {next && <a href={href(next.path)} data-next-page><span>Siguiente en {family.es}</span>{next.name}</a>}
          </nav>
        </div>
      </div>
    </div>
  )
}
