const F = 'Components/field/'
const I = 'Components/input/'
const S = 'Components/search-field/'
const comps = []
for (const [name, text, border, status] of [['State=Empty', null, 'border', null], ['State=Focus', 'golon', 'border-focus', null], ['State=Results', 'golondrinas', 'border', '3 textos encontrados']]) {
  const box = { frame: true, name: 'Control', dir: 'HORIZONTAL', align: 'CENTER', width: 360, pl: I + 'padding-x', pr: text ? 0 : I + 'padding-x', gap: I + 'icon-gap', radius: I + 'radius', minHeight: 44, minHeightVar: I + 'min-height', fill: I + 'bg', stroke: I + border, sw: 1, swvar: I + 'border-width', children: [
    { icon: 'Search', size: 20, fill: S + 'icon' },
    { text: text ?? 'Título, autor o tema', style: 'UI/Input', fill: I + (text ? 'fg' : 'placeholder'), fillWidth: true },
    ...(text ? [{ frame: true, name: 'Clear', dir: 'HORIZONTAL', align: 'CENTER', justify: 'CENTER', width: 44, height: 44, wvar: S + 'clear-size', hvar: S + 'clear-size', radius: S + 'clear-radius', children: [{ icon: 'Close', size: 20, fill: S + 'clear-fg' }] }] : [])] }
  comps.push(await H.comp({ name, dir: 'VERTICAL', gap: F + 'gap', width: 360, children: [{ text: 'Buscar en el archivo', style: 'UI/Label', fill: F + 'label' }, box, ...(status ? [{ text: status, style: 'UI/Caption', fill: S + 'status' }] : [])] }, host))
}
return [H.variants(comps, 'SearchField', host)]
