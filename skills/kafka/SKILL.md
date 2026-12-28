---
name: kafka
description: Use when building or changing React UI with the Kafka design system (@kafka-ds/react, @kafka-ds/tokens): reading pages, forms, navigation, dark mode, high contrast, font sets or print. Look names up in llms-full.txt instead of guessing them.
---

# Kafka

Kafka is a design system for literature on screen and on paper: reading typography first, accessible interface after (WCAG 2.2 AA). Components are in `@kafka-ds/react` and design tokens in `@kafka-ds/tokens`.

## Work in this order

1. **Look it up, do not guess.** Read https://kafka-ds.jonathanlerma.com/llms-full.txt: every component with its props and examples, and every token group. For one component, its page is `docs/components/<id>.md` in the repository.
2. **Use a component** before building one. If none fits, compose with tokens and say so.
3. **Read semantic tokens.** Primitives are raw values, and component tokens belong to their component.
4. **Check the result** in light, dark and high contrast, with the keyboard, and at 390 px wide.

## Rules

- Import from `@kafka-ds/react`. Load the styles once: `import '@kafka-ds/react/styles.css'`, or with Tailwind v4 `@import '@kafka-ds/react/tailwind.css'`.
- Wrap the app in `KafkaProvider` with `labelsEs` or `labelsEn`, and in `ThemeProvider`. Inline `themeInitScript` in `<head>`.
- Text that is read goes inside `Prose`. A quotation taken from it is a `PullQuote`, a poem is a `Verse`, a note is a `Footnote` with its `Footnotes`.
- Colours and sizes come from tokens: `--kafka-color-bg-surface`, `--kafka-color-fg-default`, `--kafka-radius-card`. No hex values in product code.
- Gold is never text on paper. It is a surface with ink on it, or text on ink.
- Links are underlined. A status carries an icon and words, never colour alone.
- Every control goes inside a `Field`. `SearchField`, `RadioGroup` and `CheckboxGroup` bring their own label. Fields that answer one question go in a `Fieldset`.
- One `primary` button per view. Ask before a destructive action with `ConfirmDialog`.
- Start the page with a `SkipLink`. Data that is compared goes in a `Table`, with its caption.
- High contrast follows the device by itself. Offer it in `ReadingSettings` with `showContrast` when the page applies `data-contrast`.
- Movement stops under `prefers-reduced-motion`; the components already do it.

## Do not

- Do not invent components, props or tokens. If the reference does not have it, it does not exist: say so.
- Do not override a component with raw values.
- Do not copy the source of a component into a project.
- Do not set reading text in capitals, justified on screen, or wider than the measure of `Prose`.
