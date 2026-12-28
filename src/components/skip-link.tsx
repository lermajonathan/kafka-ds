/* Kafka · SkipLink */
import { type AnchorHTMLAttributes } from 'react'
import { useLabels } from './labels'
import { cx, focus } from './shared'

export interface SkipLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Where the content starts: `#` and the id of the `<main>`. Give that element `tabIndex={-1}` so it can take the focus. */
  href: string
}

/** The first link of the page: it takes keyboard readers past the menu to the text. Nobody else sees it, because it only appears when it has the focus. */
export function SkipLink({ className, children, ...rest }: SkipLinkProps) {
  const labels = useLabels()
  return (
    <a
      className={cx(
        focus,
        'kafka-skip-link kafka-type-skip-link-type fixed top-(--kafka-skip-link-offset) left-(--kafka-skip-link-offset) z-(--kafka-skip-link-z) inline-flex min-h-(--kafka-skip-link-min-height) items-center rounded-(--kafka-skip-link-radius) bg-(--kafka-skip-link-bg) px-(--kafka-skip-link-padding-x) text-(--kafka-skip-link-fg) no-underline',
        className,
      )}
      {...rest}
    >
      {children ?? labels.skipToContent}
    </a>
  )
}
