---
name: audit
description: Run every pre-ship check on a website or web app — layout across breakpoints, accessibility, motion, typesetting, unused code, performance, security, real client data on public pages, the basics (favicon, 404, link previews), copy, portfolio case studies and a design critique — after letting the user pick which checks to run (all by default), and return one report ranked by severity, then fix only what the user approves. Use this whenever the user asks to audit, QA, review, check, or "go over" a site before shipping or after a big change (a redesign, a stack migration, a new page), asks "did we miss anything?", or wants to re-run the audits they ran before. Prefer it over running the individual check skills one by one when the request covers more than one area.
---

# Audit

One command that runs every skill in this plugin and reports back once. The individual checks are separate skills, so each can also be run on its own:

| Skill | What it covers |
|---|---|
| `layout-check` | Every width from 320px to 2560px with the real content: no sideways scroll, nothing overlapping, columns that line up |
| `accessibility-audit` | WCAG 2.2 AA: automated scan of every page in every theme and text size, then `contrast-check` (palette contrast, selected text included), `keyboard-pass` (a real keyboard pass), `semantic-html` and `target-size` in turn. Reflow comes from `layout-check` and reduced motion from `reduced-motion` |
| `motion-review` | Whether each animation flickers, moves content under the pointer or makes someone wait, then `reduced-motion` (the setting, and motion that never stops) and `motion-performance` (dropped frames, work off screen) in turn |
| `typesetting` | How the type is set: measure, leading, letter-spacing, justification and paragraphs, then `typographic-marks` (curly quotes, dashes, ×, −, …, non-breaking spaces, hanging punctuation) and `font-features` (tabular figures, faked bold or italic, kerning and ligatures) in turn |
| `prune` | Unused pages, components, assets, fonts, exports and packages, code that never runs, and tests that never run or test code that's gone |
| `performance-audit` | Measuring what each page downloads, once pruned, then `bundle-size`, `responsive-images` and `font-loading` in turn |
| `security-audit` | Unused risky features and what visitors can touch, then `dependency-audit` (advisories, lockfile drift), `security-headers` (headers and CSP), `secrets-scan` and `private-pages` in turn |
| `anonymize-data` | Real client data on public pages: people's names, faces and emails, customer records and figures in screenshots, internal URLs, NDA'd work, metadata and filenames, through `anonymize-text` and `anonymize-images` in turn. On its own it builds a separate page to accept or reject each anonymizing recommendation |
| Basics sweep | Site icons checked the way `site-icons` does, the 404 page, and link previews checked the way `social-preview` does |
| `copywriting` | Weighted suggestions on the words: headlines, calls to action, link and button text, against the author's voice first |
| `case-study-review` | Weighted suggestions on portfolio case studies, read the way a hiring manager reads them. Only when the site has case studies |
| `design-critique` | Weighted suggestions, not failures: hierarchy, spacing, type, grids, colour and detail, judged against the author's taste first |

Before starting, read `references/principles.md`. It describes how this author wants audits done, and it overrides generic best practice wherever they disagree. The single most important rule: decisions the author made on purpose are not findings.

## 0. Pick the checks

The audit runs every check in the table by default. Let the user narrow it before you start:

- **If the request already says**, use that and don't ask: "audit everything" or "run all of them" means all twelve; "everything but performance" or "just accessibility and security" means those.
- **Otherwise, ask** with your question tool (`AskUserQuestion` in Claude Code). First, one single-choice question, "Which checks should this audit run?", with the options **All 12 checks (Recommended)** and **Choose which to run**. If they choose, ask once more with three multi-select questions, every option a check:
  - **Page checks:** Layout, Accessibility, Motion, Typesetting
  - **Code and data:** Prune, Performance, Security, Client data
  - **Reviews:** Basics sweep, Copywriting, Case studies, Design critique

  Put a few words under each option saying what it covers, from the table. If nothing comes back ticked, ask again rather than running nothing.
- **If there's no way to ask** (a scheduled or headless run), run all of them and say so at the top of the report.

Run only what was picked. Where one check normally builds on another that wasn't picked, don't pull it in: measure performance without pruning first and say the numbers include unused files; run the design critique without `typesetting`. List every check that wasn't picked in the report's `checks` with `"skipped": "Not picked for this run"`, so the page shows what was left out.

## 1. Understand the project

Spend a few minutes learning the site before testing it. You need to know:

- **The stack** and how to run it: a dev server, and a production build you can serve locally.
- **Every page.** Read the routes, not just the nav: orphaned pages still ship. Note redirects and rewrites too.
- **Every theme.** Light and dark at minimum, and any others (some sites rotate colour themes per visit, or have a high-contrast mode). Find how the theme is chosen so you can force each one.
- **What's out of scope but linked.** Archived versions, subdomains, sections served from other projects. List them under "Not checked". If the user asks for them too, give each front page a quick axe scan in a short separate table, not a full audit.
- **What the author decided on purpose.** Read code comments, the README, CLAUDE.md or similar, and recent commit messages. Timings, easings, sizes and colours that come with a reason ("matches the design", "from the Figma file", "300ms so the change is seen") are decisions. Keep a list; you'll need it to avoid reporting them.
- **What the case studies are for**, if the case study review was picked and the site has case studies. `case-study-review` asks "What are you going for?" (getting hired, or getting contracting work), and the answer changes what it looks for. Ask it here, once, with your question tool, before any check starts, so nothing stops the run later. If there's no way to ask, review for getting hired and say so in the `Case studies` note.

