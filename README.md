# Kafka

[![CI](https://github.com/lermajonathan/kafka-ds/actions/workflows/ci.yml/badge.svg)](https://github.com/lermajonathan/kafka-ds/actions/workflows/ci.yml)
[![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-b8932a.svg)](LICENSE)
[![WCAG 2.2 AA](https://img.shields.io/badge/WCAG-2.2%20AA-b8932a.svg)](#accesibilidad)

Sistema de diseño para la literatura en pantalla: legibilidad, contraste y tipografía editorial pensados para medios digitales, con un módulo para medios impresos. Su primer uso es el sitio de [Altazor Taller de Escritura Creativa](https://altazorescrituracreativa.com), que es un tema de Kafka.

Kafka parte de la arquitectura de [Pance](https://github.com/lermajonathan/pance-ds) (tokens en tres capas, geometría, lista de componentes y controles de calidad) con una identidad propia: papel cálido, tinta y oro, y tipografía de lectura Literata. Desde 1.1.0 hay un segundo set tipográfico, también libre: Fraunces, Inter y Geist Mono.

> **Documentación: [kafka-ds.jonathanlerma.com](https://kafka-ds.jonathanlerma.com/).**

> **Estado: 1.1.0.** Kafka cumple el criterio de «completo» de [DDR-KF-004](docs/decisions/DDR-KF-004-alcance-v1.md) y se publica en npm bajo `@kafka-ds`: `@kafka-ds/tokens`, `@kafka-ds/react` y `@kafka-ds/theme-altazor`. El avance está en el [roadmap](docs/roadmap.md).

## Qué hay hoy

| | Qué | Dónde |
|---|---|---|
| 🎨 | **Tokens**: 1174 en tres niveles (primitivos → semánticos → componentes), formato W3C DTCG, en claro, oscuro y alto contraste | [`tokens/`](tokens) · [referencia](docs/tokens.md) |
| 🔤 | **Sets tipográficos**: Literata de fábrica y Fraunces + Inter + Geist Mono opcional, que se cambian con un atributo | [`tokens/font-sets/`](tokens/font-sets) · [DDR-KF-020](docs/decisions/DDR-KF-020-sets-tipograficos.md) |
| 🖨️ | **Tokens de impresión**: página, sangrado, márgenes, tipografía en puntos y rejilla de líneas base | [`tokens/`](tokens) (`physical.*`, `print.*`) |
| 🧩 | **Librería React**: `@kafka-ds/react`, con 75 componentes terminados según el criterio de «completo»: lectura, UI esencial, navegación y capas, retroalimentación y superficies | [`src/components/`](src/components) · [documentación](docs/components/README.md) |
| 📦 | **Paquetes en npm** (1.1.0): `@kafka-ds/tokens`, `@kafka-ds/react` y `@kafka-ds/theme-altazor`, probados instalándolos en un proyecto nuevo | [`packages/`](packages) |
| 🧪 | **Pruebas**: contraste (más de 350 pares en claro, oscuro y alto contraste), estructura de tokens, lint, teclado y ARIA, foco medido con imágenes, colores forzados, axe-core, ejemplos de la documentación, paquetes y diferencia visual | [`tests/`](tests) |
| 📐 | **Figma**: variables (Primitives, Semantic, Components, Typography), estilos y una página por componente | [Figma Community](https://www.figma.com/community/file/1719526412667723941) · [archivo de trabajo](https://www.figma.com/design/S3WoutgiyT1a5kwahRaKJ2) |
| 📝 | **Decisiones de diseño** (DDR-KF) | [`docs/decisions/`](docs/decisions) |
| 🤖 | **Para agentes de código**: [`llms.txt`](https://kafka-ds.jonathanlerma.com/llms.txt), la referencia completa en [`llms-full.txt`](https://kafka-ds.jonathanlerma.com/llms-full.txt) y una skill para copiar en tu proyecto | [`skills/kafka/`](skills/kafka/SKILL.md) · [DDR-KF-024](docs/decisions/DDR-KF-024-referencia-para-agentes.md) |
| 🌐 | **Sitio de documentación**: componentes con ejemplos vivos, decisiones y tokens (`pnpm run dev:site`) | [`site/`](site) · [DDR-KF-019](docs/decisions/DDR-KF-019-sitio-de-documentacion.md) |

## Instalar

```bash
npm install @kafka-ds/react @kafka-ds/tokens
```

El tema de Altazor es opcional: `npm install @kafka-ds/theme-altazor`. La guía de [primeros pasos](docs/getting-started.md) explica el resto.

## Empezar

```bash
# Node 22+ y pnpm 10
pnpm install
pnpm dev              # playground con todos los ejemplos en http://localhost:5173 (?theme=dark, ?only=button)
pnpm run tokens       # compila tokens/*.json → CSS, tema de Tailwind, clases tipográficas, TypeScript y JSON
pnpm run verify       # compila y pasa todas las pruebas (las mismas que CI)
```

Los tokens salen como variables CSS (`--kafka-*`):

```css
.mi-tarjeta {
  background: var(--kafka-color-bg-surface);
  color: var(--kafka-color-fg-default);
  border-radius: var(--kafka-radius-card);
  box-shadow: var(--kafka-elevation-card);
}
```

El modo oscuro sigue al sistema. Para forzarlo: `<html data-theme="dark">`; para forzar el claro: `data-theme="light"`. El alto contraste también sigue al sistema: `data-contrast="more"` lo pide y `data-contrast="normal"` lo apaga.

## Arquitectura de tokens

```
primitivos   valores en bruto (paper, ink, gold, escalas)        ← solo los leen los demás niveles
semánticos   propósito: bg.surface, fg.link, reading.text…       ← lo que usa el producto
componentes  decisiones por componente: button.primary.bg…       ← lo que lee el código del componente
```

Regla fija: **los componentes no leen colores, sombras, tipografía, radios, movimiento ni capas primitivos**; pasan por un token semántico. Las escalas (espacio, tamaño, ancho de borde, medida, breakpoints) sí se leen directas. La prueba [`tests/structure.mjs`](tests/structure.mjs) lo hace cumplir ([DDR-KF-006](docs/decisions/DDR-KF-006-cimientos-de-tokens.md)).

## Accesibilidad

- Texto de lectura a 7:1 (AAA), texto de interfaz a 4,5:1 y elementos no textuales a 3:1, en claro y en oscuro. Todos los pares se prueban en cada cambio, y axe-core revisa cada ejemplo en dos tamaños y dos temas.
- El oro de marca (`#d4af37`) mide 1,98:1 sobre el papel, así que **nunca** se usa como texto sobre papel: va como superficie con texto de tinta (8,3:1) o como texto sobre tinta.
- **Alto contraste** propio, en claro y en oscuro: el texto sube a 7:1 y los bordes a 4,5:1 ([DDR-KF-021](docs/decisions/DDR-KF-021-alto-contraste.md)). Con los temas de contraste de Windows, el foco y lo elegido se siguen viendo.
- Los enlaces siempre van subrayados; el color solo nunca los distingue.
- Objetivo táctil mínimo de 44 px en controles principales.

## Contribuir

Lee [CONTRIBUTING.md](CONTRIBUTING.md) y [GOVERNANCE.md](GOVERNANCE.md). Kafka es de código abierto, pero toda propuesta que se implementa o se rechaza la aprueba su autor.

## Licencia

[MIT](LICENSE) © Jonathan Lerma.
