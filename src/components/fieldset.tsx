/* Kafka · Fieldset */
import { useId, type FieldsetHTMLAttributes, type ReactNode } from 'react'
import { IconDanger } from '../icons'
import { cx } from './shared'

export interface FieldsetProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  /** The question the whole group answers ("Dirección de envío"). Read before the first field of the group. */
  legend: ReactNode
  /** Help for the group, under the legend and read with it. Help for one field goes in that field. */
  hint?: ReactNode
  /** An error of the group as a whole ("Escribe un correo o un teléfono"). The error of one field goes in that field. */
  error?: ReactNode
  /** The fields. `disabled` on the group turns all of them off. */
  children: ReactNode
}

/** Groups the fields that answer one question, with a legend that screen readers say on entering the group. For a set of options use `RadioGroup` or `CheckboxGroup`, which bring their own. */
export function Fieldset({ legend, hint, error, className, children, 'aria-describedby': own, ...rest }: FieldsetProps) {
  const uid = useId()
  const describedBy = [own, hint ? `${uid}-hint` : null, error ? `${uid}-error` : null].filter(Boolean).join(' ') || undefined
  return (
    <fieldset aria-describedby={describedBy} className={cx('m-0 min-w-0 border-0 p-0', className)} {...rest}>
      <legend className="kafka-type-fieldset-legend-type p-0 text-(--kafka-fieldset-legend)">{legend}</legend>
      {hint && <p id={`${uid}-hint`} className="kafka-type-fieldset-hint-type mt-(--kafka-fieldset-header-gap) text-(--kafka-fieldset-hint)">{hint}</p>}
      <div className="mt-(--kafka-fieldset-gap) flex flex-col gap-(--kafka-fieldset-gap)">{children}</div>
      <div aria-live="polite">
        {error && (
          <p id={`${uid}-error`} className="kafka-type-field-error-type mt-(--kafka-fieldset-gap) flex items-start gap-(--kafka-field-gap) text-(--kafka-field-error)">
            <IconDanger aria-hidden="true" className="mt-px size-(--kafka-size-icon-sm) shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>
    </fieldset>
  )
}
