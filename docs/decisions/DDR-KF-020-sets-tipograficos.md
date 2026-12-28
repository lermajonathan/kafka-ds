# DDR-KF-020 · Sets tipográficos intercambiables y más aire en papel

- **Estado:** aceptada · 2026-12-27
- **Decide:** Jonathan Lerma, sobre bocetos con los dos sets en pantalla, en libro A5 y en ficha A4.
- **Cambia:** el punto 7 de [DDR-KF-006](DDR-KF-006-cimientos-de-tokens.md) (rejilla de impresión) y amplía [DDR-KF-001](DDR-KF-001-tipografia-de-lectura.md), que sigue vigente como set de fábrica.

## Contexto

- Kafka nació con una sola voz: Literata en textos y títulos, fuente del sistema en la interfaz. Hacía falta una segunda, libre y completa, que se pudiera cambiar sin tocar los componentes.
- En papel, el cuerpo de 10,5 pt con 14 pt de interlineado (1,33) se veía apretado frente a la pantalla (1,6).

## Decisión

1. **Un set es un archivo de datos** (`tokens/font-sets/<nombre>.json`) que se compila a CSS con alcance propio: `data-kafka-font-set="fraunces"`, en la página o en una sección. Solo cambia familias, medidas y roles tipográficos; nunca color, espacio ni forma. Se combina con el modo oscuro y con los temas.
2. **Set Fraunces:** Fraunces en títulos, citas y capitular; Inter en texto, versos e interfaz; Geist Mono en etiquetas pequeñas y código. Las tres son SIL OFL 1.1 y viajan sin modificar en los paquetes, cada una con su licencia.
3. **Títulos en Fraunces 500.** El tamaño óptico máximo (`opsz` 144) solo desde 44 px, en el título impreso de 28 pt y en la capitular; por debajo, el automático.
4. **Citas y epígrafes en Fraunces cursiva.**
5. **Medidas de 42, 61 y 69 ch** (45, 66 y 75 en el set de fábrica): Inter es más ancha y así caben casi los mismos caracteres por línea.
6. **Ajustes de lectura:** «Con serifa» es Literata y «Sin serifa» es Inter. Con el set Fraunces, el texto empieza en Inter y los títulos conservan su fuente al cambiar.
7. **Token nuevo `fontFamily.display`:** títulos, citas y capitular lo leen. De fábrica es la misma Literata, así que en pantalla nada cambia sin el atributo.
8. **Papel, en los dos sets:** el cuerpo pasa a 17 pt de interlineado (1,62) sobre una rejilla de 4,25 pt. El libro A5 pasa a márgenes de 20 mm arriba, 24 abajo, 20 adentro y 18 afuera; la revista A4 sube de 15 a 18 mm arriba, para que la cabeza no quede contra el borde. En el set Fraunces el cuerpo es Inter de 10 pt, que se ve del mismo tamaño que Literata de 10,5.
9. **El sitio sigue en Literata** y suma una página, Tipografía, para probar los dos sets.

## Alternativas descartadas

- **Hacerlo un tema** (`data-kafka-theme`): un tema es la cara de una marca; el set debe poder combinarse con cualquiera.
- **Un paquete aparte:** otra versión que mantener al día para unos archivos que solo se descargan si se piden.
- **Papel a 16 pt:** seguía corto de aire. **A 18 pt:** los renglones empiezan a separarse y en la ficha no cabe otra sesión.

## Consecuencias

- Un texto largo impreso con Literata ocupa cerca de un 30 % más de páginas que en 1.0.0.
- Los paquetes pesan unos 750 kB más; una página que no pide el set no descarga nada nuevo.
- En papel, el atributo va en `<html>`: la cabeza corrida y el folio leen sus variables de ahí.
- Figma suma la colección `Typography`, con un modo por set. Las mayúsculas de las etiquetas y el eje `opsz` no se pueden enlazar a variables.
