# Roadmap hacia Kafka v1

Alcance: [DDR-KF-004](decisions/DDR-KF-004-alcance-v1.md) y [DDR-KF-005](decisions/DDR-KF-005-modulo-de-impresion.md). Estado a 1 de enero de 2027.

## Estado actual

| Capa | Hecho | Falta |
|---|---|---|
| Tokens | 1177 en tres niveles, claro, oscuro y alto contraste ([DDR-KF-021](decisions/DDR-KF-021-alto-contraste.md)), tema Altazor, compilador, más de 350 pares de contraste medidos en cada modo | Nada |
| Código | 75 componentes ([DDR-KF-022](decisions/DDR-KF-022-tabla-busqueda-y-estructura.md)), módulo de impresión, sitio de documentación ([DDR-KF-023](decisions/DDR-KF-023-sitio-un-solo-lugar.md)), dos sets tipográficos autoalojados, referencia para agentes; pruebas de teclado, foco, colores forzados, axe y lector de pantalla | Documentación de componentes en español, después de 1.1.0 |
| Paquetes | `@kafka-ds/tokens`, `@kafka-ds/react` y `@kafka-ds/theme-altazor` en npm, con procedencia; 1.1.0 suma el set Fraunces, más aire en papel, alto contraste y cinco componentes ([DDR-KF-020](decisions/DDR-KF-020-sets-tipograficos.md)); 1.2.0, el chip pequeño ([DDR-KF-025](decisions/DDR-KF-025-chip-pequeno.md)) y la prosa impresa con sangría | Nada |
| Figma | Variables, estilos y páginas de componentes construidas desde el repo, publicadas como librería y en [Figma Community](https://www.figma.com/community/file/1719526412667723941) | Nada |
| Gobierno | LICENSE, README, CONTRIBUTING, GOVERNANCE, SECURITY, CODE_OF_CONDUCT, CHANGELOG, 20+ DDR | Nada |

## Hitos

| # | Hito | Contenido | Cierra cuando |
|---|---|---|---|
| H0 ✅ | Cimientos | Tokens que faltan (estados, breakpoints, z-index, opacidad, lectura, impresión); componentes leen solo semánticos; oscuro por componente; archivos de gobierno; README y CHANGELOG | `npm run verify` pasa y el lint ya comprueba componentes reales |
| H1 ✅ | Librería | React + Tailwind v4 sobre los tokens, `@kafka-ds/tokens` y `@kafka-ds/react` (ESM y tipos), generador de documentación, CI con teclado, axe y diff visual | Un componente de ejemplo pasa todas las pruebas en CI |
| H2 ✅ | Lectura (14), código y pruebas; Figma en H7 | Prosa, cita destacada, nota al pie, verso, epígrafe, capitular, progreso, tabla de contenidos, ajustes de lectura, anterior/siguiente, figura, autor, tiempo de lectura, incrustado | Cada uno cumple los 7 criterios de DDR-KF-004 |
| H3 ✅ | UI esencial, código y pruebas; Figma en H7 | Botón, ícono-botón, grupo, enlace, insignia, chip, campo, entrada, área de texto, selección, casilla, radio, interruptor, deslizador, pin, etiquetas, archivo | Idem |
| H4 ✅ | Navegación y capas, código y pruebas; Figma en H7 | Pestañas, acordeón, migas, paginación, pasos, menú, desplegable, popover, tooltip, modal, cajón, confirmar, calendarios | Idem |
| H5 ✅ | Retroalimentación y superficies | Alerta, toast, progreso, esqueleto, estado vacío, tarjeta, panel, divisor, avatar, notificaciones, **tarjeta VIP, caja de noticias, tarjeta de programa** | Idem |
| H5b | Figma completo | Variables claro y oscuro, estilos, portada, inicio, fundamentos, una página por componente, patrones y decisiones, como el archivo de Pance | Figma refleja el repo componente por componente y tiene el mismo nivel de documentación que Pance |
| H6 ✅ | Impresión | Tokens de página, `print.css`, plantillas libro, revista y ficha, prueba de PDF | PDF de ejemplo pasa la prueba de salida |
| H7 ✅ | Figma y documentación | Una página por componente (cabecera, ejemplos, variantes, tokens), página DDR, guía de inicio, sitio publicado, Figma Community. **Hecho:** todo; el sitio se publica al fusionar a `main` ([DDR-KF-019](decisions/DDR-KF-019-sitio-de-documentacion.md)) y el archivo está en [Figma Community](https://www.figma.com/community/file/1719526412667723941) | Figma refleja el repo componente por componente |
| H8 ✅ | Lanzamiento | Tema Altazor, autoalojar Literata, pruebas con lector de pantalla, versión 1.0.0 en npm. **Hecho (27 oct 2026):** los tres paquetes en 1.0.0 bajo `@kafka-ds` ([DDR-KF-008](decisions/DDR-KF-008-publicacion-npm.md)) | Criterio completo cumplido; sin versiones intermedias |

**Figma (decisión del 25 oct 2026):** el código va por delante (1129 tokens y 70 componentes frente a ~184 tokens y 5 conjuntos en Figma). H5 se cierra en el repo y Figma pasa a ser un hito propio, **H5b**, antes de H6: primero fundaciones (variables, estilos, portada, inicio, fundamentos, decisiones), luego páginas de componentes por familias y al final patrones, iconos y revisión. Debe quedar visualmente actualizado y con el nivel de un sistema de diseño profesional, como el de Pance.

Regla cumplida: 1.0.0 se publicó al cerrar H8; el anuncio queda a decisión del autor. La publicación usa el scope `@kafka-ds` (`@kafka` ya pertenece a otra persona) y `.github/workflows/release.yml` ([DDR-KF-008](decisions/DDR-KF-008-publicacion-npm.md)).
