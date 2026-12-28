// The tokens, to be looked at first and searched after: colour by role on its real background, the scales drawn at size,
// the print pages to scale, the measured contrast and, at the end, every token with its value. All of it comes from the token files.
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import data from 'virtual:kafka-site-tokens'
import { Chip, SearchField, Table } from '../src/components'
import { NextBand, PageHead } from './inner'
import { Rail } from './catalog'
import { useActive } from './parts'

const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
const es = (n: number, digits = 1) => String(Number(n.toFixed(digits))).replace('.', ',')
const px = (rem: string) => es(parseFloat(rem) * (rem.endsWith('rem') ? 16 : 1))
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const SECTIONS = [['color', 'Color'], ['contraste', 'Contraste'], ['paletas', 'Paletas'], ['tipografia', 'Tipografía'], ['espacio', 'Espacio'], ['forma', 'Forma y sombra'], ['impresion', 'Impresión'], ['todos', 'Todos los tokens']].map(([id, text]) => ({ id: id!, text: text! }))

type Kind = 'bg' | 'fg' | 'edge'
const ROLES: { title: string; kind: Kind; rows: [token: string, use: string][] }[] = [
  { title: 'Superficies', kind: 'bg', rows: [
    ['color.bg.page', 'El papel: el fondo de toda la página.'],
    ['color.bg.surface', 'Tarjetas, campos y paneles sobre la página.'],
    ['color.bg.sunken', 'Zonas hundidas, como el fondo de un ejemplo.'],
    ['color.bg.inverse', 'Tinta: opción elegida y botón de contraste.'],
    ['color.bg.brand', 'Oro: botón principal y marca. Lleva texto de tinta.'],
  ] },
  { title: 'Texto', kind: 'fg', rows: [
    ['color.fg.default', 'Texto de lectura y títulos.'],
    ['color.fg.soft', 'Entradas, resúmenes y texto de apoyo.'],
    ['color.fg.muted', 'Metadatos, ayudas y pies.'],
    ['color.fg.link', 'Enlaces, siempre subrayados.'],
    ['color.fg.brand', 'Capitular y etiquetas doradas.'],
  ] },
  { title: 'Bordes', kind: 'edge', rows: [
    ['color.border.default', 'Filos y divisores. Es decorativo, no da información.'],
    ['color.border.strong', 'Contorno de campos y botones.'],
    ['color.border.brand', 'El filo de oro de citas y secciones.'],
    ['color.border.focus', 'El anillo de foco del teclado.'],
  ] },
  { title: 'Estados', kind: 'fg', rows: [
    ['color.status.success.fg', 'Confirmaciones.'],
    ['color.status.warning.fg', 'Avisos que piden atención.'],
    ['color.status.danger.fg', 'Errores y acciones que borran.'],
    ['color.status.info.fg', 'Información neutral.'],
  ] },
]
/** Which text goes on each surface: the one its contrast is measured with. */
const TEXT_ON: Record<string, string> = { 'color.bg.inverse': 'color.fg.inverse', 'color.bg.brand': 'color.fg.on-brand' }

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05) }
const asRatio = (n: number) => `${es(Math.floor(n * 10) / 10)}:1`

