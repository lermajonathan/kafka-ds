import { useEffect, useState } from 'react'
import { defaultReadingPreferences, Prose, ReadingSettings, readingStyle, type ReadingPreferences } from '../src/components'
import type { Example } from './types'

function Demo() {
  const [prefs, setPrefs] = useState<ReadingPreferences>(defaultReadingPreferences)
  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,20rem)_1fr]">
      <ReadingSettings value={prefs} onChange={setPrefs} showTheme={false} />
      <Prose style={readingStyle(prefs)} data-testid="sample" aria-label="Texto de muestra" role="region">
        <p>La luz de la tarde entraba por la ventana y se quedaba en la mesa, como si también ella esperara el comienzo de la clase.</p>
      </Prose>
    </div>
  )
}

function Contraste() {
  const [prefs, setPrefs] = useState<ReadingPreferences>(defaultReadingPreferences)
  useEffect(() => {
    const root = document.documentElement
    if (!prefs.contrast) return
    if (prefs.contrast === 'system') root.removeAttribute('data-contrast')
    else root.setAttribute('data-contrast', prefs.contrast)
  }, [prefs.contrast])
  return <div className="max-w-xs"><ReadingSettings aria-label="Ajustes con contraste" value={prefs} onChange={setPrefs} showTheme={false} showContrast /></div>
}

export const examples: Example[] = [
  {
    id: 'controlled',
    title: 'Controlled panel',
    description: 'The panel reports a `ReadingPreferences` object; `readingStyle(prefs)` turns it into the CSS variables that `Prose` reads. Save the object in your own storage if you want it to persist.',
    render: () => <Demo />,
  },
  {
    id: 'contrast',
    title: 'With contrast',
    description: '`showContrast` adds the contrast group. "Automático" needs nothing from you: the tokens follow the device. For the other two, set `data-contrast` on `<html>` to `normal` or `more`, or let `ThemeProvider` do it.',
    render: () => <Contraste />,
  },
]
