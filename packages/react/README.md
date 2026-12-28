# @kafka-ds/react

Componentes React de [Kafka](https://github.com/lermajonathan/kafka-ds), el sistema de diseño para la literatura en pantalla. Accesibles (WCAG 2.2 AA), manejados por tokens, con modo oscuro y alto contraste.

```bash
npm install @kafka-ds/react react react-dom
```

```tsx
import '@kafka-ds/react/styles.css'            // sin Tailwind
import { Button, KafkaProvider, labelsEs } from '@kafka-ds/react'

<KafkaProvider labels={labelsEs}>
  <Button>Inscribirme</Button>
</KafkaProvider>
```

¿Ya usas Tailwind v4? En tu hoja de estilos, después de `@import "tailwindcss";`:

```css
@import '@kafka-ds/react/tailwind.css';
```

¿Otra voz tipográfica? El set Fraunces (Fraunces, Inter y Geist Mono, libres) es opcional:

```tsx
import '@kafka-ds/react/styles.css'
import '@kafka-ds/react/font-sets/fraunces.css'

<html data-kafka-font-set="fraunces">
```

¿Trabajas con un agente de código? Dale la referencia completa: [llms-full.txt](https://kafka-ds.jonathanlerma.com/llms-full.txt).

Los íconos son una selección de [Phosphor](https://phosphoricons.com) (1.000+ íconos); cualquier ícono de Phosphor funciona donde un componente recibe `Icon`.

MIT © Jonathan Lerma.
