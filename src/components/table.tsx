/* Kafka · Table */
import { useEffect, useId, useRef, useState, type HTMLAttributes, type ReactNode } from 'react'
import { cx } from './shared'

export interface TableColumn<K extends string = string> {
  /** Which value of each row this column shows. */
  key: K
  header: ReactNode
  /** `end` for figures: they line up by their last digit. */
  align?: 'start' | 'end'
  /** Any CSS width ("40%", "12rem"). Without it the content decides. */
  width?: string
}

export interface TableProps<K extends string = string> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What the table is about. Always read by screen readers, and shown above the table unless `hideCaption`. */
  caption: ReactNode
  /** Keeps the caption for screen readers only, when a heading right above already says the same. */
  hideCaption?: boolean
  /** The columns, in order. The first one names each row. */
  columns: ReadonlyArray<TableColumn<K>>
  /** One object per row, with a value for each column key. An empty value stays empty. */
  rows: ReadonlyArray<Partial<Record<K, ReactNode>> & { id?: string }>
  /** Narrowest the table may get before it scrolls sideways, as any CSS width. */
  minWidth?: string
}

/** Short data inside a text or a page: a programme, dates, editions. The first column names the row; figures line up at the end. On a narrow screen it scrolls inside its own box, and the box takes keyboard focus only when there is something to scroll. */
export function Table<K extends string = string>({ caption, hideCaption = false, columns, rows, minWidth, className, ...rest }: TableProps<K>) {
  const uid = useId()
  const box = useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const measure = () => setScrolls(el.scrollWidth > el.clientWidth + 1)
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    if (el.firstElementChild) ro.observe(el.firstElementChild)
    measure()
    return () => ro.disconnect()
  }, [])

  // The outer padding would push the text out of line with the paragraph above, so the first and last cells drop it.
  const cell = 'py-(--kafka-table-padding-y) pe-(--kafka-table-padding-x) align-top last:pe-0'
  const end = (c: TableColumn) => (c.align === 'end' ? 'text-end tabular-nums' : 'text-start')
  return (
    <div
      ref={box}
      {...(scrolls ? { role: 'region', 'aria-labelledby': `${uid}-caption`, tabIndex: 0 } : {})}
      className={cx('kafka-focus w-full overflow-x-auto', className)}
      {...rest}
    >
      <table style={{ minWidth }} className="w-full border-separate border-spacing-0 text-(--kafka-table-fg)">
        <caption id={`${uid}-caption`} className={hideCaption ? 'sr-only' : 'kafka-type-table-caption-type pb-(--kafka-table-caption-gap) text-start text-(--kafka-table-caption)'}>
          {caption}
        </caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                style={{ width: c.width }}
                className={cx('kafka-type-table-header-type border-t-(length:--kafka-table-top-border-width) border-t-(--kafka-table-top-border) border-b-(length:--kafka-table-border-width) border-b-(--kafka-table-strong-border) text-(--kafka-table-header-fg)', cell, end(c))}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id ?? i}>
              {columns.map((c, j) => {
                const border = cx('kafka-type-table-cell-type border-b-(length:--kafka-table-border-width)', i === rows.length - 1 ? 'border-b-(--kafka-table-strong-border)' : 'border-b-(--kafka-table-row-border)', cell, end(c))
                return j === 0
                  ? <th key={c.key} scope="row" className={cx(border, 'font-semibold')}>{r[c.key]}</th>
                  : <td key={c.key} className={border}>{r[c.key]}</td>
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
