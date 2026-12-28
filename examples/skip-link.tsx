import { Link, SkipLink } from '../src/components'
import type { Example } from './types'

export const examples: Example[] = [
  {
    id: 'default',
    title: 'The first link of the page',
    description: 'Put it before the menu. Press Tab to see it: it appears at the top corner of the window, and Enter takes the focus to the text.',
    render: () => (
      <div>
        <SkipLink href="#texto-del-ejemplo" />
        <nav aria-label="Menú del ejemplo">
          <ul className="m-0 flex list-none gap-4 p-0">
            <li><Link href="#revista">Revista</Link></li>
            <li><Link href="#talleres">Talleres</Link></li>
          </ul>
        </nav>
        <div id="texto-del-ejemplo" tabIndex={-1} className="kafka-focus mt-4">El texto empieza aquí.</div>
      </div>
    ),
  },
]
