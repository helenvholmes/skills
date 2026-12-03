---
name: font-loading
description: "Check how a website loads its web fonts — only the weights and styles it uses (or one variable font instead of a family of files), font-display so text shows while fonts load, the main face preloaded, files in WOFF2 and subset to the characters the site needs — measured per page in what fonts actually download. Use this whenever the user asks about web font performance, font file size, invisible or flashing text while fonts load (FOIT or FOUT), font-display, preloading fonts, subsetting, or Google Fonts versus self-hosting."
---

# Font loading

Fonts are often the second-heaviest thing a page loads, and until they arrive, text is invisible or shifts when they swap in. This check makes the site load only the faces it uses, as small as they can be, and show text straight away. It doesn't change which typefaces the site uses: that's the author's. Read `../audit/references/principles.md` first if it's there.

Faked bold or italic, where a face the page asks for isn't loaded at all, belongs to `font-features`.

## 1. Measure what loads

Read how fonts are loaded (`@font-face` rules, a font service's link, `next/font` or similar). Build for production, and on each page, with cache disabled, list every font file downloaded: its family, weight and style, format and size, and whether it was preloaded.

## 2. What a site needs

- **Only what's used.** Whole families where one weight or a variable font would do are the usual waste. Compare the faces loaded with the weights and styles the CSS actually uses.
- **`font-display`.** Every `@font-face` sets it (`swap` for body text, or `optional` where a brief fallback is better than a late swap), so text never waits invisible for a file.
- **The main font preloaded.** The face used for body text, or the hero heading, takes `<link rel="preload" as="font" type="font/woff2" crossorigin>`, so the browser fetches it before it reads the CSS. Preload one or two files, not every face.
- **WOFF2, subset.** Serve WOFF2 only; every current browser reads it. A font with many scripts the site doesn't use can be subset to the characters it needs, often to a fraction of its size.

## 3. Report and fix

Use the shape in `../audit/SKILL.md` when running inside an audit, under `Performance`. Give a table of the font files each page downloads, with sizes, and what it would download fixed. On its own, use the headings Serious, Moderate, Minor, Already good, Not checked.

Change nothing until the user picks, make each change on its own so it can be reverted, and after fixing, measure again and give before and after. Never commit or push unless asked.
