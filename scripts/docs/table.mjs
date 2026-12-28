// Guidance for the table page. Props and examples are generated from the source; this file holds the human part.
export default {
  "category": "Data display",
  "summary": "Short data in rows and columns, inside a text or a page.",
  "use": [
    "For programmes, dates, editions, prices: data that is compared across a row or down a column.",
    "Inside an article: it takes the width of its container and keeps the reading colours."
  ],
  "avoid": [
    "To place things on the page: a table says that its cells are related.",
    "For two columns of name and value: a description list (`<dl>`) reads better.",
    "For hundreds of rows, sorting or selecting: this is a table for reading, not a data grid."
  ],
  "accessibility": [
    "**Caption:** always there. With `hideCaption` it stays for screen readers.",
    "**Headers:** the column headers and the first cell of each row are real headers (`scope`), so every figure is heard with its row and its column.",
    "**Narrow screens:** the table scrolls inside its box. While it does, the box is a named region that takes keyboard focus; when everything fits, it is not an extra stop.",
    "**Figures:** `align: 'end'` lines them up and uses digits of the same width."
  ],
  "content": [
    "Write the unit once, in the header (\"Páginas\"), not in every cell.",
    "Leave a cell empty when there is no value, and explain why in the text if it matters.",
    "Keep headers to one or two words."
  ],
  "related": [
    "Card",
    "Pagination"
  ]
}
