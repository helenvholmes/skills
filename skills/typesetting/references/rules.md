# Typesetting rules

How text should be set on a web page, after Robert Bringhurst. Unlike the design fundamentals, these mostly have a right answer: a 120-character line or justified text full of rivers is wrong whatever anyone's taste. Where a rule is a matter of taste instead, it says so.

Each rule gives the idea, the **lenses** (what to look for on the rendered page), and the **fix**. Cite a rule by its section and name, for example `Lines: measure` or `Paragraphs: one signal for a new paragraph`.

These are summaries in this repo's own words. Read the sources for the full argument.

## Lines

- **Measure.** Comfortable reading lines run about 45–75 characters, around 66 for a single column. Lenses: body text running the full width of a wide screen, or squeezed under about 40 characters at a phone width. Fix: a `max-inline-size` in `ch` on the text column (around `66ch`), not a fixed pixel width.
- **Leading.** Line spacing grows with line length and shrinks as type gets bigger. Lenses: headings set at body line-height and looking loose; long lines set tight, so the eye loses its place going back to the start. Fix: a unitless `line-height`, lower for headings (about 1.1–1.25) than body (about 1.4–1.6), opened up a little for long measures.
- **Letter-spacing.** Capitals and small text get a little more space; large display type gets a little less. Lowercase body text is left alone. Lenses: tracked-out lowercase; all-caps labels set tight; big headings that look gappy. Fix: positive `letter-spacing` in `em` on caps and small labels (about `0.05em`), slightly negative on display sizes.
- **Widows and runts.** `layout-check` owns these, because they move with width: see its "Widows and orphans" step.

## Justification and hyphenation

- **Justify only with hyphenation.** Justified text without hyphenation opens uneven gaps between words, which line up into rivers down the column, worst on narrow screens. Lenses: gappy justified paragraphs at phone widths. Fix: `text-align: start`, or keep the justification and add `hyphens: auto`, which needs a correct `lang` attribute on the page to work.
- **Hyphenation needs a language.** Lenses: `hyphens: auto` set, but no `lang` on `<html>`, or the wrong one, so nothing hyphenates or words break in the wrong places. Fix: set `lang` to the content's language.

## Paragraphs

- **One signal for a new paragraph.** Either a first-line indent or space between paragraphs, not both, and no indent on the first paragraph after a heading. Lenses: indented paragraphs with space between them too; an indent straight after a heading. Fix: remove one of the two; for indents, `p + p { text-indent: 1em; margin-block-start: 0; }`. Which signal to use is the author's taste.

Faked bold and italic, figures, and kerning and ligatures are in `../font-features/SKILL.md`; quotes, dashes, symbols, spacing and hanging punctuation in `../typographic-marks/SKILL.md`.

Source: Robert Bringhurst, [*The Elements of Typographic Style*](https://en.wikipedia.org/wiki/The_Elements_of_Typographic_Style), on lines, justification and paragraphs.
