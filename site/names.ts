/** Family names come from the English documentation index; the site's own navigation speaks Spanish. */
const FAMILY_ES: Record<string, string> = { Actions: 'Acciones', 'Data display': 'Datos', Forms: 'Formularios', Navigation: 'Navegación', Overlays: 'Capas', Reading: 'Lectura', Feedback: 'Retroalimentación', Layout: 'Estructura' }
export const familyName = (name: string) => FAMILY_ES[name] ?? name
/** The order a reader meets the families in: first what Kafka is for. */
const FAMILY_ORDER = ['Reading', 'Actions', 'Forms', 'Navigation', 'Overlays', 'Feedback', 'Data display', 'Layout']
export const byReaderOrder = <F extends { name: string }>(families: F[]) => [...families].sort((a, b) => FAMILY_ORDER.indexOf(a.name) - FAMILY_ORDER.indexOf(b.name))
