import { Chip, CountBadge, VisuallyHidden } from '../src/components'
import type { Example } from './types'

export const examples: Example[] = [
  {
    id: 'number',
    title: 'The word a number leaves out',
    description: 'What is seen is "Notas 3". What is heard is "Notas, 3 sin leer".',
    render: () => (
      <Chip>
        Notas<VisuallyHidden>, </VisuallyHidden> <span aria-hidden="true"><CountBadge count={3} /></span><VisuallyHidden>3 sin leer</VisuallyHidden>
      </Chip>
    ),
  },
  {
    id: 'heading',
    title: 'A heading for a region with none',
    description: 'A list whose place on the page already explains it still needs a name in the outline that screen readers move through.',
    render: () => (
      <section aria-labelledby="etiquetas-del-texto">
        <VisuallyHidden as="div"><h4 id="etiquetas-del-texto">Etiquetas del texto</h4></VisuallyHidden>
        <div className="flex gap-2"><Chip>Poesía</Chip><Chip>Siglo XIX</Chip></div>
      </section>
    ),
  },
]
