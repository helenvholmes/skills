---
name: bundle-size
description: "Find the JavaScript a website ships that it doesn't need — heavy libraries pulled into every page by one feature or a barrel file, dependencies far bigger than the job the code gives them (with the smaller replacement and before and after sizes), features downloaded on devices that can't run them, animation libraries doing what CSS can, and the framework's own runtime floor, saying plainly when a lighter stack would serve the site better. Use this whenever the user asks about bundle size, JavaScript weight, code splitting, lazy loading, tree shaking, a library that's too big, or whether to change frameworks."
---

# Bundle size

JavaScript is the most expensive thing a page downloads: it has to be parsed and run, not just fetched, and a fast laptop hides what that costs on a phone. This check finds what ships that doesn't need to, names what would replace it, and measures the difference. Read `../audit/references/principles.md` first if it's there.

## 1. Measure what each page loads

Build for production. For each page, sum the scripts it loads, gzipped (or brotli, if that's what the host serves), including chunks loaded on startup and excluding legacy polyfills modern browsers skip. List on-demand chunks separately: what a feature downloads when it's first used (a hover preview, a modal, a map). Lazy loading moves the cost; the visitor who triggers it still pays it.

Use the build output and the files themselves (`gzip -c file | wc -c`), or the browser's network panel with cache disabled, and a bundle analyser if the build has one, to see what each chunk is made of. If `performance-audit` has run, use its per-page table.

## 2. Find what loads where it shouldn't

- **Heavy libraries on every page** that only one feature uses. A barrel file (an `index.ts` that re-exports everything) often pulls a WebGL or charting library into every page that imports anything from it.
- **Oversized dependencies:** a library far bigger than the job the code gives it. For every dependency that reaches the browser, including on-demand chunks, compare its bundled size with what the code actually calls: a 3D engine drawing one textured plane, a date library formatting one date, a chart library drawing one sparkline, a utility library for two functions. Name the smaller replacement (a few dozen lines of plain WebGL, `Intl.DateTimeFormat`, an inline SVG, native array methods) with before and after sizes, and what the swap would take to build and test. Report it even when the library already loads on demand.
- **Features that can't run on a device but load anyway:** a hover effect downloaded on phones, a desktop-only preview loaded at narrow widths. Load these on demand, behind a check for the capability (`matchMedia('(hover: hover)')`, a width, WebGL support), and ideally only on first use.
- **Animation libraries doing what CSS can.** Fades and staggered entrances in CSS cost nothing to download and run off the main thread.

## 3. The framework floor

Some frameworks ship a fixed runtime before any of the site's own code: a client-side router, a hydration runtime, the UI library itself. Measure that floor. If the site is mostly static content and the floor is most of the JavaScript, say so with numbers, and name a lighter option that suits the site (for a mostly-static site, a framework that ships no JavaScript by default and adds it only for interactive pieces). Give an honest comparison: what each page would weigh, what moving costs (which parts port easily, which need decisions), and what features map to what. The author is open to changing stacks when the numbers justify it.

## 4. Report and fix

Use the shape in `../audit/SKILL.md` when running inside an audit, under `Performance`. Give real numbers in a table: "the bundle is large" isn't a finding. Lead with the biggest wins. On its own, use the headings Serious, Moderate, Minor, Already good, Not checked, and list a real mid-range phone under "Not checked": these are download sizes, and how fast a phone runs the JavaScript is a separate question.

Change nothing until the user picks, make each change on its own so it can be reverted, and after fixing, rebuild and give each page's JavaScript before and after. Never commit or push unless asked.
