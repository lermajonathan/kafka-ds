// Guidance for the search-field page. Props and examples are generated from the source; this file holds the human part.
export default {
  "category": "Forms",
  "summary": "A search box with a magnifier, a button that clears it and a line that says what was found.",
  "use": [
    "To filter a list that is on the page: a catalogue, an archive, a glossary.",
    "To search a whole site, inside a `<search>` or a form with `role=\"search\"`."
  ],
  "avoid": [
    "Inside a `Field`: it already brings its label and its status line.",
    "To choose one of a known list: use Combobox, which shows the options."
  ],
  "accessibility": [
    "**Name:** the label is required. `hideLabel` keeps it for screen readers.",
    "**Clear:** a 44 px button with a name, only when there is text. It leaves the focus in the field, and Escape does the same.",
    "**Escape:** with nothing to clear it goes on, so a dialog that holds the field still closes.",
    "**Results:** `status` is a live region. Say the number and the thing (\"3 textos encontrados\"), and say so when nothing was found."
  ],
  "content": [
    "The label says where the search looks: \"Buscar en el archivo\", not \"Buscar\".",
    "The placeholder says what can be written: \"Título, autor o tema\".",
    "When nothing is found, say what to try next near the list."
  ],
  "related": [
    "Input",
    "Combobox",
    "EmptyState"
  ]
}
