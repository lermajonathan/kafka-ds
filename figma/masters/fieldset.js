const F = 'Components/fieldset/'
const D = 'Components/field/'
const I = 'Components/input/'
const field = (label, value, width, empty) => ({ frame: true, name: 'Field', dir: 'VERTICAL', gap: D + 'gap', width, children: [
  { text: label, style: 'UI/Label', fill: D + 'label' },
  { frame: true, name: 'Control', dir: 'HORIZONTAL', align: 'CENTER', width, px: I + 'padding-x', py: I + 'padding-y', radius: I + 'radius', minHeight: 44, minHeightVar: I + 'min-height', fill: I + 'bg', stroke: I + 'border', sw: 1, swvar: I + 'border-width', children: [{ text: value, style: 'UI/Input', fill: I + (empty ? 'placeholder' : 'fg') }] }] })
const header = (legend, hint) => ({ frame: true, name: 'Legend', dir: 'VERTICAL', gap: F + 'header-gap', children: [{ text: legend, style: 'Reading/Heading SM', fill: F + 'legend' }, ...(hint ? [{ text: hint, style: 'UI/Caption', fill: F + 'hint' }] : [])] })
const comps = [
  await H.comp({ name: 'State=Hint', dir: 'VERTICAL', gap: F + 'gap', width: 440, children: [
    header('Dirección de envío', 'Para enviarte el libro impreso.'),
    field('Calle y número', 'Calle 10 # 4-28', 440),
    { frame: true, name: 'Row', dir: 'HORIZONTAL', gap: F + 'gap', children: [field('Ciudad', 'Cali', 210), field('Código postal', '760044', 210)] }] }, host),
  await H.comp({ name: 'State=Error', dir: 'VERTICAL', gap: F + 'gap', width: 440, children: [
    header('Cómo te avisamos', null),
    field('Correo (opcional)', 'Sin escribir', 440, true), field('Teléfono (opcional)', 'Sin escribir', 440, true),
    { frame: true, name: 'Error', dir: 'HORIZONTAL', gap: D + 'gap', width: 440, children: [{ icon: 'Danger', size: 16, fill: D + 'error' }, { text: 'Escribe un correo o un teléfono para confirmarte el cupo.', style: 'UI/Caption', fill: D + 'error', fillWidth: true }] }] }, host)]
return [H.variants(comps, 'Fieldset', host)]
