// Guidance for the reading-settings page. Props and examples are generated from the source; this file holds the human part.
export default {
  "category": "Reading",
  "summary": "The reader's controls: text size, line width, typeface, theme and contrast.",
  "use": [
    "On long reads where comfort matters: articles, books, the library."
  ],
  "avoid": [
    "For site-wide preferences: this panel is about the text being read.",
    "With no way to save the choice: tell the user it will reset, or persist the object in your own storage."
  ],
  "accessibility": [
    "**Groups:** each choice is a `fieldset` with a `legend`; options are native radio inputs, so arrow keys and the group semantics are free.",
    "**Size:** minus and plus buttons with accessible names, disabled at the limits, and a live value (\"113%\").",
    "**Targets:** every option is at least 44 px tall.",
    "**Focus:** the ring shows on the visible option, not on the hidden input.",
    "**Theme** is reported but not applied by the component: apply it where you manage the page theme (`data-theme`).",
    "**Contrast:** hidden unless you ask for it with `showContrast`, because the page has to apply it (`data-contrast`). \"Automatic\" follows the contrast the reader's device asks for (`prefers-contrast`).",
    "**Typeface:** \"serif\" is Literata and \"sans\" is the interface face, in every font set. Under `data-kafka-font-set=\"fraunces\"` the text starts in Inter, so start the panel at `font: 'sans'`; headings and quotes keep Fraunces whatever the reader picks."
  ],
  "content": [
    "Keep labels to one or two words."
  ],
  "related": [
    "Prose"
  ]
}
