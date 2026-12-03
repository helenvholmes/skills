---
name: accessibility-audit
description: "Audit a whole website against WCAG 2.2 AA the way a careful human tester would — an automated axe scan of every page in every theme and colour scheme and the browser's default text size, then the focused checks in turn: contrast-check (the palette, states and selected text), keyboard-pass (a real Tab-key pass), semantic-html (the right element for each job) and target-size (24×24 CSS px), with reflow from layout-check and reduced motion from reduced-motion. Use this when the user asks for a full accessibility or a11y audit, WCAG or ADA compliance, or \"is this accessible?\". For one area (just contrast, just the keyboard), use that skill directly."
---

# Accessibility audit

Automated tools catch maybe a third of real problems, and they miss whole classes of them silently (contrast during a fade-in, focus that lands somewhere invisible). This skill runs axe and the text-size check itself, then runs the focused skills that catch the rest, one at a time. Read `../audit/references/principles.md` first if it's there: deliberate design choices get reported differently.

The scripts referred to below are in `scripts/`. They're snippets for the page itself: paste them into whatever runs JavaScript in the page for you (a browser automation tool, or the devtools console).

## 1. Map what to test

- Every page, including the 404 page, and any page reachable only by URL.
- Every theme × colour scheme. If the site picks a theme per visit or at random, find the mechanism (often `localStorage` or a `data-` attribute on `<html>`) so you can force each one. A site that moves to the next theme on every load needs the stored value set to the one *before* the theme you want.
- Every menu, dialog and form, opened.

Every step below uses this map, so make it once and pass it along.

## 2. Automated scan, every combination

Use `scripts/axe-sweep.js`. It loads each page in a hidden same-origin iframe, turns off animations and transitions (otherwise axe reports contrast as "incomplete" for anything mid-fade), injects axe-core, and returns the violations. Edit the `PAGES` list and the `setTheme` hook at the top. Then run it once per colour scheme, switching the scheme with your browser tool's emulation (an iframe inherits the scheme of its tab).

If injecting axe fails, the site probably has a Content-Security-Policy, often as a `<meta>` tag. That's good for the site and bad for testing. Don't weaken the real policy: make a production build, copy it to a scratch folder, strip the CSP `<meta>` from the copy's HTML, serve that copy locally, and scan it. The copy is what ships, minus the policy.

Read every violation; don't just count them. Note which ones axe got right but described vaguely, and which are false positives (rare, but say why).

axe checks contrast only for what's on screen in its 1280×800 frame. Fixed, sticky and scroll-revealed elements (footers especially) may never be in view during the scan, so a pass there means nothing: `contrast-check` measures their colours directly.

## 3. Text size

Every font size is in `rem`; the rule and its reasoning are in `../audit/references/principles.md` under "Text follows the reader's text size". Run `scripts/text-size.js`: it simulates a browser default of 24px instead of 16px and lists the text that stays **stuck**. Then read the CSS for the causes the page might hide: `font-size` in `px`, `clamp()` bounds in `px`, and a `px` font size on `html`.

Report all stuck text as one **moderate** finding (WCAG 1.4.4 Resize Text): the count of stuck elements, the sizes, and the files and lines that set them. Page zoom still works, which is why it's moderate rather than serious. It's never a "your call" finding, even when the sizes match a design (the principle says why). The fix converts font sizes and `clamp()` bounds to `rem` and line heights to unitless numbers; after fixing, run the script again and report the stuck count, which should be 0.

## 4. The focused checks

Run each of these in turn, following its own instructions and the map from step 1. Finish one before starting the next, so each gets your full attention:

1. `contrast-check`: every text-on-background pair in every theme and state, focus indicators, and selected and highlighted text, with the nearest passing colour for each failure.
2. `keyboard-pass`: Tab through every page with real key presses, and log where focus goes.
3. `semantic-html`: the right element for each job, and names for everything.
4. `target-size`: every pointer target against 24×24 CSS px, at desktop and phone widths.

Two more WCAG checks belong to skills that own them. Inside an `audit` that picked those skills, leave these to them; otherwise do the short version here:

- **Reflow at 320px** (WCAG 1.4.10): `layout-check` sweeps 320px with everything else. Without it, check at least 320px wide: nothing scrolls sideways, nothing is cut off.
- **Reduced motion**: `reduced-motion`, which `motion-review` runs. Without either, run `reduced-motion` yourself; if that skill isn't installed, turn on reduced-motion emulation and walk the site: movement, scaling and infinite animations stop, and fades can stay. If your browser tool can't emulate it, review the `prefers-reduced-motion` queries and every script that animates, and say under "Not checked" that it was reviewed in code, not watched.

Collect the findings from every step into one report rather than reporting per skill.

## 5. Report

Use the shape in `../audit/SKILL.md` if you're running as part of an audit; otherwise the headings Serious, Moderate, Minor, Already good, Not checked. For contrast, a table of every theme with its ratios beats prose. Always list under "Not checked" what only a person can test: a screen reader (VoiceOver: Cmd+F5 on macOS, triple-click the side button on iPhone), a forced-colours or high-contrast mode, and voice control.

## Out-of-scope pages

If the site links to sections it doesn't build (archived versions, other projects on subpaths or subdomains), list them under "Not checked" as out of scope. If the user asks for them too, scan each front page with axe and report the results in a short separate table. Don't fix them unless asked; they often belong to other repos.
