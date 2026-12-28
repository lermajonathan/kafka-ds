# @kafka-ds/tokens

Design tokens de [Kafka](https://github.com/lermajonathan/kafka-ds), el sistema de diseño para la literatura en pantalla, con un módulo de impresión.

```css
@import '@kafka-ds/tokens/tokens.css';   /* variables --kafka-* en claro, oscuro y alto contraste */
@import '@kafka-ds/tokens/fonts.css';    /* Literata autoalojada (OFL), sin pedir nada a terceros */
```

```ts
import tokens from '@kafka-ds/tokens'    // valores resueltos y tipados
```

| Archivo | Qué es |
|---|---|
| `tokens.css` | Variables CSS `--kafka-*`. El modo oscuro sigue al sistema; `data-theme="dark"` o `"light"` lo fuerza. El alto contraste también: `data-contrast="more"` o `"normal"` |
| `theme.css` | Tema de Tailwind v4: solo existen utilidades respaldadas por un token |
| `fonts.css` | Literata variable (normal y cursiva, latín y latín extendido), con su licencia OFL en `fonts/`. El navegador solo baja el archivo que la página usa |
| `font-sets/fraunces.css` | Set tipográfico opcional: Fraunces, Inter y Geist Mono, con sus archivos y licencias. Se activa con `data-kafka-font-set="fraunces"` en la página o en una sección; para imprimir, en `<html>` |
| `print.css` | Hoja de impresión: libro, revista y ficha |
| `typography.css` | Una clase por rol tipográfico, p. ej. `.kafka-type-reading-body` |
| `tokens.json` | Valores resueltos, planos (para otras plataformas) |
| `json/*.json` | Las tres capas en formato W3C DTCG, y los sets en `json/font-sets/` |

MIT © Jonathan Lerma.
