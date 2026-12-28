# DDR-KF-023 · El sitio: un solo lugar para cada cosa

- **Estado:** aceptada · 2026-12-28
- **Decide:** Jonathan Lerma, sobre bocetos de las cuatro páginas.
- **Cambia:** el rediseño de la portada y las páginas de componentes de [DDR-KF-019](DDR-KF-019-sitio-de-documentacion.md). El resto sigue vigente.

## Contexto

- Había dos listas de componentes, una en la portada y otra en su página, cada una con otro aspecto, y no se entendía cómo se pasaba de una a la otra.
- La página de tokens era una tabla larguísima: servía para buscar un nombre, no para entender el sistema.

## Decisión

1. **Una sola página de componentes,** con todas las tarjetas agrupadas por familia, filtro y buscador. La familia y la búsqueda quedan en la dirección, así que se pueden compartir. La portada muestra solo unos cuantos y lleva a esa página.
2. **Ficha de componente en pestañas:** Ejemplos, Uso, Propiedades, Accesibilidad y Tokens, con el primer ejemplo grande arriba, cómo importarlo, los componentes relacionados y el anterior y el siguiente de su familia.
3. **Tokens que se ven:** color, contraste medido, paletas, tipografía, espacio, forma, sombra e impresión se muestran con sus valores reales, y al final un buscador recorre todos los tokens.
4. **El contraste publicado es el que se prueba:** la tabla sale de los mismos pares que mide `tests/contrast.mjs`.
5. **Alto contraste desde la cabecera,** al lado del tema.

## Alternativas descartadas

- **Quitar el catálogo y dejar solo el menú lateral:** obliga a conocer el nombre antes de buscar.
- **Una página por grupo de tokens:** parte en ocho algo que se consulta de un vistazo.

## Consecuencias

- `docs/tokens.md` sigue siendo la referencia completa en el repositorio; el sitio ya no la copia, lee los tokens.
- La documentación de cada componente sigue en inglés; pasarla al español queda para después de publicar 1.1.0.
