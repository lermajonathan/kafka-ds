const T = 'Components/author/'
const avatar = { frame: { name: 'Avatar', dir: 'HORIZONTAL', width: 48, height: 48, wvar: T + 'avatar-size', hvar: T + 'avatar-size', align: 'CENTER', justify: 'CENTER', fill: T + 'avatar-bg', radius: T + 'avatar-radius', children: [{ text: 'NV', style: 'UI/Label', fill: T + 'avatar-fg' }] } }
const byline = { frame: { name: 'Byline', children: [{ text: 'Nora Villalba', style: 'UI/Label', fill: T + 'name', fillW: true }, { text: 'Tallerista de poesía', style: 'UI/Caption', fill: T + 'role', fillW: true }] }, fillW: true }
const a = await H.comp({ name: 'Bio=No', width: 360, dir: 'HORIZONTAL', align: 'CENTER', gap: T + 'gap', children: [avatar, byline] }, host)
const b = await H.comp({ name: 'Bio=Yes', width: 360, gap: T + 'gap', children: [
  { frame: { name: 'Header', dir: 'HORIZONTAL', align: 'CENTER', gap: T + 'gap', children: [avatar, byline] }, fillW: true },
  { text: 'Escribe poesía y coordina un taller de escritura creativa.', style: 'UI/Caption', fill: T + 'bio', fillW: true } ] }, host)
return [H.variants([a, b], 'Author', host)]
