# DDR-KF-022 · Tabla, búsqueda, grupo de campos, salto al contenido y texto oculto

- **Estado:** aceptada · 2026-12-28
- **Decide:** Jonathan Lerma, sobre bocetos de los cinco.
- **Amplía:** [DDR-KF-004](DDR-KF-004-alcance-v1.md) (alcance) y [DDR-KF-012](DDR-KF-012-auditoria-de-paridad.md) (paridad).

## Contexto

Al comparar Kafka con los 40 sistemas de la auditoría faltaban cinco piezas que un sitio editorial necesita y que cada equipo acababa haciendo a mano: datos en un texto, buscar, agrupar preguntas, saltar el menú y nombrar lo que solo se ve.

## Decisión

1. **`Table`:** una tabla para leer, no una cuadrícula de datos. Título siempre presente, encabezados de fila y de columna reales, cifras alineadas a la derecha y, si no cabe, desplazamiento dentro de su caja, que solo entonces recibe el foco del teclado.
2. **`SearchField`:** un campo con lupa, borrar y, si hace falta, botón. Borrar devuelve el foco al campo. Escape lo vacía. Para sugerencias mientras se escribe sigue siendo `Combobox`.
3. **`Fieldset`:** varios campos que responden a una pregunta, con su leyenda, ayuda y error. Las casillas y los radios conservan el suyo.
4. **`SkipLink`:** el primer enlace de la página, que aparece con el foco.
5. **`VisuallyHidden`:** texto para lectores de pantalla. Con `focusable` se muestra al recibir el foco.

## Alternativas descartadas

- **Tabla con orden, filtros y selección:** es otro componente, con otro patrón de teclado, y Kafka no lo necesita para leer.
- **Gráficos, densidad, selector de color, carrusel, valoración y árbol:** no responden a un problema de la lectura.

## Consecuencias

- Kafka pasa de 70 a 75 componentes. Cada uno llega con sus tokens, ejemplos, pruebas, documentación y página en Figma.
- El sitio de documentación usa `SkipLink` y `SearchField` en lugar de los suyos.
