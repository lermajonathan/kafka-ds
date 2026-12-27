// The two font sets, side by side in one stage: the reader switches the set and only the stage changes (the site stays in Literata).
// Loaded on demand: the set's stylesheet comes with the page, and its fonts only when the stage asks for them.
import { useState } from 'react'
import { Button, Card, DropCap, Prose, PullQuote, SegmentedControl, TableOfContents } from '../src/components'
import tokens from '../src/tokens'
import fraunces from '../tokens/font-sets/fraunces.json'
import '../src/styles/font-sets/fraunces.css'
import './typography.css'
import { InnerPage, NextBand } from './inner'
import { href } from './router'

const SECTIONS = [
  { id: 'probar', text: 'Probar los dos sets' },
  { id: 'fuentes', text: 'Qué fuente lleva cada texto' },
  { id: 'activar', text: 'Cómo se activa' },
  { id: 'licencias', text: 'Licencias' },
]

/** Reads a dotted path from plain data ("typography.reading.title"). */
const at = (data: unknown, path: string): unknown => path.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], data)
/** A value of the set: its own, following references to the base tokens. */
const inSet = (path: string): unknown => (at(fraunces, path) as { $value?: unknown } | undefined)?.$value
const follow = (v: unknown): unknown => { const ref = typeof v === 'string' ? v.match(/^\{(.+)\}$/)?.[1] : undefined; return ref ? follow(inSet(ref) ?? at(tokens, ref)) : v }

interface Face { fontFamily: string | readonly string[]; fontWeight: number; fontStyle?: string }
const base = (role: string) => at(tokens, `typography.${role}`) as Face
/** The same role inside the set: what it overrides, over the base; families it does not name follow the display or the reading face. */
const FAMILY: Record<string, string> = { 'reading.title': 'display', 'reading.quote': 'display', 'reading.body': 'reading', 'ui.label': 'ui', 'ui.overline': 'ui' }
const set = (role: string): Face => {
  const own = (inSet(`typography.${role}`) ?? {}) as Record<string, unknown>
  return {
    ...base(role),
    fontFamily: follow(own.fontFamily ?? `{fontFamily.${FAMILY[role]}}`) as readonly string[],
    fontWeight: Number(follow(own.fontWeight) ?? base(role).fontWeight),
  }
}
const describe = (f: Face) => {
  const family = Array.isArray(f.fontFamily) ? String(f.fontFamily[0]) : String(f.fontFamily)
  return `${family === 'system-ui' ? 'Fuente del sistema' : family} ${f.fontStyle === 'italic' ? 'cursiva' : f.fontWeight}`
}
const ROLES = [
  ['Títulos y capitular', 'reading.title'],
  ['Citas y epígrafes', 'reading.quote'],
  ['Texto de lectura y versos', 'reading.body'],
  ['Botones, campos y etiquetas', 'ui.label'],
  ['Etiquetas pequeñas', 'ui.overline'],
] as const
const measures = (read: (path: string) => unknown) => ['min', 'reading', 'max'].map((m) => parseInt(String(read(`measure.${m}`)), 10)).join(' · ') + ' ch'

function Stage({ set: on }: { set: boolean }) {
  return (
    <div className="ty-stage" {...(on ? { 'data-kafka-font-set': 'fraunces' } : {})} data-on={on ? 'fraunces' : 'literata'}>
      <Prose as="article" aria-label="Texto de muestra">
        <div role="heading" aria-level={3} className="kafka-type-reading-title">El hidalgo que leía de noche</div>
        <DropCap>En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo que vivía un hidalgo de los de lanza en astillero, adarga antigua, rocín flaco y galgo corredor.</DropCap>
        <PullQuote attribution="Cuaderno de clase">La puntuación es la respiración del texto.</PullQuote>
      </Prose>
      <div className="ty-side">
        <TableOfContents title="En este cuento" activeId="/typography" items={[{ id: '/typography', label: 'El hidalgo' }, { id: '/typography/', label: 'Las golondrinas' }]} />
        <Card>
          <div role="heading" aria-level={3} className="kafka-type-reading-heading-sm">Taller de poesía</div>
          <p className="ty-note">Diez sesiones para escribir y revisar tus propios poemas.</p>
          <Button block>Inscribirme</Button>
        </Card>
      </div>
    </div>
  )
}

export default function TypographyPage() {
  const [view, setView] = useState<'literata' | 'fraunces'>('fraunces')
  return (
    <InnerPage crumbs={[{ label: 'Inicio', route: '' }, { label: 'Tipografía' }]} eyebrow="Fundamentos" title="Tipografía" headings={SECTIONS}
      lead="Dos sets de fuentes libres que se intercambian sin tocar los componentes, en pantalla y en papel."
      next={<NextBand label="Siguiente" title="Mira todos los tokens del sistema" to="tokens" action="Ir a los tokens" />}>
      <div className="p-doc"><div className="doc">
      <section aria-labelledby="probar">
        <h2 id="probar">Probar los dos sets</h2>
        <p>El control cambia solo el recuadro de abajo. El sitio sigue en Literata.</p>
        <div className="ty-switch"><SegmentedControl label="Set tipográfico" value={view} onChange={setView} options={[{ value: 'literata', label: 'Literata' }, { value: 'fraunces', label: 'Fraunces e Inter' }]} /></div>
        <Stage set={view === 'fraunces'} />
      </section>
      <section aria-labelledby="fuentes">
        <h2 id="fuentes">Qué fuente lleva cada texto</h2>
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Fuente de cada texto en los dos sets">
          <table>
            <thead><tr><th scope="col">Texto</th><th scope="col">Literata</th><th scope="col">Fraunces e Inter</th></tr></thead>
            <tbody>
              {ROLES.map(([label, role]) => <tr key={role}><th scope="row">{label}</th><td>{describe(base(role))}</td><td>{describe(set(role))}</td></tr>)}
              <tr><th scope="row">Ancho de línea</th><td>{measures((p) => at(tokens, p))}</td><td>{measures(inSet)}</td></tr>
            </tbody>
          </table>
        </div>
        <p>Inter es más ancha que Literata, por eso la línea se mide con menos <code>ch</code>: caben casi los mismos caracteres.</p>
      </section>
      <section aria-labelledby="activar">
        <h2 id="activar">Cómo se activa</h2>
        <p>Importa el archivo del set y pon el atributo en la página o en una sección. Se combina con el modo oscuro y con los temas.</p>
        <pre tabIndex={0}><code>{`@import '@kafka-ds/tokens/tokens.css';\n@import '@kafka-ds/tokens/fonts.css';\n@import '@kafka-ds/tokens/font-sets/fraunces.css';`}</code></pre>
        <pre tabIndex={0}><code>{`<html data-kafka-font-set="fraunces">`}</code></pre>
        <p>Si usas los componentes de React, el mismo archivo está en <code>@kafka-ds/react/font-sets/fraunces.css</code>. En papel, el atributo va siempre en <code>&lt;html&gt;</code>, porque de ahí leen la cabeza y el folio.</p>
        <p>Los <a href={href('components/reading-settings')}>ajustes de lectura</a> siguen funcionando: «Con serifa» es Literata y «Sin serifa» es Inter.</p>
      </section>
      <section aria-labelledby="licencias">
        <h2 id="licencias">Licencias</h2>
        <p>Literata, Fraunces, Inter y Geist Mono son libres, con licencia SIL OFL 1.1. Los paquetes incluyen los archivos y ninguna página los pide a un tercero.</p>
      </section>
      </div></div>
    </InnerPage>
  )
}
