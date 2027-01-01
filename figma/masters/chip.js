const C = 'Components/chip/'
const comps = []
const SIZES = [['Md', 44, 'min-height', 'padding-x', 'padding-y'], ['Sm', 32, 'min-height-sm', 'padding-x-sm', 'padding-y-sm']]
const STATES = [['State=Default', 'bg', 'fg', true], ['State=Hover', 'bg-hover', 'fg', true], ['State=Selected', 'selected-bg', 'selected-fg', false]]
for (const [size, height, minHeight, px, py] of SIZES) for (const [state, bg, fg, stroke] of STATES) {
  comps.push(await H.comp({ name: 'Size=' + size + ', ' + state, dir: 'HORIZONTAL', align: 'CENTER', justify: 'CENTER', px: C + px, py: C + py, radius: C + 'radius', minHeight: height, minHeightVar: C + minHeight, fill: C + bg, stroke: stroke ? C + 'border' : null, sw: 1, children: [{ text: 'Poesía', style: 'UI/Label', fill: C + fg }] }, host))
}
return [H.variants(comps, 'Chip', host)]
