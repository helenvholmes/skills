---
name: typographic-marks
description: "Check and fix the small marks in a website's text, after the Chicago Manual of Style — curly quotes and apostrophes facing the right way, em dashes closed up and en dashes in ranges, × for dimensions, − for negatives, … as one character, non-breaking spaces between a number and its unit, and hanging punctuation — fixing them in the source text or the site's smart-quotes converter, never inside code. Use this whenever the user asks about smart or curly quotes, apostrophes, em or en dashes, hyphens, the multiplication or minus sign, ellipses, non-breaking spaces, or hanging punctuation."
---

# Typographic marks

Small marks the reader never notices when they're right, and notices as sloppiness when they're wrong. They have a right answer, so this check reports them as problems, not suggestions. Read `../audit/references/principles.md` first if it's there: a mark the author set on purpose (a straight quote in a code-styled heading, say) stays.

`scripts/marks.js` is a snippet for the page itself: paste it into whatever runs JavaScript in the page for you (a browser automation tool, or the devtools console).

## 1. Find where the words come from

Marks are fixed where the text lives, so find that first: hand-written HTML, Markdown or MDX, a CMS, or an API. Find out whether a build step already converts quotes and dashes (a Markdown "smartypants" or "typographer" option, say), because then a straight quote on the page means the converter missed something or is switched off. Note the page's `lang`: quote styles depend on it.

## 2. Find the candidates

Run `scripts/marks.js` on every page. It lists each kind of wrong mark it finds in the visible text, outside `code`, `pre`, `kbd` and `samp`, with a snippet of the text around it. Then read the source as well, because the rendered page can hide a converter's mistakes, and the fix goes in the source either way.

The script finds candidates; you decide what's a finding. A straight quote in a quoted code sample, an `x` that's really the letter, or a hyphen that's really a hyphen ("x-ray", "-webkit-") isn't one.

## 3. The rules

Cite each as `Marks: <name>`.

- **Em dashes close up.** An em dash in a sentence touches the words on both sides: "the result—not the tool". Ranges take an en dash, also unspaced: "2019–2024". Lenses: spaced em dashes ("the result — not the tool"); a hyphen or double hyphen standing in for a dash ("the result - not the tool", "the result--not the tool"); a hyphen in a range ("2019-2024").
- **Curly quotes and apostrophes, facing the right way.** Quotation marks and apostrophes are curly (“ ” ‘ ’), not the straight marks a keyboard types. An apostrophe that stands in for missing letters always curls like a closing quote, even at the start of a word. Feet and inches take primes (′ ″), not quote marks. Lenses: straight `"` and `'` in body copy, headings or buttons; a backwards apostrophe in "‘90s" or "‘til" (should be "’90s", "’til"). A converter fixes most of them; check afterwards for apostrophes at the start of words, which converters often get backwards.
- **Real symbols, not stand-ins.** A multiplication sign for dimensions and multiples, a minus sign for negative numbers, and an ellipsis as one character. Lenses: "1920x1080" or "3x faster" (should be "1920×1080", "3× faster"); a hyphen as a minus ("-5°" for "−5°"); three full stops for "…".
- **Non-breaking spaces where a break would mislead.** A number stays on the line with its unit, and short fixed phrases stay together. Lenses: "10" at the end of one line and "km" at the start of the next; "p." split from its page number; a currency code split from its amount. Fix: a no-break space (U+00A0, or `&nbsp;`) in those spots only. This is for meaning, not for fixing a stranded last word: hand-placed `&nbsp;`s for widows break when the width or copy changes, which is why `layout-check` fixes those with CSS.
- **Hanging punctuation.** Opening quotation marks, bullets and similar marks sit in the margin, so the letters line up with the text edge. Lenses: a pull quote or blockquote whose first line looks indented by its opening quote mark; list bullets that push the text in so it no longer lines up with the paragraphs around it. Fix: `hanging-punctuation: first` where the browser supports it (only Safari, as of writing), and a negative `text-indent` the width of the mark (about `-0.4em` for a curly quote; check it at the actual font) on elements that always start with one.

## 4. Look at them in place

Screenshot and zoom in on dashes and apostrophes at the size and weight they're shown, since some fonts draw them badly, and on blockquotes, pull quotes and lists against the text edge around them for hanging punctuation.

## 5. Report

Use the shape in `../audit/SKILL.md` when running inside an audit, with `area: "Typesetting"`. Group repeated marks into one finding per rule, with a few examples and the count, rather than one finding per quote mark. Marks are **minor**. On its own, use the headings Serious, Moderate, Minor, Already good, Not checked.

## 6. Fix only what the author picks

Change nothing until the author says which to act on. Then fix each rule on its own, so it can be reverted alone, where the text lives: the HTML, Markdown or content files, or the converter's settings if the site has one. Never rewrite text inside `code`, `pre` or `kbd`. After fixing, run `scripts/marks.js` again on the same pages and give the before and after counts. Never commit or push unless asked.

Source: [*The Chicago Manual of Style*](https://www.chicagomanualofstyle.org/) on dashes, quotation marks, symbols and spacing; Robert Bringhurst, [*The Elements of Typographic Style*](https://en.wikipedia.org/wiki/The_Elements_of_Typographic_Style), on hanging punctuation.
