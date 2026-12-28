const S = 'Components/skip-link/'
// It only exists on screen while it has the focus, so both states are the focused one: alone, and at its corner of the page.
const link = { name: 'State=Focused', dir: 'HORIZONTAL', align: 'CENTER', px: S + 'padding-x', minHeight: 44, minHeightVar: S + 'min-height', radius: S + 'radius', fill: S + 'bg', children: [{ text: 'Saltar al contenido', style: 'UI/Button', fill: S + 'fg' }] }
const alone = await H.comp(link, host)
const page = await H.comp({ name: 'State=In the page', dir: 'VERTICAL', gap: 20, p: S + 'offset', width: 480, radius: 'Semantic/radius/card', fill: 'Semantic/color/bg/surface', stroke: 'Semantic/color/border/default', sw: 1, children: [
  { frame: true, ...link, name: 'SkipLink' },
  { text: 'Revista   Talleres   Biblioteca', style: 'UI/Label', fill: 'Semantic/color/fg/muted' },
  { text: 'El texto empieza aquí.', style: 'Reading/Body', fill: 'Semantic/color/fg/default' }] }, host)
return [H.variants([alone, page], 'SkipLink', host)]
