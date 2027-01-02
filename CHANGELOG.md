# Registro de cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Los paquetes `@kafka-ds/*` comparten versión y siguen [versionado semántico](https://semver.org/lang/es/).

## [1.2.0] · 1 ene 2027

- **Chip pequeño:** `<Chip size="sm">` mide 32 px, para barras con muchos filtros. El de 44 px sigue siendo el de fábrica. Tokens `chip.min-height-sm`, `chip.padding-x-sm` y `chip.padding-y-sm`.
- **Impresión:** `.kafka-print__blank` agrega una página en blanco, sin cabeza ni folio, para que un capítulo que cae en página par pase a la impar.
- **Impresión, sangría en todos los párrafos:** en libro y revista, el primero también la lleva, tras un título, un subtítulo o una cita. Con capitular sigue sin ella, y una clase tuya con `text-indent: 0` la quita. **Cambia la línea donde termina cada renglón de esos párrafos:** revisa la paginación antes de reimprimir.
- El archivo de Figma está en [Figma Community](https://www.figma.com/community/file/1719526412667723941), y los ejemplos de `Author` y `ProgramCard` usan una persona inventada.
- Corregido: en impresión, los subtítulos `h2` y `h3` quedaban pegados a su párrafo. Ahora tienen aire arriba y abajo, y el texto que sigue vuelve a la rejilla.
- Corregido: el sitio decía que el PDF lleva sangrado y que los capítulos abren siempre en página impar. Sale al tamaño final, y Chrome los abre en la página siguiente.

## [1.1.0] · 28 dic 2026

### Añadido

- **Alto contraste propio**, en claro y en oscuro. Sigue al dispositivo (`prefers-contrast: more`) y se puede fijar con `data-contrast="more"` o `"normal"` en `<html>`. `ReadingSettings` lo ofrece con `showContrast`, y `ThemeProvider` lo guarda (`defaultContrast`, `useTheme().contrast`, `setContrast`).
- **Cinco componentes:** `Table`, `SearchField`, `Fieldset`, `SkipLink` y `VisuallyHidden`. Ya son 75.
- **Temas de contraste de Windows** (colores forzados): el foco, la opción elegida, el interruptor y el progreso se siguen viendo.
- **Referencia para agentes de código:** [`llms.txt`](https://kafka-ds.jonathanlerma.com/llms.txt), [`llms-full.txt`](https://kafka-ds.jonathanlerma.com/llms-full.txt) y la skill de `skills/kafka/`.
- Textos nuevos en `labelsEs` y `labelsEn`: contraste, borrar la búsqueda y saltar al contenido.
- **Set tipográfico Fraunces**, opcional: Fraunces en títulos y citas, Inter en texto e interfaz, Geist Mono en etiquetas. Se importa `font-sets/fraunces.css` (en `@kafka-ds/tokens` o `@kafka-ds/react`) y se pone `data-kafka-font-set="fraunces"` en la página o en una sección. Sin el atributo, en pantalla todo sigue igual.
- Token `fontFamily.display`, que leen títulos, citas y capitular.
- En el sitio, página [Tipografía](https://kafka-ds.jonathanlerma.com/#/typography), para probar los dos sets, una sola página de componentes con filtro y buscador, fichas por pestañas y una referencia visual de tokens con el contraste medido.

### Cambiado

- **Impresión con más aire, también con Literata:** el cuerpo pasa de 14 a 17 pt de interlineado, la rejilla de 3,5 a 4,25 pt, el libro A5 tiene márgenes más amplios y la revista A4 pasa de 15 a 18 mm arriba. **Un documento que ya imprimes ocupará más páginas:** revisa la paginación antes de reimprimir.
- El tema Altazor lee `fontFamily.display` y pide `@kafka-ds/tokens` 1.1.0.

### Corregido

- `RadioCard` no dibujaba el punto de la opción elegida ni el anillo de foco: solo cambiaba el borde. Ahora muestra los dos, y el anillo rodea toda la tarjeta.
- El anillo de foco no se veía sobre fondos de oro en el tema oscuro (`SplitButton`, `ButtonGroup` unido y las tarjetas VIP), se cortaba en `Tabs` y faltaba en los enlaces de `Prose` y de `Author`. Una prueba nueva lo mide con imágenes en cada componente.
- En el sitio, las citas de la página del tema Altazor no se leían en el tema claro: tinta sobre tinta.
- El peso normal del texto de ayuda en `Field`, `Radio`, `RadioCard`, `CheckboxGroup` y los calendarios, y el radio del foco en `NewsBox`: usaban clases que no existían y no se aplicaban. Una prueba nueva las detecta.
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
