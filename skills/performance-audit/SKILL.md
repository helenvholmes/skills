---
name: performance-audit
description: "Make a whole website as fast as it can be — first prune what it no longer uses, then measure exactly what each page downloads (gzipped JavaScript, CSS, fonts, images, HTML) and run the focused checks in turn: bundle-size (JavaScript that loads where it shouldn't, oversized dependencies, the framework floor), responsive-images (srcset, sizes, AVIF and WebP, lazy loading) and font-loading (only the faces used, font-display, preload, WOFF2). Use this whenever the user asks about speed, performance, page weight, Lighthouse or Core Web Vitals, or \"why is this slow\". For one area (just images, just the bundle), use that skill directly."
---

# Performance audit

Most sites that feel heavy are carrying things they no longer use. Measuring before pruning gives misleading numbers and fixes in the wrong order, so this audit prunes first, measures every page once, then runs three focused checks, one at a time. Read `../audit/references/principles.md` first if it's there.

## 1. Prune first

Run the `prune` skill (`../prune/SKILL.md`) before measuring, and measure only after the user has decided what to remove. Its unused pages, assets, fonts and packages change what ships; its dead-code and dead-test findings don't change page weight, so if the user only wants speed, those can wait. Inside `audit`, prune has already run as its own check: use its results and go straight to measuring.

## 2. Measure each page

After pruning, build for production and measure what a modern browser downloads per page, gzipped (or brotli, if that's what the host serves):

| What | How |
|---|---|
| JavaScript | Sum the scripts each page loads, including chunks loaded on startup. Exclude legacy polyfills modern browsers skip. |
| CSS | Sum the stylesheets. |
| Fonts | Count the preloaded and immediately used files, and their size. |
| Images | Above-the-fold images, and whether the rest lazy-load. |
| HTML | The page itself. |
| On-demand chunks | Listed separately: what a feature downloads when it's first used (a hover preview, a modal, a map). Lazy loading moves the cost; the visitor who triggers it still pays it. |

Use the build output and the files themselves (`gzip -c file | wc -c`), or the browser's network panel with cache disabled. Give real numbers in a table; "the bundle is large" isn't a finding. The focused checks use this table, so make it once and pass it along.

## 3. The focused checks

Run each in turn, following its own instructions. Finish one before starting the next, starting with whichever is the biggest share of the table:

1. `bundle-size`: heavy libraries on every page, oversized dependencies with their smaller replacements, features loaded on devices that can't run them, animation libraries doing what CSS can, and the framework's own floor.
2. `responsive-images`: the right file for each width, AVIF and WebP, dimensions set, and what loads eagerly or lazily.
3. `font-loading`: only the faces used, `font-display`, the main face preloaded, WOFF2.

CSS rarely needs a check of its own; if it's a large share of the table, look for a framework's whole stylesheet shipped to every page, or styles for pages that no longer exist (which `prune` finds).

Collect their findings into this report rather than reporting per skill.

## 4. Report and fix

Use the shape in `../audit/SKILL.md` when running inside an audit. Lead with the per-page table, then the biggest wins first. After fixing, re-measure and show before and after.

Note anything that needs a real device: the numbers above are download sizes; how fast a mid-range phone runs the JavaScript is a separate question, and a fast laptop hides it.
