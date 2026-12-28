/* Kafka · SearchField */
import { useId, useImperativeHandle, useRef, useState, type InputHTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { IconClose, IconSearch } from '../icons'
import { inputClass } from './input'
import { useLabels } from './labels'
import { cx, focus } from './shared'

export interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'value' | 'defaultValue' | 'onChange'> {
  ref?: Ref<HTMLInputElement>
  /** What is searched ("Buscar en el archivo"). Shown above the field unless `hideLabel`. */
  label: string
  /** Keeps the label for screen readers only. The magnifier alone tells sighted readers what the field is, so use it only where the page leaves no doubt about what is searched. */
  hideLabel?: boolean
  /** The text of the search, when your state holds it. */
  value?: string
  defaultValue?: string
  /** Called with the text on every key, and with an empty string when it is cleared. */
  onValueChange?: (value: string) => void
  /** What the search found ("3 textos encontrados"). Shown under the field and announced politely when it changes. */
  status?: ReactNode
}

/** A search box with its own label, a magnifier, a button that clears it and a line that says what was found. Escape clears it too. It only reports the text: filtering is yours. */
export function SearchField({ label, hideLabel = false, value, defaultValue = '', onValueChange, status, id, className, onKeyDown, 'aria-describedby': describedBy, ref, ...rest }: SearchFieldProps) {
  const labels = useLabels()
  const uid = useId()
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => input.current as HTMLInputElement)
  const [inner, setInner] = useState(defaultValue)
  const text = value ?? inner
  const inputId = id ?? `${uid}-input`
  const change = (next: string) => {
    if (value === undefined) setInner(next)
    onValueChange?.(next)
  }
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e)
    // Escape clears first; with nothing to clear it goes on to whatever holds the field, such as a dialog that closes.
    if (e.defaultPrevented || e.key !== 'Escape' || !text) return
    e.preventDefault()
    e.stopPropagation()
    change('')
  }
  return (
    <div className={cx('flex flex-col gap-(--kafka-field-gap)', className)}>
      <label htmlFor={inputId} className={hideLabel ? 'sr-only' : 'kafka-type-field-label-type text-(--kafka-field-label)'}>{label}</label>
      <div className="relative">
        <IconSearch aria-hidden="true" className="pointer-events-none absolute top-1/2 left-(--kafka-input-padding-x) size-(--kafka-input-icon-size) -translate-y-1/2 text-(--kafka-search-field-icon)" />
        <input
          ref={input}
          id={inputId}
          type="search"
          autoComplete="off"
          value={text}
          onChange={(e) => change(e.target.value)}
          onKeyDown={onKey}
          aria-describedby={[describedBy, status ? `${uid}-status` : null].filter(Boolean).join(' ') || undefined}
          className={cx(inputClass, 'kafka-search-input appearance-none pr-(--kafka-search-field-clear-size) pl-[calc(var(--kafka-input-padding-x)+var(--kafka-input-icon-size)+var(--kafka-input-icon-gap))]')}
          {...rest}
        />
        {text && !rest.disabled && !rest.readOnly && (
          <button
            type="button"
            aria-label={labels.clearSearch}
            onClick={() => { change(''); input.current?.focus() }}
            className={cx(focus, 'absolute top-1/2 right-0 grid size-(--kafka-search-field-clear-size) -translate-y-1/2 cursor-pointer place-items-center rounded-(--kafka-search-field-clear-radius) text-(--kafka-search-field-clear-fg) hover:bg-(--kafka-search-field-clear-hover-bg)')}
          >
            <IconClose aria-hidden="true" className="size-(--kafka-input-icon-size)" />
          </button>
        )}
      </div>
      <p id={`${uid}-status`} role="status" className="kafka-type-search-field-status-type m-0 text-(--kafka-search-field-status) empty:sr-only">{status}</p>
    </div>
  )
}
