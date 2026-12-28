// Guidance for the visually-hidden page. Props and examples are generated from the source; this file holds the human part.
export default {
  "category": "Layout",
  "summary": "Text that only screen readers say.",
  "use": [
    "For the word that a number, an icon or a colour leaves out: \"sin leer\", \"página actual\".",
    "For the heading of a region that sighted readers recognise by its place."
  ],
  "avoid": [
    "For something everyone needs: if the page is not clear without it, show it.",
    "For something that takes the focus, such as a link or a button: a focus that cannot be seen is a trap. For a link past the menu use `SkipLink`.",
    "To hide from everyone: use `hidden`.",
    "As the name of a button with an icon: `IconButton` has `label`."
  ],
  "accessibility": [
    "**Order:** it is read where it is in the page, so put it next to what it completes.",
    "**Spaces:** write the space or the comma that separates it from the visible word, or both are read together.",
    "**Not `display: none`:** it is clipped to one pixel, which keeps it in the accessibility tree."
  ],
  "content": [
    "Use as few words as the eye needs: it completes the visible text, it does not repeat it."
  ],
  "related": [
    "SkipLink",
    "IconButton"
  ]
}
