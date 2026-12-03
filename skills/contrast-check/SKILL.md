---
name: contrast-check
description: "Measure colour contrast for a website's whole palette, not just what's on screen — every text-on-background pair in every theme and colour scheme, hover, focus and active states, focus rings and fills, and selected or highlighted text (::selection, <mark>, ::target-text) — against WCAG 2.2 AA, then fix a failing colour with the closest passing one that keeps its hue. Use this whenever the user asks about contrast, colour accessibility, whether a colour passes AA, a hard-to-read colour or dark theme, selection or highlight colours, or wants the nearest accessible version of a brand colour."
---

# Contrast check

axe only checks the colours currently on screen in its frame. Theme variables, hover and focus colours, alternate themes, fixed footers and selected text slip past it. This check measures the whole palette directly, then fixes failures with the nearest colour that passes, so the author's colour changes as little as possible. Read `../audit/references/principles.md` first if it's there: deliberate design choices get reported differently.

The scripts referred to below are in `scripts/`. Run the `.mjs` ones with Node. `selection.js` is a snippet for the page itself: paste it into whatever runs JavaScript in the page for you (a browser automation tool, or the devtools console).

## 1. Map the colours

- Every theme × colour scheme. If the site picks a theme per visit or at random, find the mechanism (often `localStorage` or a `data-` attribute on `<html>`) so you can force each one. A site that moves to the next theme on every load needs the stored value set to the one *before* the theme you want.
- Each state with different colours: default, hover, focus, active, visited, disabled, selected text (`::selection`), and other highlights (`<mark>`, search results, `::target-text`).
- Fixed, sticky and scroll-revealed elements (footers especially). An automated scan may never have had them in view.

## 2. Measure every pair

List every text-on-background pair the design uses, in every theme, and measure them:

```bash
node scripts/contrast.mjs '#c95e46' '#f9f3ef'  '#f9f5ef' '#8e3a27'
```

It takes pairs (foreground, background) and prints each ratio with pass or fail for normal text (4.5:1), large text (3:1) and AAA. Remember the non-text pairs too: a focus indicator needs 3:1 against what's next to it, and a hover or focus *fill* that's the only sign of focus needs 3:1 against the unfocused background. That last one is easy to miss in dark themes, where a dark brand colour on a dark page can drop to 1.4:1.

Very small text (under about 10px) can pass contrast and still be hard to read. Report it as a design note, not a failure.

## 3. Selected and highlighted text

People select text to copy it, to keep their place, and to have it read aloud, so text has to stay readable while it's selected. The browser's own selection colours work on any page; a site's `::selection` rule replaces them, and that's where it breaks. The usual ways:

- **A background with no text colour.** `::selection { background: var(--brand) }` leaves every element its own colour, so links and accents in the brand colour vanish (1:1) and body text can drop below 4.5:1.
- **One theme's highlight in every theme.** A highlight picked for the light theme, left in place for the dark one, under light text.
- **A translucent highlight** that washes text out once it's blended with the page.
- **One highlight for the whole page** that doesn't suit the dark code block, the inverted footer or the coloured card inside it.
- **Gradient text** (`background-clip: text` with a transparent fill), which often turns into a solid box or vanishes when selected.
- **`user-select: none` on prose**, so it can't be selected, copied or read from a selection at all.

The same applies to the other highlights an author styles: `::target-text` (the passage a `#:~:text=` link scrolls to), `::highlight()` (often search results), and `<mark>`.

Run `scripts/selection.js` on every page, in every theme and colour scheme. It lists the site's highlight rules, then each distinct selected-text-on-highlight pair with its ratio, worst first (a translucent highlight blended with what's under it), the same for `<mark>`, prose that can't be selected, and leads for what a number can't settle: highlights over an image or gradient, gradient text, and rules that set a background but no colour. If it finds no `::selection` rule, the browser's colours apply: check only the gradient text and `user-select` leads.

Then look. Select the text for real, by dragging, triple-clicking a paragraph, or `getSelection().selectAllChildren(document.querySelector("main"))`, and screenshot it in each theme, especially links, code blocks, inverted sections and anything the script listed. A selection painted grey means the tab isn't focused; that's the browser's inactive colour, not the site's.

Selected text uses the same thresholds as any text: 4.5:1, or 3:1 for large text. Report a failing pair as **moderate**, or **serious** when the text disappears (under about 1.5:1) or prose can't be selected. WCAG's 1.4.3 is usually read as not covering the browser's default highlight; an author's own highlight colours are theirs, so report them on the measured ratio. The fix is usually one line: give the `::selection` rule a `color` as well as a `background`, check the pair with `contrast.mjs`, and redefine it wherever the theme or section background changes.

## 4. Fixing contrast: the closest passing colour

When a colour fails, don't pick a replacement by eye. Use:

```bash
node scripts/fit-aa.mjs '#b89343' '#f9f5ef' '#f9f5ef'
```

The first colour is the one to change; the rest are every colour it must contrast with (its backgrounds, and any text that sits on it). The script keeps the colour's hue and chroma in OKLCH, moves only its lightness, tries both darker and lighter, and returns the passing colour nearest the original. Add `--ratio 3` for large text or non-text, or `--ratio 7` for AAA. It shows how far each candidate moved, so you can tell the author exactly how much their colour changed.

That a colour fails is objective; which colour replaces it is the author's call. Offer the fitted colour, and don't change anything until they pick. When you apply a fitted colour, leave a comment next to it with the original value and why it changed.

## 5. Report

Use the shape in `../audit/SKILL.md` if you're running as part of an audit; otherwise the headings Serious, Moderate, Minor, Already good, Not checked. A table of every theme with its pairs and ratios beats prose, and every failing pair gets its fitted colour beside it. Under "Not checked", list what only a person can test: forced-colours or high-contrast modes.
