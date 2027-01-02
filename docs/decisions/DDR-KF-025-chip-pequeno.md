# DDR-KF-025 · Chip pequeño

- **Estado:** aceptada · 2027-01-01
- **Decide:** Jonathan Lerma.

## Contexto

El chip mide 44 px. En una barra con muchos filtros ocupa demasiado: en un celular, siete filtros llenan tres filas.

## Decisión

`Chip` gana `size="sm"`, de 32 px en todas las pantallas. El de 44 px sigue siendo el tamaño por defecto. Matiza la regla de un solo tamaño de [DDR-KF-009](DDR-KF-009-ui-esencial-y-estados.md), como ya lo hacía el `SegmentedControl` pequeño ([DDR-KF-012](DDR-KF-012-auditoria-de-paridad.md)): cumple el mínimo de 24 px de WCAG 2.5.8 (AA), no el objetivo de 44 px.

Tokens nuevos: `chip.min-height-sm`, `chip.padding-x-sm` y `chip.padding-y-sm`.

## Alternativas descartadas

- **Verse de 32 px y tocarse en 44 px:** conserva el área cómoda, pero pide 12 px entre filas, y si alguien los junta más se toca el vecino.
- **32 px con ratón y 44 px con el dedo:** en el celular, donde más falta el espacio, no ahorra nada.

## Consecuencias

- Es más fácil fallar el toque en un celular. La documentación pide reservarlo para barras densas y usar el de 44 px en lo que se toca a menudo.
