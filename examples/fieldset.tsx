import { Field, Fieldset, Input } from '../src/components'
import type { Example } from './types'

export const examples: Example[] = [
  {
    id: 'default',
    title: 'Fields that answer one question',
    description: 'The legend is read before the first field, so "Ciudad" is heard as the city of the delivery address.',
    render: () => (
      <div className="max-w-md">
        <Fieldset legend="Dirección de envío" hint="Para enviarte el libro impreso.">
          <Field label="Calle y número"><Input autoComplete="shipping street-address" /></Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Ciudad"><Input autoComplete="shipping address-level2" /></Field>
            <Field label="Código postal"><Input autoComplete="shipping postal-code" inputMode="numeric" /></Field>
          </div>
        </Fieldset>
      </div>
    ),
  },
  {
    id: 'error',
    title: 'An error of the whole group',
    description: 'When no single field is wrong but the group is, the error belongs to the group.',
    render: () => (
      <div className="max-w-md">
        <Fieldset legend="Cómo te avisamos" error="Escribe un correo o un teléfono para confirmarte el cupo.">
          <Field label="Correo" optional><Input type="email" autoComplete="email" /></Field>
          <Field label="Teléfono" optional><Input type="tel" autoComplete="tel" /></Field>
        </Fieldset>
      </div>
    ),
  },
]
