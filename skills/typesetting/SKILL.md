---
name: typesetting
description: "Check how a website's type is set, after Bringhurst and the Chicago Manual of Style — line length and leading, letter-spacing on capitals, justification without hyphenation and paragraph indents itself, then the focused checks in turn: typographic-marks (curly quotes and apostrophes, dashes, ×, −, …, non-breaking spaces, hanging punctuation) and font-features (faked bold or italic, tabular figures, kerning and ligatures) — and fix only what the author approves. Use this whenever the user asks about typesetting or typography details, line length, measure, leading, line-height, letter-spacing or tracking, justified text, rivers, hyphenation or paragraph indents, or says the text \"looks a bit off\". For only the marks or only the fonts, use that skill directly."
---

# Typesetting

Most of what makes type look professionally set is small and has a right answer: a line short enough to read, a heading tighter than the body, a curly apostrophe facing the right way, an italic that's a real italic. These aren't matters of taste, so this check reports them as problems, the way `layout-check` does. The few typography questions that *are* taste (how many sizes a type scale has, how many typefaces) belong to `design-critique`.

This skill sets the text itself (lines, justification, paragraphs) and runs two focused checks, one at a time: `typographic-marks` for the marks, and `font-features` for what the page asks of its fonts.

Read these first:

1. `../audit/references/principles.md`, if it's there. Decisions the author made on purpose aren't findings: a deliberately tight heading or a chosen indent stays, unless it fails someone.
2. `references/rules.md`: the rules for lines, justification and paragraphs, each with its lenses and its fix.

Widows and runts aren't here: they move with width, so `layout-check` finds and fixes them while it sweeps every width.

## 1. Learn how the type is made

Before looking at the page, read how its type is set up, so you know where each fix would go:

- **The base styles.** Where body and heading `line-height`, `letter-spacing`, `max-width` or `max-inline-size`, `text-align` and `hyphens` are set.
- **The language.** `lang` on `<html>`, which hyphenation depends on.

Note anything the author decided on purpose: a comment beside a value, a note in the README or CLAUDE.md, a commit message.

## 2. Measure every page

On every page, in every theme, at a phone width (375px) and a laptop width (1440px), run `scripts/typesetting.js` in the page. It returns paragraphs whose measure falls outside 40–80 characters, the leading per element and size, capitals without letter-spacing, justified text without hyphenation, and paragraph indents.

The script finds candidates; you decide what's a finding. A measure outside the range may be a short caption or a deliberate pull quote. Leading is listed for every element so you can see the pattern: flag a heading set at body leading, or long lines set tight, not every value.

Then look at what the script can't judge: take a screenshot at a phone width and look for **rivers** in justified text, gaps that line up down the paragraph.

## 3. The focused checks

Run each in turn, following its own instructions, on the same pages, themes and widths. Finish one before starting the next:

1. `typographic-marks`: quotes, apostrophes, dashes, symbols, non-breaking spaces and hanging punctuation, fixed where the text lives.
2. `font-features`: faked bold and italic, tabular figures, kerning and ligatures.

Collect their findings into this report rather than reporting per skill.

## 4. Report

Use the shape in `../audit/SKILL.md` when running inside an audit, with `area: "Typesetting"`. Every finding names its rule as the concept, in the form its rules give (`Lines: measure`, `Marks: curly quotes`, `Figures: tabular in columns`), with the rule itself and the count of places it applies.

Severity:

- **Moderate:** body text outside the comfortable measure; justified text that rivers at phone widths; and what the focused checks mark moderate.
- **Minor:** leading, letter-spacing and paragraph signals, and what the focused checks mark minor.
- Typesetting is rarely **serious**. It becomes serious only when it breaks reading for someone: text squeezed too narrow to read, say.

## 5. Fix only what the author picks

Change nothing until the author says which findings to act on. Then:

- Fix each one on its own, so it can be reverted alone.
- Use the smallest CSS that follows the rule, in the author's existing base styles, not a new type system.
- After fixing, run the script that found it again on the same pages and widths, and give the before and after counts.

Never commit or push unless asked.
