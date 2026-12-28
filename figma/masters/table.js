const T = 'Components/table/'
const COLS = [{ key: 0, header: 'Tema', width: 270 }, { key: 1, header: 'Lectura', width: 170 }, { key: 2, header: 'Páginas', width: 120, end: true }]
const ROWS = [['El comienzo', 'Cervantes', '12'], ['La voz que cuenta', 'Bécquer', '8'], ['El verso y la pausa', 'Rubén Darío', '10'], ['El cierre', 'Texto propio', '4']]
// A cell keeps its side padding only between columns, so the first and the last line up with the text around the table.
const cell = (c, text, style, fill, last) => ({ frame: true, name: c.header, dir: 'HORIZONTAL', justify: c.end ? 'MAX' : 'MIN', width: c.width, py: T + 'padding-y', pl: 0, pr: last ? 0 : T + 'padding-x', children: [{ text, style, fill, fillWidth: true, align: c.end ? 'RIGHT' : 'LEFT' }] })
const row = (name, values, style, fill, border, extra) => ({ frame: true, name, dir: 'HORIZONTAL', width: 560, stroke: T + border, sw: { b: T + 'border-width' }, children: COLS.map((c, i) => cell(c, values[c.key], typeof style === 'function' ? style(i) : style, fill, i === COLS.length - 1)), ...extra })
const comps = []
for (const caption of [true, false]) {
  comps.push(await H.comp({ name: 'Caption=' + (caption ? 'Visible' : 'Hidden'), dir: 'VERTICAL', gap: T + 'caption-gap', width: 560, children: [
    ...(caption ? [{ text: 'Sesiones del taller', style: 'Reading/Heading SM', fill: T + 'caption' }] : []),
    { frame: true, name: 'Table', dir: 'VERTICAL', width: 560, stroke: T + 'top-border', sw: { t: T + 'top-border-width' }, children: [
      row('Header', COLS.map((c) => c.header), 'UI/Label', T + 'header-fg', 'strong-border'),
      ...ROWS.map((r, i) => row('Row', r, (j) => (j === 0 ? 'UI/Button' : 'UI/Input'), T + 'fg', i === ROWS.length - 1 ? 'strong-border' : 'row-border'))] }] }, host))
}
return [H.variants(comps, 'Table', host)]