## 2. Run the checks

Run each picked check in this order, following its own instructions. Layout comes first because overflow and broken breakpoints distort every later measurement; prune comes before performance because unused files and packages distort its numbers; security and client data come after prune, so they don't report on files that are about to go. The suggestions come last, once the problems are known, so they don't polish something already failing; the design critique doesn't call `typesetting` again inside an audit.

1. `layout-check`
2. `accessibility-audit`, which runs `contrast-check`, `keyboard-pass`, `semantic-html` and `target-size` itself. File their findings under `Accessibility`
3. `motion-review`, which runs `reduced-motion` and `motion-performance` itself. File their findings under `Motion`
4. `typesetting`, which runs `typographic-marks` and `font-features` itself. File their findings under `Typesetting`
5. `prune`
6. `performance-audit`, which runs `bundle-size`, `responsive-images` and `font-loading` itself. File their findings under `Performance`
7. `security-audit`, which runs `dependency-audit`, `security-headers`, `secrets-scan` and `private-pages` itself. File their findings under `Security`
8. `anonymize-data`, which runs `anonymize-text` and `anonymize-images` itself, filing its findings under `Client data` in this report, each with its recommendation in `fix` and the reason in `why`. Inside an audit it only reports; anonymizing waits for step 4 like every other fix
9. The basics sweep, below
10. `copywriting`, reviewing (its step 2b), not writing. File each suggestion under `Copy` with a `weight`, its fundamental as the `basis`, the line quoted in `body` and the rewrite in `fix`. Don't ask its own question; the audit asks once at the end
11. `case-study-review`, on each case study, if the site has any. File each suggestion under `Case studies` the same way, with the part of the story it's about as the `basis`: `Lovin: problem before solution` when the goal is getting hired, `Clients: results` when it's contracting work (`case-study-review` has both checklists). Use the goal asked in step 1 and don't ask `case-study-review`'s own question; the audit asks once at the end. With no case studies, mark it skipped: "No case studies on this site"
12. `design-critique`, adding its suggestions after the findings

Skip a picked check only when it truly can't apply (no motion at all on the site, say), and say in the report that you skipped it and why.

### When a step is refused or fails

A refused command, a tool that won't install, a script that errors or a check that times out is a hiccup, not the end of the audit. Every other check still runs, and the report still gets built, published and opened.

- **Finish the check another way.** Use the fallback the check's skill names, or the closest manual method (grep through imports when `knip` can't run), and carry on with the rest of its steps. Drop the check only if nothing of it can run.
- **Don't get around a refusal.** Don't reword the same command, run it through another tool, or hand it to another agent. A refusal stands until the user approves the step.
- **Say what happened.** Give the check a `note` saying what didn't run, why (the error or refusal, in a line) and what you did instead. Add a line to `notChecked` saying what would make the check complete (approve the command, install the tool, run it again in the main session), and say it in one line of the chat summary too.
- **If checks run in parallel agents**, give each agent these rules in its brief. An agent that stops early or returns nothing is a hiccup too: keep the other agents' results, run what's missing yourself if you can, and otherwise mark the check with a `note`. Agents running in the background can't show a permission prompt, so a command that needs approval (a package `npx` downloads to run, say) is refused there rather than asked. Run steps that may need approval in the main session, where the user can approve them.

### The basics sweep

Sweep every page for the basics: small things no single check owns, and easy to ship without because nothing breaks. File these findings under `Basics`.

- **Site icons.** Follow `site-icons` steps 1 and 2: run its `check-icons.mjs` on the home page for the favicon, `/favicon.ico`, apple-touch-icon, manifest and theme-color with each file's real size, and check every page links the same icon. File what it finds here, under `Basics`.
- **404 page.** Request a path that doesn't exist (`/this-page-does-not-exist`) and check three things: the server answers with status 404, not 200 (a "soft 404" gets indexed by search engines as a real page); the page is the site's own, with its nav or at least its name and a link home, not the host's or framework's default; and it uses the same layout, fonts and theme as the rest of the site. A single-page site needs one too, since any mistyped or old link lands there.
- **Link previews.** Every page someone might share has Open Graph and X card tags in the HTML the server sends, and a share image that loads and still reads at phone-feed size and as a square thumbnail. Follow `social-preview` steps 2 and 3: run its `check-preview.mjs` on each page and look at the image with `preview-crops.mjs`. File what it finds here, under `Basics`.