function Part({ id, title, lead, children }: { id: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return <section className="c-sec" aria-labelledby={id}><h2 id={id}>{title}</h2>{lead && <p>{lead}</p>}{children}</section>
}

/** One colour role, light on the left and dark on the right, each on the background it is used with. */
function Role({ token, use, kind }: { token: string; use: string; kind: Kind }) {
  const value = data.colors[token]!
  const pair = ([0, 1] as const).map((m) => {
    const bg = kind === 'bg' ? value[m] : data.colors['color.bg.page']![m]
    const fg = kind === 'bg' ? data.colors[TEXT_ON[token] ?? 'color.fg.default']![m] : value[m]
    return { bg, fg, ratio: asRatio(ratio(bg, fg)) }
  })
  const width = token.endsWith('.default') ? 1 : token.endsWith('.focus') ? 3 : 2
  return (
    <li className="c-tok">
      <span className="c-duo" aria-hidden="true">
        {pair.map((p, i) => <span key={i} style={{ background: p.bg, color: p.fg }}>{kind === 'edge' ? <i style={{ border: `${width}px solid ${p.fg}` }} /> : 'Aa'}</span>)}
      </span>
      <code className="c-name">{token}</code>
      <span className="c-tok-use">{use}</span>
      <span className="c-hex">{value[0]} · {value[1]}<strong>{token === 'color.border.default' ? 'sin mínimo' : `${pair[0]!.ratio} · ${pair[1]!.ratio}`}</strong></span>
    </li>
  )
}

const RAMP_ES: Record<string, string> = { paper: 'Papel', ink: 'Tinta', gold: 'Oro', red: 'Rojo', green: 'Verde', amber: 'Ámbar', blue: 'Azul' }

const TYPE: Record<string, [name: string, sample: string]> = {
  'reading.title': ['Título', 'El hidalgo que leía de noche'],
  'reading.heading-lg': ['Encabezado grande', 'Volverán las oscuras golondrinas'],
  'reading.heading-md': ['Encabezado', 'Un jardín en el segundo piso'],
  'reading.heading-sm': ['Encabezado pequeño', 'La luz de las seis'],
  'reading.lead': ['Entrada', 'Un buen comienzo no explica: coloca al lector en una habitación.'],
  'reading.body': ['Cuerpo', 'En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo que vivía un hidalgo.'],
  'reading.quote': ['Cita', 'La puntuación es la respiración del texto.'],
  'reading.footnote': ['Nota', 'Adarga: escudo de cuero, ovalado o en forma de corazón.'],
  'reading.dropcap': ['Capitular', 'E'],
  'ui.label': ['Etiqueta', 'Inscribirme al taller'],
  'ui.button': ['Botón', 'Guardar cambios'],
  'ui.input': ['Campo', 'Título, autor o tema'],
  'ui.caption': ['Pie', 'Actualizado hoy'],
  'ui.overline': ['Rótulo', 'Capítulo primero'],
}
const TYPE_ORDER = Object.keys(TYPE)

const SHADOWS: [string, string][] = [['shadow.sm', 'Tarjetas en reposo'], ['shadow.md', 'Tarjeta al pasar'], ['shadow.lg', 'Menús, modales y avisos'], ['shadow.glow', 'Botón de oro y tarjeta VIP']]
const PAGE_ES: Record<string, string> = { book: 'Libro', magazine: 'Revista', sheet: 'Ficha' }

/** A print page to scale, with its text box and its baseline rules. */
function PrintPage({ p }: { p: (typeof data.pages)[number] }) {
  const mm = (n: number) => `calc(${n} * var(--mm))`
  const same = p.top === p.bottom && p.top === p.inner && p.top === p.outer
  return (
    <figure className="c-page">
      <div aria-hidden="true" className="c-page-sheet" style={{ width: mm(p.width), height: mm(p.height), padding: `${mm(p.top)} ${mm(p.outer)} ${mm(p.bottom)} ${mm(p.inner)}` }}><div /></div>
      <figcaption><strong>{PAGE_ES[p.kind]}</strong>{p.width} × {p.height} mm<br />{same ? `márgenes de ${p.top} mm` : `arriba ${p.top}, abajo ${p.bottom}, lomo ${p.inner}, fuera ${p.outer} mm`}</figcaption>
    </figure>
  )
}

const LEVELS = ['Primitivo', 'Semántico', 'De componente'] as const
const PLURAL = ['Primitivos', 'Semánticos', 'De componente'] as const
const STEP = 20

function More({ left, onMore }: { left: number; onMore: () => void }) {
  return left > 0 ? <div className="c-more"><button type="button" className="c-btn" onClick={onMore}>Mostrar {Math.min(STEP, left)} más</button></div> : null
}

/** The pairs the system promises, with what each one measures. A figure under its minimum would stop the build. */
function Contrast() {
  const [max, setMax] = useState(10)
  const cell = (n: number) => `${es(n)}:1`
  return (
    <div className="c-panel">
      <Table
        caption="Contraste medido de cada par"
        hideCaption
        minWidth="46rem"
        columns={[{ key: 'pair', header: 'Par', width: '40%' }, { key: 'min', header: 'Mínimo', align: 'end' }, { key: 'light', header: 'Claro', align: 'end' }, { key: 'dark', header: 'Oscuro', align: 'end' }, { key: 'high', header: 'Alto, claro', align: 'end' }, { key: 'highDark', header: 'Alto, oscuro', align: 'end' }]}
        rows={data.contrast.slice(0, max).map(([fg, bg, min, light, dark, high, highDark]) => ({
          id: fg + bg,
          pair: <span className="c-pair"><i style={{ background: `var(--kafka-${bg.replace(/\./g, '-')})`, color: `var(--kafka-${fg.replace(/\./g, '-')})` }} aria-hidden="true">Aa</i><span><code>{fg.replace('color.', '')}</code> sobre <code>{bg.replace('color.', '')}</code></span></span>,
          min: cell(min), light: cell(light), dark: cell(dark), high: cell(high), highDark: cell(highDark),
        }))}
      />
      <More left={data.contrast.length - max} onMore={() => setMax(max + STEP)} />
    </div>
  )
}

function AllTokens() {
  const [q, setQ] = useState('')
  const [level, setLevel] = useState<number | null>(1)
  const [max, setMax] = useState(STEP)
  const list = useMemo(() => {
    const needle = fold(q.trim())
    return data.all.filter((x) => (level === null || x[1] === level) && (needle === '' || fold(`${x[0]} ${x[2]} ${x[3]}`).includes(needle)))
  }, [q, level])
  const shown = list.slice(0, max)
  return (
    <div className="c-panel c-all">
      <SearchField
        className="c-search"
        label="Buscar un token"
        hideLabel
        placeholder="Prueba con «button» o «#d4af37»"
        value={q}
        onValueChange={(v) => { setQ(v); setMax(STEP) }}
        status={list.length === 0 ? 'Sin resultados. Prueba con otra palabra o con otro nivel.' : `Mostrando ${fmt(shown.length)} de ${fmt(list.length)}`}
      />
      <div className="c-filter" role="group" aria-label="Nivel">
        <Chip selected={level === null} onClick={() => { setLevel(null); setMax(STEP) }}>Todos {fmt(data.all.length)}</Chip>
        {PLURAL.map((name, i) => <Chip key={name} selected={level === i} onClick={() => { setLevel(i); setMax(STEP) }}>{name} {fmt(data.counts[i]!)}</Chip>)}
      </div>
      {shown.length > 0 && (
        <Table
          caption="Todos los tokens"
          hideCaption
          minWidth="44rem"
          columns={[{ key: 'name', header: 'Token', width: '36%' }, { key: 'light', header: 'Claro', width: '25%' }, { key: 'dark', header: 'Oscuro', width: '25%' }, { key: 'level', header: 'Nivel' }]}
          rows={shown.map(([name, tier, light, dark]) => ({ id: name, name: <code>{name}</code>, light: <Swatch value={light} />, dark: dark ? <Swatch value={dark} /> : 'igual', level: LEVELS[tier] }))}
        />
      )}
      <More left={list.length - max} onMore={() => setMax(max + STEP)} />
    </div>
  )
}

function Swatch({ value }: { value: string }) {
  return <span className="c-value">{value.startsWith('#') && <i className="c-chip" style={{ background: value }} aria-hidden="true" />}{value}</span>
}

function Toc() {
  const { active, choose } = useActive(SECTIONS)
  const now = SECTIONS.find((s) => s.id === active)?.text
  return (
    <Rail label="En esta página" title="En esta página" closed={now ? `En esta página: ${now}` : 'En esta página'}>
      <ul>{SECTIONS.map((s) => <li key={s.id}><button type="button" aria-current={s.id === active ? 'true' : undefined} onClick={() => choose(s.id)}>{s.text}</button></li>)}</ul>
    </Rail>
  )
}

export default function TokensPage() {
  return (
    <div className="landing inner">
      <PageHead crumbs={[{ label: 'Inicio', route: '' }, { label: 'Tokens' }]} title="Tokens" lead="Las decisiones de Kafka con nombre: color, letra, espacio y papel. Usa los semánticos y el tema cambia solo." />
      <div className="c-body">
        <Toc />
        <div className="c-main">
          <Part id="color" title="Color" lead="Cada muestra va dos veces: a la izquierda en claro y a la derecha en oscuro, sobre su fondo real. El contraste está medido en los dos.">
            {ROLES.map((g) => <div key={g.title} className="c-group"><h3>{g.title}</h3><ul>{g.rows.map(([token, use]) => <Role key={token} token={token} use={use} kind={g.kind} />)}</ul></div>)}
          </Part>
          <Part id="contraste" title="Contraste" lead="El texto de lectura pide 7:1, el de la interfaz 4,5:1 y los bordes que dan información 3:1. En alto contraste cada uno sube un escalón. Cada cifra se mide de nuevo en cada cambio, y si una baja de su mínimo el cambio no se publica.">
            <Contrast />
          </Part>
          <Part id="paletas" title="Paletas" lead="Los valores crudos de los que salen los semánticos. No se usan directamente en un producto.">
            {data.ramps.map(([name, steps]) => (
              <div key={name} className="c-ramp">
                <h3>{RAMP_ES[name]}</h3>
                <ol>{steps.map(([step, hex]) => <li key={step} style={{ background: hex, color: ratio(hex, '#0f0f0e') > ratio(hex, '#fffdf9') ? '#0f0f0e' : '#fffdf9' }}>{step}<span>{hex}</span></li>)}</ol>
              </div>
            ))}
          </Part>
          <Part id="tipografia" title="Tipografía" lead="Cada línea está compuesta con su propio token. El set Fraunces cambia la letra sin cambiar los nombres.">
            <ul className="c-types">
              {[...data.type].sort((x, y) => TYPE_ORDER.indexOf(x.key) - TYPE_ORDER.indexOf(y.key)).map((t) => {
                const [name, sample] = TYPE[t.key] ?? [t.key, 'Volverán las oscuras golondrinas']
                return <li key={t.key} className="c-type"><div><code className="c-name">{t.key}</code><span>{name} · {t.weight} · {px(t.size)} px · interlineado {String(t.leading).replace('.', ',')}</span></div><p className={t.cls}>{sample}</p></li>
              })}
            </ul>
          </Part>
          <Part id="espacio" title="Espacio" lead="La escala de márgenes, rellenos y separaciones, dibujada a su tamaño por cuatro.">
            <ul className="c-spaces">{data.space.map(([name, v]) => <li key={name}><code className="c-name">{name}</code><span>{px(v)} px</span><i style={{ '--w': v } as CSSProperties} aria-hidden="true" /></li>)}</ul>
          </Part>
          <Part id="forma" title="Forma y sombra">
            <ul className="c-tiles">{data.radius.map(([name, v]) => <li key={name}><i style={{ borderRadius: v }} aria-hidden="true" /><code className="c-name">{name}</code><span>{name.endsWith('full') ? 'círculo o píldora' : `${px(v)} px`}</span></li>)}</ul>
            <ul className="c-tiles" data-shadows>{SHADOWS.map(([name, use]) => <li key={name}><i style={{ boxShadow: `var(--kafka-${name.replace('.', '-')})` }} aria-hidden="true" /><code className="c-name">{name}</code><span>{use}</span></li>)}</ul>
          </Part>
          <Part id="impresion" title="Impresión" lead={`Tres plantillas a escala. El recuadro es la caja de texto y todo interlineado es múltiplo de ${data.baseline.replace('.', ',').replace('pt', ' pt')}.`}>
            <div className="c-pages">{data.pages.map((p) => <PrintPage key={p.kind} p={p} />)}</div>
          </Part>
          <Part id="todos" title="Todos los tokens" lead={`Los ${fmt(data.all.length)}, con su valor en claro y en oscuro. Busca por nombre o por valor. En CSS, el nombre va con guiones: --kafka-color-bg-page.`}>
            <AllTokens />
          </Part>
          <NextBand label="Ejemplo" title="Kafka con el tema Altazor" to="altazor" action="Ver el ejemplo" />
        </div>
      </div>
    </div>
  )
}
