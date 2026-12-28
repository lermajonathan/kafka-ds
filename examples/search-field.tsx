import { useState } from 'react'
import { SearchField } from '../src/components'
import type { Example } from './types'

const TEXTOS = ['Rima LIII, las golondrinas', 'Carta a las golondrinas', 'El vuelo de las golondrinas', 'La biblioteca de noche', 'Cuaderno del río']

function Buscador() {
  const [q, setQ] = useState('golondrinas')
  const found = TEXTOS.filter((t) => t.toLowerCase().includes(q.trim().toLowerCase()))
  const status = !q.trim() ? undefined : found.length === 0 ? 'Ningún texto encontrado' : found.length === 1 ? '1 texto encontrado' : `${found.length} textos encontrados`
  return (
    <div className="flex max-w-sm flex-col gap-4">
      <SearchField label="Buscar en el archivo" placeholder="Título, autor o tema" value={q} onValueChange={setQ} status={status} />
      <ul className="m-0 list-none p-0">{found.map((t) => <li key={t} className="py-1">{t}</li>)}</ul>
    </div>
  )
}

export const examples: Example[] = [
  {
    id: 'default',
    title: 'Search with its result',
    description: 'You filter with `onValueChange` and say what was found in `status`: it shows under the field and screen readers announce it when it changes. The button and Escape clear the search and leave the focus in the field.',
    render: () => <Buscador />,
  },
  {
    id: 'empty',
    title: 'Empty',
    description: 'With nothing written there is no button to clear. The placeholder gives an example of what can be searched; the label says where.',
    render: () => (
      <div className="max-w-sm">
        <SearchField label="Buscar en el catálogo" placeholder="Título, autor o tema" />
      </div>
    ),
  },
]