Collect findings as you go rather than writing a report per check. For each one, keep: what's wrong, the concept it breaks and that concept's rule, where (file and line, page, theme, width), the evidence (a measured number, a screenshot, a tool's output), who it affects, and the fix. A finding without evidence is a guess (see "A finding needs evidence and a name" in `references/principles.md`).

For any finding you can see on the page (an overflow, a contrast failure, a misaligned edge, a missing focus ring), take a cropped screenshot as you find it and note the width, theme and state you took it in. It goes in the report as the finding's `image`, and it's the "before" you'll compare against once it's fixed.

## 3. Report

The report is a page the user can read, filter and pick fixes from, built from data so every report has the same shape.

**Every run ends with the report open in front of the user.** People running the audit wait for that page; without it they can't tell whether the audit finished. So build and show it even when a check was refused, failed or came back empty (say so on the page and in chat), and don't stop between the checks and the report to ask questions or report progress. Anything that came up mid-run goes in the report and the chat summary, after the page is open. Once it's published, open it for the user (with the Artifact tool's `open` action, or in their browser for a standalone file).

1. **Write the findings as JSON**, in the format in `references/report-format.md`. Save it somewhere disposable (a scratch or temp folder), never in the project.
2. **Build the page:** `node scripts/build-report.mjs <report.json> <report.html>`. The script checks the data and says exactly what's wrong if something doesn't fit; fix the JSON and run it again.
3. **Show it:**
   - If you have a tool for publishing Artifacts, publish `report.html` as one (icon: `checklist`; description: one sentence naming the site and the counts). It's private to the user unless they share it. Don't run a design pass on it: the template is the design.
   - Otherwise, build with `--standalone` and open the file in the user's browser.
   - If neither is possible, give the report as Markdown in the same shape: a summary, then Serious, Moderate, Minor, the suggestions by weight, Already good and Not checked.
4. **In chat**, give the summary sentence, the link or file path, and the question. Don't paste the whole report again.

What goes in each section:

- **Serious:** failures that block someone from using the site, that fail WCAG AA, or real security holes.
- **Moderate:** real problems with a workaround, or that affect fewer people.
- **Minor:** polish, and small wins.
- **Suggestions:** from copywriting, the case study review and the design critique, grouped by weight after the problems, as `design-critique` defines the weights.
- **Already good:** what was checked and holds up. Keep it short, but include it: it tells the user what was covered.
- **Not checked:** what needs a person or a device you don't have (a screen reader, a high-contrast mode, a real phone), what a tool couldn't do (reduced-motion emulation, say), and anything out of scope that you noticed.

Within each finding, lead with what's wrong in plain words, then the number that proves it, then the fix. Give file paths with line numbers.

Name the concept behind every finding, and its rule, as "A finding needs evidence and a name" in `references/principles.md` describes. The rule should be precise enough that the fix follows from it; if you can't name a concept, say the finding may be a preference, or drop it.

Use a table when several items share the same columns (contrast ratios per theme, sizes per page), and swatches for every contrast finding. Separate the objective failures from the design calls: a colour that fails 4.5:1 is objective, but *which* colour replaces it is the author's call, so mark it `yourCall` and say what you'd pick and why.

Never put a secret's value in the report, even a dead one: name the file and commit instead. The same goes for client data: describe it and cover it in the crop, as `anonymize-data` says.

## 4. Ask, then fix

Don't fix anything until the user says which findings to act on. Design suggestions picked to apply or not are handled as `design-critique` says, including its offer to add a reason to the taste file. Copy and case study changes that need a fact only the author has are asked for one at a time, as `copywriting` and `case-study-review` say. Client data is anonymized as `anonymize-data` step 7 says. The report page gives each finding a "Fix this" box and a "Won't fix" box, and copies a request like "Fix findings 1, 3 and 7, and mark finding 5 as won't fix, in the example.com audit"; the numbers match the report. Then:

- For each finding marked won't fix, change nothing in the code. Set its `wontFix` to `true`, or to the user's reason if they gave one (don't ask for one), and rebuild the report with the fixes below so it moves to the Won't fix group.

- Fix in small, separate changes the user could revert one at a time. This author likes to try a change, look at it, and back it out if it's wrong.
- For colour fixes, find the closest passing colour rather than inventing a new one (`contrast-check` has a script for this).
- After fixing, re-run the checks that produced the findings and say what changed, with the new numbers.
- For each fixed finding that has a before screenshot, take the after one at the same width, theme, state and crop, and add it as `after`. Rebuild the report and publish it to the same Artifact, so the user can see every change side by side without rerunning anything. If an after shot shows the fix didn't land, or broke something nearby, say so rather than adding it.
- Delete any scaffolding you made to test (demo pages, worst-case data files, temporary server configs) unless the user asks to keep it.
- Never commit, push, or deploy unless asked. When the user does ask, write commit messages that explain why, not just what.

## When the request is narrower

If the user asks for one area ("just check accessibility"), run that one skill directly; this skill is for more than one. If they ask to re-run audits after a change, re-run the checks the last audit ran (don't ask again unless they want a different set), and compare against the earlier findings: what's fixed, what's new, what's still open.
