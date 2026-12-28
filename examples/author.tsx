import { Author } from '../src/components'
import type { Example } from './types'

export const examples: Example[] = [
  {
    id: 'initials',
    title: 'Initials and role',
    description: 'Without a portrait, the initials stand in.',
    render: () => <Author name="Nora Villalba" role="Tallerista de poesía" />,
  },
  {
    id: 'portrait',
    title: 'Portrait, link and bio',
    description: 'The portrait is decorative: the name beside it carries the meaning.',
    render: () => (
      <div className="max-w-md">
        <Author name="Nora Villalba" role="Tallerista de poesía" image="/avatar.svg" href="#equipo" bio="Escribe poesía y coordina un taller de escritura creativa." />
      </div>
    ),
  },
]
