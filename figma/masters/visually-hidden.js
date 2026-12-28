const S = 'Semantic/'
// Nothing to see on screen, so the master shows both sides: what is seen, and what a screen reader says, with the hidden words framed.
const hidden = (text) => ({ frame: true, name: 'VisuallyHidden', dir: 'HORIZONTAL', px: 6, radius: S + 'radius/tile', stroke: S + 'color/border/brand', sw: 1, children: [{ text, style: 'UI/Label', fill: S + 'color/fg/brand' }] })
const card = (view, caption, kids) => ({ name: 'View=' + view, dir: 'VERTICAL', gap: 12, p: 24, width: 360, radius: S + 'radius/card', fill: S + 'color/bg/surface', stroke: S + 'color/border/default', sw: 1, children: [
  { text: caption, style: 'UI/Caption', fill: S + 'color/fg/muted' }, { frame: true, name: 'Content', dir: 'HORIZONTAL', align: 'CENTER', gap: 8, minHeight: 28, children: kids }] })
const label = { text: 'Notas', style: 'UI/Label', fill: S + 'color/fg/default' }
const comps = [
  await H.comp(card('Seen', 'Lo que se ve', [label, { inst: 'CountBadge', variant: 'Tone=Neutral, Count=Single' }]), host),
  await H.comp(card('Heard', 'Lo que dice el lector de pantalla', [label, hidden('3 sin leer')]), host)]
for (const c of comps) for (const n of c.findAll((x) => x.name === 'VisuallyHidden')) n.dashPattern = [4, 3]
return [H.variants(comps, 'VisuallyHidden', host)]
