/* Kafka · VisuallyHidden */
import { type HTMLAttributes } from 'react'
import { cx } from './shared'

export interface VisuallyHiddenProps extends HTMLAttributes<HTMLElement> {
  /** The element it renders. `div` when it holds block content, such as a heading. */
  as?: 'span' | 'div'
}

/** Text that only screen readers say: the word that a number, an icon or a colour leaves out. If everyone needs it, show it. */
export function VisuallyHidden({ as: Tag = 'span', className, ...rest }: VisuallyHiddenProps) {
  return <Tag className={cx('sr-only', className)} {...rest} />
}
