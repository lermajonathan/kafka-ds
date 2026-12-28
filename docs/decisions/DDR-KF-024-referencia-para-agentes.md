# DDR-KF-024 · Referencia para agentes de código

- **Estado:** aceptada · 2026-12-28
- **Decide:** Jonathan Lerma.

## Contexto

Buena parte del código de interfaz se escribe hoy con ayuda de agentes. Sin una fuente clara inventan componentes, propiedades y nombres de tokens.

## Decisión

1. **`llms.txt`** en la raíz del sitio: un índice corto con un enlace por componente.
2. **`llms-full.txt`**: las reglas, los 75 componentes con propiedades y ejemplos, y los grupos de tokens, en un solo archivo.
3. **Una skill** en `skills/kafka/SKILL.md`: cómo trabajar con Kafka, en menos de una página, para copiar en un proyecto.
4. **Se generan** con `pnpm run docs` desde la misma fuente que la documentación. `tests/llms.mjs` comprueba que todo nombre y todo enlace exista.
5. **En inglés,** como los nombres de la API.

## Alternativas descartadas

- **Un servidor MCP:** otro paquete que publicar y mantener. Un archivo de 165 kB cabe en una sola lectura. Se revisa si Kafka crece mucho.

## Consecuencias

- Un componente nuevo entra solo en los dos archivos. La skill se edita a mano, y la prueba falla si nombra algo que ya no existe.
