# DDR-KF-021 · Alto contraste propio, en claro y en oscuro

- **Estado:** aceptada · 2026-12-28
- **Decide:** Jonathan Lerma, sobre bocetos en claro y en oscuro.
- **Amplía:** [DDR-KF-006](DDR-KF-006-cimientos-de-tokens.md) (modos de los tokens) y [DDR-KF-008](DDR-KF-008-componentes-de-lectura.md) (ajustes de lectura).

## Contexto

- Kafka se usa para leer textos largos, y hay lectores que piden más contraste en su dispositivo (`prefers-contrast: more`) o usan los temas de contraste de Windows. Kafka no respondía a ninguno de los dos.
- La auditoría State of Design Systems 2026 mostró que casi ningún sistema lo resuelve con sus propios tokens.

## Decisión

1. **Dos modos más en los tokens semánticos:** `high-contrast` y `high-contrast-dark`, en `$extensions["kafka.modes"]`, junto a `dark`. Van siempre juntos: el compilador rechaza uno sin el otro. Los componentes no cambian su código.
2. **Más exigencia en las pruebas:** el texto de interfaz sube de 4,5:1 a 7:1 y los elementos no textuales de 3:1 a 4,5:1. La lectura ya estaba en 7:1.
3. **Sigue al sistema.** Sin atributo, la página responde a `prefers-contrast: more`. `data-contrast="more"` lo pide y `data-contrast="normal"` lo apaga, en `<html>`.
4. **El lector elige.** `ReadingSettings` suma un grupo de contraste (automático, normal, alto) con `showContrast`, apagado de fábrica porque la página tiene que aplicar la elección. `ThemeProvider` la guarda y la aplica.
5. **Sin sombras:** en alto contraste las superficies se separan con borde. Los botones rellenos ganan un borde interior que no cambia su tamaño (`button.primary.edge`, `button.soft.edge`).
6. **El oro sigue siendo la marca:** se conserva como superficie con tinta encima, cerrado con un borde de tinta en claro.
7. **Colores forzados de Windows:** el sistema manda en los colores, y Kafka cuida que no se pierda lo que se dibuja solo con un relleno: la opción elegida, el interruptor, el punto del radio, el progreso y el foco.

## Alternativas descartadas

- **Un tema** (`data-kafka-theme`): un tema es la cara de una marca, y el contraste debe funcionar con cualquiera.
- **Solo colores forzados:** cubre Windows, pero no macOS, iOS ni Android, que piden más contraste sin cambiar los colores.
- **Subir todo Kafka a 7:1:** perdería los tonos suaves que hacen cómoda la lectura larga.

## Consecuencias

- Figma suma dos modos a la colección `Semantic`: High contrast y High contrast dark.
- Un tema propio que redefine colores semánticos debe pasar también los pares de alto contraste (`tests/contrast.mjs`).
- Las pruebas nuevas miden el foco con imágenes en claro, oscuro y alto contraste (`tests/focus-appearance.mjs`) y recorren todos los componentes con colores forzados (`tests/forced-colors.mjs`).
