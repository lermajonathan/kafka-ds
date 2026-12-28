// Guidance for the skip-link page. Props and examples are generated from the source; this file holds the human part.
export default {
  "category": "Navigation",
  "summary": "The first link of the page. It takes keyboard readers past the menu to the text.",
  "use": [
    "On every page with a menu or a header that repeats, as the first thing in the `<body>`."
  ],
  "avoid": [
    "Hidden for good: a link that never shows when it has the focus leaves keyboard readers lost.",
    "One for each region: one or two are useful, ten are another menu."
  ],
  "accessibility": [
    "**Keyboard:** it answers WCAG 2.4.1 (bypass blocks). It is in the tab order all the time and shows only with the focus.",
    "**Target:** give the content an `id` and `tabIndex={-1}`, so the focus really moves there and not only the scroll.",
    "**Single-page apps:** if the `#` is your router's, handle the click: `preventDefault()` and `focus()` on the content.",
    "**Above everything:** it sits in the highest layer, over a sticky header."
  ],
  "content": [
    "\"Saltar al contenido\" by default. Name the target when it helps: \"Saltar al poema\"."
  ],
  "related": [
    "NavMenu",
    "VisuallyHidden"
  ]
}
