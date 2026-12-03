---
name: font-features
description: "Check what a website asks of its fonts, after Bringhurst — weights and italics the browser fakes because the real face isn't loaded, numbers in tables, prices, counters and timers that need tabular figures so they line up and don't jitter, and kerning or ligatures switched off in text (or left on in letter-spaced caps) — then fix only what the author approves. Use this whenever the user asks about faux or fake bold or italic, font-synthesis, a missing font weight, tabular or old-style figures, numbers that don't line up or wobble, font-variant-numeric, kerning, or ligatures."
---

# Font features

A font carries more than its letters: real bold and italic faces, figures of one width for columns, kerning pairs and ligatures. When a page asks for something the font hasn't loaded, or switches off what it has, the type looks subtly cheap. These have a right answer, so this check reports them as problems. Read `../audit/references/principles.md` first if it's there.

`scripts/font-features.js` is a snippet for the page itself: paste it into whatever runs JavaScript in the page for you (a browser automation tool, or the devtools console).

## 1. Learn which fonts are loaded

Read which families, weights and styles the site loads (`@font-face` rules, a font service's link, `next/font` or similar), and whether they're variable fonts. Note where `font-variant-numeric`, `font-kerning`, `font-variant-ligatures` and `font-synthesis` are set, so you know where each fix would go.

## 2. Find the candidates

On every page, in every theme, run `scripts/font-features.js`. It returns faked weights and styles (each weight and style in use compared with the faces the page declares), numbers that should be tabular, and kerning or ligatures switched off or left on where they shouldn't be. It finds candidates; check each against the rules and the page.

## 3. The rules

Cite each by its name, as `Real styles: no faked bold or italic`, `Figures: tabular in columns` or `Kerning and ligatures: on in text, off in tracked caps`.

- **No faked bold or italic.** When a page asks for a weight or style the font hasn't loaded, the browser fakes it: italic by slanting the roman, bold by smearing it. Lenses: italics that are just tilted upright letters (look at the *a* and *f*, which change shape in a true italic); bold that looks blurry or heavier than the font's own bold. Confirm each one the script reports by eye. Fix: load the real face; set `font-synthesis: none` so a missing face shows up as wrong rather than as a passable fake.
- **Tabular in columns, proportional in text.** Numbers that sit in columns or change in place (tables, prices, scores, timers, counters) use tabular figures, which are all one width, so digits line up and don't jitter. Running text uses the font's default proportional figures. Lenses: a column of numbers whose digits don't line up; a counter or timer whose width wobbles as it ticks. Fix: `font-variant-numeric: tabular-nums` on those elements only.
- **Kerning and ligatures on in text, off in tracked caps.** Fonts carry kerning and standard ligatures (*fi*, *fl*) so letter pairs sit evenly. Browsers apply them by default, so the finding is something switching them off. Ligatures should go off in letter-spaced text, where they'd stay joined while everything else spreads out. Lenses: `font-kerning: none` or `font-variant-ligatures: none` on body text; a joined *fi* in a tracked-out caps label. Fix: remove the override in text; `font-variant-ligatures: none` on letter-spaced elements.

Optical sizing is covered in `../audit/references/design-fundamentals.md` under "Optical adjustments".

## 4. Report

Use the shape in `../audit/SKILL.md` when running inside an audit, with `area: "Typesetting"`. Faked bold or italic, and numbers that jitter or don't line up where people compare them, are **moderate**; kerning and ligatures are **minor**. On its own, use the headings Serious, Moderate, Minor, Already good, Not checked.

## 5. Fix only what the author picks

Change nothing until the author says which to act on. Then fix each one on its own, with the smallest CSS that follows the rule, in the author's existing base styles: one `font-variant-numeric` on the elements that need it, not a new type system. Loading a missing face changes what the site downloads, so say how much it adds. After fixing, run `scripts/font-features.js` again on the same pages and give the before and after counts. Never commit or push unless asked.

Source: Robert Bringhurst, [*The Elements of Typographic Style*](https://en.wikipedia.org/wiki/The_Elements_of_Typographic_Style), on figures, styles and kerning.
