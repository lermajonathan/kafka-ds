// The phone menu: a side panel with the main links. Loaded only when the header is compact, so the home's first load stays under budget.
import type { ReactNode } from 'react'
import { Drawer } from '../src/components'

export default function MenuPanel({ open, onOpenChange, children, version, tools }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode; version: string; tools?: ReactNode }) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} side="end" title="Menú" className="menu-panel">
      <nav className="menu-nav" aria-label="Principal">{children}</nav>
      {tools && <div className="menu-tools">{tools}</div>}
      <p className="menu-version">Kafka v{version}</p>
    </Drawer>
  )
}
