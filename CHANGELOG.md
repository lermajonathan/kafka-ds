# Registro de cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Los paquetes `@kafka-ds/*` comparten versión y siguen [versionado semántico](https://semver.org/lang/es/).

## [Sin publicar]

## [1.1.0] · 27 dic 2026

### Añadido

- **Set tipográfico Fraunces**, opcional: Fraunces en títulos y citas, Inter en texto e interfaz, Geist Mono en etiquetas. Se importa `font-sets/fraunces.css` (en `@kafka-ds/tokens` o `@kafka-ds/react`) y se pone `data-kafka-font-set="fraunces"` en la página o en una sección. Sin el atributo, en pantalla todo sigue igual.
- Token `fontFamily.display`, que leen títulos, citas y capitular.
- Página [Tipografía](https://kafka-ds.jonathanlerma.com/#/typography) en el sitio, para probar los dos sets.

### Cambiado

- **Impresión con más aire, también con Literata:** el cuerpo pasa de 14 a 17 pt de interlineado, la rejilla de 3,5 a 4,25 pt, el libro A5 tiene márgenes más amplios y la revista A4 pasa de 15 a 18 mm arriba. **Un documento que ya imprimes ocupará más páginas:** revisa la paginación antes de reimprimir.
- El tema Altazor lee `fontFamily.display` y pide `@kafka-ds/tokens` 1.1.0.

### Corregido

- Las clases cortas de tipografía (`.kafka-type-reading-body`, `.kafka-type-ui-label`…) no estaban en el CSS publicado, aunque la documentación las usaba. Con ellas recuperan su estilo el título de `ReadingSettings` y el de `Embed`. Las largas siguen funcionando.

## [1.0.0] · 27 oct 2026

Primera versión publicada en npm.

### Paquetes

- `@kafka-ds/tokens`: 1129 tokens en tres capas (primitivos, semánticos y de componente) en CSS, JSON y TypeScript, con Literata autoalojada y el módulo de impresión.
- `@kafka-ds/react`: 70 componentes de React 19 y Tailwind v4, accesibles (WCAG 2.2 AA) y construidos solo con tokens.
- `@kafka-ds/theme-altazor`: tema Altazor, solo CSS, construido sobre Kafka.

### Qué incluye

- **Componentes** de lectura, interfaz esencial, navegación y capas, y retroalimentación y superficies, con textos en español e inglés.
- **Tipografía de lectura:** Literata variable (OFL) incluida en los paquetes; ninguna página la pide a un tercero.
- **Impresión:** plantillas de libro, revista y ficha, con páginas A5, A4 y Carta sobre una rejilla de 3,5 pt.
- **Temas:** claro, oscuro y sistema; un tema se aplica con `data-kafka-theme`.
- **Accesibilidad verificada:** contraste de lectura 7:1, teclado y ARIA en navegador real, axe-core sin violaciones y lectura del árbol de accesibilidad (la que consumen NVDA, JAWS y VoiceOver) en los 70 componentes.
- **Documentación:** sitio con ejemplos en vivo y una página por componente, y la guía de [primeros pasos](docs/getting-started.md).
- **Publicación:** con trusted publishing (OIDC) y procedencia, desde `.github/workflows/release.yml`.
