import { Table } from '../src/components'
import type { Example } from './types'

const SESIONES = [
  { id: '1', tema: 'El comienzo', lectura: 'Cervantes', paginas: 12 },
  { id: '2', tema: 'La voz que cuenta', lectura: 'Bécquer', paginas: 8 },
  { id: '3', tema: 'El verso y la pausa', lectura: 'Rubén Darío', paginas: 10 },
  { id: '4', tema: 'El cierre', lectura: 'Texto propio', paginas: 4 },
]
const EDICIONES = [
  { id: 'a', edicion: 'Primera', ano: 1867, ciudad: 'Bogotá', formato: 'Rústica', paginas: 304, ejemplares: '800' },
  { id: 'b', edicion: 'Segunda', ano: 1869, ciudad: 'Bogotá', formato: 'Tapa dura', paginas: 312, ejemplares: '1.200' },
  { id: 'c', edicion: 'Ilustrada', ano: 1889, ciudad: 'Barcelona', formato: 'Tapa dura', paginas: 416, ejemplares: '2.000' },
]

export const examples: Example[] = [
  {
    id: 'programme',
    title: 'A programme',
    description: 'The first column names each row, and the figures line up at the end. The gold edge marks where the table begins.',
    render: () => (
      <div className="max-w-xl">
        <Table
          caption="Sesiones del taller"
          columns={[
            { key: 'tema', header: 'Tema', width: '48%' },
            { key: 'lectura', header: 'Lectura', width: '30%' },
            { key: 'paginas', header: 'Páginas', align: 'end' },
          ]}
          rows={SESIONES}
        />
      </div>
    ),
  },
  {
    id: 'narrow',
    title: 'More columns than fit',
    description: 'With `minWidth` the columns keep a readable width and the table scrolls inside its own box. The box takes keyboard focus only while there is something to scroll, so the arrow keys can move it.',
    render: () => (
      <div className="max-w-sm">
        <Table
          caption="Ediciones de la novela"
          minWidth="42rem"
          columns={[
            { key: 'edicion', header: 'Edición' },
            { key: 'ano', header: 'Año', align: 'end' },
            { key: 'ciudad', header: 'Ciudad' },
            { key: 'formato', header: 'Formato' },
            { key: 'paginas', header: 'Páginas', align: 'end' },
            { key: 'ejemplares', header: 'Ejemplares', align: 'end' },
          ]}
          rows={EDICIONES}
        />
      </div>
    ),
  },
]
