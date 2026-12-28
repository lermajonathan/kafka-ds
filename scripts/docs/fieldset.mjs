// Guidance for the fieldset page. Props and examples are generated from the source; this file holds the human part.
export default {
  "category": "Forms",
  "summary": "Groups the fields that answer one question, with a title, help and an error of their own.",
  "use": [
    "When a field's label needs the group to make sense: the \"Ciudad\" of a delivery address.",
    "To split a long form into parts with a name."
  ],
  "avoid": [
    "Around a single field: `Field` is enough.",
    "Around a set of radios or checkboxes: `RadioGroup` and `CheckboxGroup` already are a fieldset.",
    "To draw a box: it has no border. If the group needs one, put it inside a `Panel` or a `Card`."
  ],
  "accessibility": [
    "**Legend:** screen readers say it on entering the group, before the first field.",
    "**Help and error:** joined to the group with `aria-describedby`; the error is announced when it appears.",
    "**Disabled:** `disabled` on the group turns off every field in it, by the browser itself."
  ],
  "content": [
    "The legend is a noun phrase or a short question: \"Dirección de envío\", \"¿Cómo te avisamos?\".",
    "The help says what the data is for, not how to fill in each field."
  ],
  "related": [
    "Field",
    "RadioGroup",
    "CheckboxGroup"
  ]
}
