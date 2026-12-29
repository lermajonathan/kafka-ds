# Sincronizar Figma con el repo

Las variables, los estilos y los íconos del archivo de Figma se **generan desde el repo**; nunca se editan a mano.

1. `pnpm figma` — compila los tokens y escribe `figma/variables.json` y `figma/chunks/*.json` (variables en bloques de 145 filas, íconos en bloques de 6).
2. `pnpm figma:check` — falla si los archivos generados no coinciden con los tokens/íconos actuales (corre dentro de `pnpm verify`).
3. Aplicar en Figma con `use_figma`: pegar cada bloque en `figma/apply-variables.js` (variables, idempotente: crea o actualiza, reporta `created/updated/missing/conflicts`). Los íconos se construyen con `figma/chunks/4-icons-*.json` como componentes `Icon/<Nombre>` con variante `Weight=Regular|Bold|Light|Fill|Duotone`, relleno enlazado a `Semantic/color/fg/default`.

Modelo: `Primitives` (modo Value, ocultas), `Semantic` (Light, Dark, High contrast, High contrast dark), `Components` (alias a Semantic), `Typography` (un modo por set tipográfico: Literata, Fraunces; familia, tamaño, peso, interlineado y tracking de cada rol). Los estilos de texto se enlazan a `Typography`; sombras y degradados son *estilos*, no variables. Unidades: rem→px, em→porcentaje, ms→número; `ch/mm/pt` se conservan como texto.

Los 1174 tokens no son 1174 variables: 1037 pasan una a una, los 137 de tipografía, sombra y degradado se vuelven estilos, y los 23 roles tipográficos semánticos suman 115 variables en `Typography`. En total, 1152.

Tests: `pnpm test:figma` (alias, scopes, code syntax, 1152 variables, 33 íconos × 5 pesos).

## Páginas de documentación, patrones y QA

- **Componentes** (75): `node scripts/figma/print-call.mjs <id>` imprime el cuerpo de `use_figma` que reconstruye la página; con `--masters` solo rehace los especímenes. El master vive en `figma/masters/<id>.js` (DSL de `figma/doc-dsl.js`).
- **Cimientos**: `node scripts/figma/print-page.mjs foundations` refresca las cifras y las fichas de tipografía, y rehace la sección que compara los sets con un marco por modo.
- **Patrones** (4: Reading, Enrollment, Catalog, Forms & navigation): datos en `scripts/figma/patterns.mjs`, composición en `figma/patterns/<id>.js` con instancias reales (`{ inst: 'Button', variant: '…' }`); `node scripts/figma/print-pattern.mjs <id>` imprime la llamada. Cada composición solo puede usar componentes declarados en `uses` (lo comprueba `tests/figma-patterns.mjs`).
- **Imágenes de Community**: `node scripts/figma/print-page.mjs community` rehace la página «Community previews»: la miniatura (la portada a 1920 × 1080) y ocho vistas del mismo tamaño, hechas con instancias de los componentes. Se vuelve a generar en cada versión; `DATA.only` rehace solo algunas vistas. Van en la [página de Community](https://www.figma.com/community/file/1719526412667723941), que se actualiza a mano con Share → Publish to Community → Publish update.
- **QA**: `node scripts/figma/audit.mjs` imprime una llamada de solo lectura; `judge()` (en el mismo módulo, con test) decide si pasa: 0 marcos vacíos, 0 colores sin variable, 0 glifos de texto, 0 textos sin estilo, sin páginas duplicadas, todo componente con master y secciones, `opacity/45` = 45, fondo de canvas `#635841` en todas las páginas, paridad light/dark (mismo número de especímenes) y ningún conjunto de variantes con `clipsContent` (recortaría las sombras). También exige que las variantes de un conjunto nombren las mismas propiedades: si a una le falta, Figma deja el conjunto fuera de la librería; y que toda instancia apunte a un componente que siga en el archivo: si se rehace un master, hay que rehacer las páginas de patrones que lo usan (y volver a poner su marco con `print-frame.mjs`).

**Tracking en estilos de texto**: `letterSpacing/*` se guarda como porcentaje (tight −1, normal 0, wide 1, wider 2) y no se enlaza: una variable enlazada se lee como píxeles (4 → 4 px = 33 % en 12 px). Los estilos de texto se enlazan a `Typography/typography/<rol>/letter-spacing`, que ya está en píxeles para el tamaño de cada rol. Las mayúsculas y el eje `opsz` de Fraunces no se pueden enlazar.

**Reglas de la hoja de especímenes** (revisión visual de oct. 2026):

- El canvas de cada página es `#635841`; la paridad light/dark es obligatoria: el modo oscuro instancia **todas** las variantes del master, no solo la primera.
- Los conjuntos de variantes llevan 40 px de relleno y no recortan (`H.variants`), y el escenario oscuro también lleva 40 px: así las sombras no se cortan en el límite del componente.
- Un divisor se dibuja con borde de **un solo lado** (`sw: { b|t|l: … }`); un borde de caja completa en un divisor genera la «caja gris» que rodea al primer grupo. `tests/figma-dsl.mjs` lo comprueba en `figma/masters/`.
- Reconstrucción masiva: `node scripts/figma/print-batch.mjs --from N --count M` imprime una sola llamada `use_figma` que rehace los especímenes de varias páginas (con `try/catch` por página). El kit y el DSL guardados en el archivo (`figma.root.getSharedPluginData('kafka.ds', 'kit' | 'dsl')`) se parchean por reemplazo de cadena cuando cambian `figma/doc-page-kit.js` o `figma/doc-dsl.js`.
