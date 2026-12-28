# Primeros pasos

Kafka es un sistema de diseño para la literatura en pantalla: tipografía de lectura primero, interfaz accesible después. Tiene tres piezas que se pueden usar por separado: los **tokens** (variables CSS), los **componentes** de React y el **módulo de impresión**.

> **Estado: 1.1.0.** Los paquetes `@kafka-ds/tokens`, `@kafka-ds/react` y `@kafka-ds/theme-altazor` están en npm. También puedes usar Kafka desde el repositorio, como se explica abajo.

## Instalar desde npm

```bash
npm install @kafka-ds/react @kafka-ds/tokens
```

## 1. Pruébalo

Necesitas Node 22 o superior y pnpm 10.

```bash
git clone https://github.com/lermajonathan/kafka-ds.git
cd kafka-ds
pnpm install
pnpm dev
```

`pnpm dev` abre un playground con todos los ejemplos. Añade `?theme=dark` para ver el modo oscuro y `?only=chip` para ver un solo componente.

## 2. Usa los tokens

Los tokens salen como variables CSS con el prefijo `--kafka-`. Usa siempre los semánticos (`bg`, `fg`, `border`…): se adaptan solos al modo claro y al oscuro.

```css
.mi-tarjeta {
  background: var(--kafka-color-bg-surface);
  color: var(--kafka-color-fg-default);
  border-radius: var(--kafka-radius-card);
  box-shadow: var(--kafka-elevation-card);
}
```

El modo oscuro sigue al sistema. Para forzarlo, `<html data-theme="dark">`; para forzar el claro, `data-theme="light"`.

### Alto contraste

Kafka trae un modo de alto contraste, en claro y en oscuro, que sigue al dispositivo del lector (`prefers-contrast: more`). Para pedirlo siempre, `<html data-contrast="more">`; para apagarlo, `data-contrast="normal"`.

Si quieres que el lector lo elija, añade `showContrast` a `ReadingSettings`. `ThemeProvider` guarda la elección y la aplica, y `useTheme()` da `contrast` y `setContrast`.

```tsx
const { mode, setMode, contrast, setContrast } = useTheme()
const [reading, setReading] = useState(defaultReadingPreferences)

<ReadingSettings
  showContrast
  value={{ ...reading, theme: mode, contrast }}
  onChange={(next) => { setReading(next); setMode(next.theme); setContrast(next.contrast ?? 'system') }}
/>
```

Los temas de contraste de Windows también funcionan, sin configurar nada.

### Cambia el set tipográfico

Kafka trae dos sets de fuentes libres. El de fábrica es Literata con la fuente del sistema; el segundo usa Fraunces en los títulos, Inter en el texto y la interfaz, y Geist Mono en las etiquetas pequeñas. Importa su archivo y pon el atributo en la página o en una sección:

```css
@import '@kafka-ds/tokens/tokens.css';
@import '@kafka-ds/tokens/fonts.css';
@import '@kafka-ds/tokens/font-sets/fraunces.css';
```

```html
<html data-kafka-font-set="fraunces">
```

Si usas los componentes de React, importa el mismo archivo desde `@kafka-ds/react/font-sets/fraunces.css`. En papel el atributo va siempre en `<html>`, porque de ahí leen la cabeza y el folio.

Con este set, el texto se lee en Inter. Si ofreces los ajustes de lectura, empieza con `{ ...defaultReadingPreferences, font: 'sans' }` para que el panel marque lo que se ve.

## 3. Usa los componentes

Envuelve la aplicación en `KafkaProvider` (textos de la interfaz) y en `ThemeProvider` (modo claro, oscuro o sistema). Pon `themeInitScript()` en el `<head>` para que la primera pintura ya tenga el tema correcto.

```tsx
import { KafkaProvider, ThemeProvider, ThemeToggle, Button, labelsEs } from '@kafka-ds/react'

export function App() {
  return (
    <KafkaProvider labels={labelsEs}>
      <ThemeProvider>
        <ThemeToggle />
        <Button>Inscribirme</Button>
      </ThemeProvider>
    </KafkaProvider>
  )
}
```

Cada componente tiene su página con cuándo usarlo, ejemplos que funcionan, propiedades, accesibilidad, contenido y tokens.

## 4. Reglas que conviene conocer

- **Tres niveles de tokens.** Los componentes solo leen tokens semánticos, nunca primitivos.
- **Contraste.** Texto de lectura a 7:1, interfaz a 4,5:1 y elementos no textuales a 3:1, en claro y en oscuro. En alto contraste, todo el texto a 7:1 y los elementos no textuales a 4,5:1.
- **El oro no es texto.** Sobre papel mide 1,98:1: va como superficie con texto de tinta, o como texto sobre tinta.
- **Enlaces subrayados.** El color solo nunca distingue un enlace.
- **Objetivo táctil de 44 px** en los controles principales.

## 5. Si trabajas con un agente de código

Dale [`llms-full.txt`](https://kafka-ds.jonathanlerma.com/llms-full.txt): trae las reglas, los componentes con sus propiedades y ejemplos, y los tokens en un solo archivo. Copia también la [skill de Kafka](../skills/kafka/SKILL.md) en tu proyecto, para que busque los nombres antes de escribirlos.

## Siguientes pasos

- Explora los [componentes](components/README.md), agrupados por familia.
- Consulta la [referencia de tokens](tokens.md).
- Lee las [decisiones de diseño](decisions/DDR-KF-004-alcance-v1.md), empezando por el alcance de la 1.0.
- Mira el [roadmap](roadmap.md) para saber qué falta.
