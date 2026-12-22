# skills

Pre-flight skills for shipping on web: accessibility, motion, layout, typesetting, unused code, performance, security and real client data for sites, copy, case study and visual design/ux design review for pages, a resume review, and share images, site icons, brand images and press kits for launch. One command, [`audit`](skills/audit/SKILL.md), runs all of them (or the ones you pick) and returns a single report ranked by severity, then fixes only what you approve. Heavily borrows from others' skills such as [poteto](https://github.com/poteto/how) and [emil](https://github.com/emilkowalski/skills) albeit with my own flavor.

Alongside the site checks: skills for the repo itself (an `AGENTS.md` for agents, the files every codebase should have, and the GitHub settings around it), for thinking an idea through before committing to it, and for writing, reviewing and editing short-form video.

## The skills

### Audit

| Skill | What it checks |
|---|---|
| [`audit`](skills/audit/SKILL.md) | Asks which of the twelve checks below to run (all of them by default), runs them in order and reports once |

The twelve checks fall into the same three groups `audit` asks you to pick from.

### Page checks

<table>
<thead>
<tr><th colspan="2">Skill</th><th>What it checks</th></tr>
</thead>
<tbody>
<tr><td colspan="2"><a href="skills/layout-check/SKILL.md"><code>layout-check</code></a></td><td>Every width from 320px to 2560px with your real content: sideways scrolling, overlap, alignment, widows and orphans, awkward ranges between breakpoints</td></tr>
<tr><td colspan="2"><a href="skills/accessibility-audit/SKILL.md"><code>accessibility-audit</code></a></td><td>WCAG 2.2 AA: axe on every page in every theme, and text size (every font size in rem), then the four focused checks below, one at a time. Reflow comes from <code>layout-check</code> and reduced motion from <code>reduced-motion</code>.</td></tr>
<tr><td></td><td><a href="skills/contrast-check/SKILL.md"><code>contrast-check</code></a></td><td>Contrast for the whole palette, not just the page: every pair in every theme, hover and focus states, focus rings, and selected and highlighted text. Fixes failing colours with the nearest passing one.</td></tr>
<tr><td></td><td><a href="skills/keyboard-pass/SKILL.md"><code>keyboard-pass</code></a></td><td>A real Tab-key pass through every page, menu and dialog: invisible or hidden focus, order, duplicate stops, traps.</td></tr>
<tr><td></td><td><a href="skills/semantic-html/SKILL.md"><code>semantic-html</code></a></td><td>The right element for each job (buttons, links, headings, lists, forms, landmarks) and a name for everything.</td></tr>
<tr><td></td><td><a href="skills/target-size/SKILL.md"><code>target-size</code></a></td><td>Every pointer target against 24×24 CSS px, with the exceptions sorted out and hit areas grown without changing the look.</td></tr>
<tr><td colspan="2"><a href="skills/motion-review/SKILL.md"><code>motion-review</code></a></td><td>Flicker, content that moves under the pointer, motion that makes people wait, hover that sticks on touch, then the two focused checks below, one at a time.</td></tr>
<tr><td></td><td><a href="skills/reduced-motion/SKILL.md"><code>reduced-motion</code></a></td><td>With reduced motion on, movement stops and helpful fades stay; scripts read the setting and listen for it changing; nothing moves for more than five seconds without a way to pause it.</td></tr>
<tr><td></td><td><a href="skills/motion-performance/SKILL.md"><code>motion-performance</code></a></td><td>Animations that drop frames (properties that force layout or paint, transforms on the main thread) and loops and effects that keep running off screen or when idle, fixed without changing the look.</td></tr>
<tr><td colspan="2"><a href="skills/typesetting/SKILL.md"><code>typesetting</code></a></td><td>How the text is set, after Bringhurst: line length and leading, letter-spacing on capitals, justification without hyphenation and paragraph indents, then the two focused checks below, one at a time. The rules are in <a href="skills/typesetting/references/rules.md"><code>skills/typesetting/references/rules.md</code></a>.</td></tr>
<tr><td></td><td><a href="skills/typographic-marks/SKILL.md"><code>typographic-marks</code></a></td><td>The marks, after the Chicago Manual of Style: curly quotes and apostrophes, dashes, ×, −, …, non-breaking spaces and hanging punctuation, fixed where the text lives.</td></tr>
<tr><td></td><td><a href="skills/font-features/SKILL.md"><code>font-features</code></a></td><td>What the page asks of its fonts: faked bold or italic, tabular figures where numbers line up or change, and kerning and ligatures.</td></tr>
</tbody>
</table>

The skills indented under `accessibility-audit`, `motion-review` and `typesetting` run inside them, and each also works on its own.

### Code and data

<table>
<thead>
<tr><th colspan="2">Skill</th><th>What it checks</th></tr>
</thead>
<tbody>
<tr><td colspan="2"><a href="skills/prune/SKILL.md"><code>prune</code></a></td><td>What the project no longer uses: unused pages, components, assets, fonts, exports and packages, code that never runs (found by reading and by coverage), and tests that never run or test code that's gone. Removes only what you pick, with redirects for old pages.</td></tr>
<tr><td colspan="2"><a href="skills/performance-audit/SKILL.md"><code>performance-audit</code></a></td><td>Runs <code>prune</code> first, then measures what each page downloads, then the three focused checks below, one at a time.</td></tr>
<tr><td></td><td><a href="skills/bundle-size/SKILL.md"><code>bundle-size</code></a></td><td>JavaScript that loads where it shouldn't: heavy libraries on every page, dependencies far bigger than their job (with the smaller replacement), features loaded on devices that can't run them, and the framework's own floor, with a lighter stack named when the numbers justify it.</td></tr>
<tr><td></td><td><a href="skills/responsive-images/SKILL.md"><code>responsive-images</code></a></td><td>The right file for every width: <code>srcset</code> and <code>sizes</code> that match the rendered size, AVIF and WebP with a fallback, dimensions set, and eager or lazy loading in the right places.</td></tr>
<tr><td></td><td><a href="skills/font-loading/SKILL.md"><code>font-loading</code></a></td><td>Only the font files the site uses, <code>font-display</code>, the main face preloaded, and WOFF2, subset where it helps.</td></tr>
<tr><td colspan="2"><a href="skills/security-audit/SKILL.md"><code>security-audit</code></a></td><td>Unused risky features, forms and user input, inline HTML and third-party scripts, then the four focused checks below, one at a time.</td></tr>
<tr><td></td><td><a href="skills/dependency-audit/SKILL.md"><code>dependency-audit</code></a></td><td>Production advisories, ranked by whether the site uses the affected feature, and a lockfile that's committed, in step with <code>package.json</code> and installs cleanly on your host.</td></tr>
<tr><td></td><td><a href="skills/security-headers/SKILL.md"><code>security-headers</code></a></td><td>What the live site sends: a Content-Security-Policy every page still works with, <code>frame-ancestors</code>, nosniff, Referrer-Policy and HSTS.</td></tr>
<tr><td></td><td><a href="skills/secrets-scan/SKILL.md"><code>secrets-scan</code></a></td><td>Keys, tokens and passwords in the working tree, the git history and the browser bundle, and which to revoke rather than just delete.</td></tr>
<tr><td></td><td><a href="skills/private-pages/SKILL.md"><code>private-pages</code></a></td><td>Pages with personal information kept out of search and the sitemap, and closed to anyone without real, server-checked access.</td></tr>
<tr><td colspan="2"><a href="skills/anonymize-data/SKILL.md"><code>anonymize-data</code></a></td><td>Real client data anywhere a stranger can reach it: people's names, emails and faces, customer records and figures in screenshots, internal URLs and tool names, unreleased or NDA'd work, plus metadata, filenames, video frames and PDFs, through the two focused checks below. On its own it builds a separate report page with every anonymizing recommendation and why; you accept or reject each one, add a note, and copy a prompt back. It applies what you accept with consistent fictional stand-ins, replacing the files themselves (and every resized copy) rather than blurring them in the page, says what it can't reach (git history and caches), and saves your decisions to a private file in <code>~/.claude/anonymize-data/</code> so the next run doesn't ask again.</td></tr>
<tr><td></td><td><a href="skills/anonymize-text/SKILL.md"><code>anonymize-text</code></a></td><td>Client names, emails, phone numbers, account numbers, internal URLs and research quotes in every page's text, alt text, meta tags, feeds and inline data, and in filenames, replaced where the text lives.</td></tr>
<tr><td></td><td><a href="skills/anonymize-images/SKILL.md"><code>anonymize-images</code></a></td><td>Every image, video, GIF, PDF and SVG looked at by eye at full size, with OCR and video frames as a second pass, plus their metadata. Fixed by re-exporting with fake data, redrawing or covering solidly, never blurring, and replacing every variant of the file.</td></tr>
</tbody>
</table>

The skills indented under `performance-audit`, `security-audit` and `anonymize-data` run inside them, and each also works on its own.

### Reviews

What a site, and the resume beside it, says and how it looks. Suggestions here are weighted rather than pass or fail.

| Skill | What it does |
|---|---|
| Basics sweep | Part of `audit`, not a skill of its own: small things every page needs: site icons checked the way `site-icons` does, a real 404 page (status 404, the site's own layout and a way home), and link previews checked the way `social-preview` does |
| [`copywriting`](skills/copywriting/SKILL.md) | Writes or reviews the words on a site (headlines, calls to action, about pages, link and button text) using Schwartz's stages of awareness, Ogilvy, Krug, Nielsen Norman Group, Orwell, April Dunford's positioning and Kathy Sierra's *Badass*, with formulas (AIDA, PAS, BAB, FAB, the 4 U's) for drafting. Every suggestion names the principle behind it; the principles are in [`skills/audit/references/copy-fundamentals.md`](skills/audit/references/copy-fundamentals.md). |
| [`case-study-review`](skills/case-study-review/SKILL.md) | Reviews the case studies on a portfolio the way the reader you want reads them. For getting hired, it uses Brian Lovin's [advice on presenting design work](https://brianlovin.com/writing/how-to-give-a-great-product-design-portfolio-presentation): context, the problem before the solution, constraints, what you tried, outcomes, and credit. For contracting work, it uses a [client checklist](skills/case-study-review/references/client-checklist.md): why the client hired you, the work in use, what changed for them, their own words, and whether they came back. It opens a review page with a scorecard per case study, the few changes that matter most, and boxes to answer what only you know, then makes only the changes you pick. |
| [`design-critique`](skills/design-critique/SKILL.md) | Suggestions rather than failures: hierarchy, spacing, type, grids, colour and detail on the rendered pages, judged by your own taste in [`design-taste.md`](skills/audit/references/design-taste.md) first, then Rams, Gestalt, Norman, Bringhurst, Müller-Brockmann, optical adjustments, Albers and Tufte ([`design-fundamentals.md`](skills/audit/references/design-fundamentals.md)). Each suggestion is weighted heavy, medium or light and names its basis. Runs last in `audit`, or on its own as a design critique. |
| [`resume-review`](skills/resume-review/SKILL.md) | Reviews a designer's resume the way its three readers read it: the applicant tracking system that pulls out the text (it extracts the text itself to check), the recruiter's seven-second skim of the top third, and the hiring manager reading the bullets and clicking through to the portfolio. It scores nine parts in a [resume checklist](skills/resume-review/references/resume-checklist.md), from whether the text parses to Bock's XYZ bullets and whether titles and dates agree with the portfolio, against a job posting if you have one. Same review page, then it changes only what you pick and re-checks the exported file. It never makes up a number. Not part of `audit`, since it reviews the resume rather than the site. |

### Launch

For when a site and its brand go out into the world. These make things rather than check them, so they aren't part of `audit`, though its basics sweep runs the checks in `social-preview` and `site-icons`.

| Skill | What it does |
|---|---|
| [`social-preview`](skills/social-preview/SKILL.md) | Gets pages ready to be shared: Open Graph and X card tags on every page, in the HTML crawlers actually read, and a 1200×630 share image built from the site's own colours and type, starting from three or four drafts for the author to pick from. Checks what a crawler sees (including the image's real size, read from the file), shows the image the way feeds shrink it and chat apps crop it to a square, builds a gallery page of every share image on the site drawn as each app's card (iMessage, WhatsApp, Slack, Discord, X, LinkedIn, Facebook, Bluesky), and explains how to refresh previews platforms have cached. |
| [`site-icons`](skills/site-icons/SKILL.md) | Checks and makes the site's icons: a favicon that reads at tab size on light and dark tab bars, `/favicon.ico`, an opaque apple-touch-icon, a manifest with a maskable icon when the site should install, and `theme-color` per theme. Reads what the site serves and each icon's real size, and draws anything missing from the site's own mark. The basics sweep in `audit` runs its check. |
| [`social-kit`](skills/social-kit/SKILL.md) | Makes the images a brand needs on platforms it doesn't control: profile pictures and banners, post, story and carousel templates, App Store and Google Play graphics, Product Hunt, GitHub, email headers and call backgrounds. Asks which platforms first, builds each from the site's own design as an HTML template, renders it at the platform's size (refusing if a font didn't load), and shows it against that platform's crops, covering UI and real display sizes. Every size is in [`sizes.md`](skills/social-kit/references/sizes.md), dated, and marked official or guide. |
| [`press-kit`](skills/press-kit/SKILL.md) | Puts together a press kit: the logo suite (each lockup in full colour, black and white, as SVG, PDF and transparent PNG, named so anyone can find the right one), a brand sheet with clear space, minimum size, colours and misuse, screenshots, headshots and credits, boilerplate and fact sheet, and a `/press` page with one download. Checks the folder for gaps and for files that will break for someone else (live text in an SVG, a logo PNG with a background, font files that can't be shared). |

### Agent setup

For the repo itself rather than the site: what an agent working in it needs to know. Not part of `audit`.

| Skill | What it does |
|---|---|
| [`agents-md`](skills/agents-md/SKILL.md) | Sets up or reviews a project's `AGENTS.md` and Claude Code settings. Reads the repo first (scripts, config, CI, recent commits), asks one question at a time about only what the repo can't tell it (gotchas, what must pass before a commit, what to leave alone, what to ask before doing), and writes an `AGENTS.md` that keeps only those, with `CLAUDE.md` importing it. Reviewing an existing one gives every line a verdict: stale, already said by the repo, a no-op, buried, duplicated, or a "don't" with no "do", plus what's missing. Then a shared `.claude/settings.json`: the project's own commands allowed, env files and keys denied, and a format-on-edit hook. Settings syntax is in [`settings.md`](skills/agents-md/references/settings.md). |

### Repo upkeep

For the codebase and the GitHub repo around it: the files a repo should have, and the settings GitHub should have on purpose rather than by default. Both work on one repo or all of yours, and remember your answers. Not part of `audit`. Run `codebase-maintenance` first: the CI workflow it adds is what `github-maintenance` can then require before a merge.

| Skill | What it does |
|---|---|
| [`codebase-maintenance`](skills/codebase-maintenance/SKILL.md) | Walks through the files a repo should have, or every repo in a folder: a `.gitignore` that fits the stack, and files committed before they were ignored (warning that untracking deletes them from other clones on their next pull); a formatter, Prettier by default, with settings inferred from the code so the reformat stays small, landed as its own commit and kept out of `git blame`; one package manager; a runtime version matching CI and the host; a `.env.example` listed from the code, never from a real `.env`; lint, typecheck and test scripts with a CI workflow that runs them; `.editorconfig`, `.gitattributes` and README basics. Leaves repos with uncommitted work alone, asks a group at a time with the current value and a recommendation, and hands secrets, unused code and vulnerable dependencies to `secrets-scan`, `prune` and `dependency-audit`. Saves your answers to `~/.claude/codebase-maintenance/`. Patterns and formatter setup are in [`gitignore.md`](skills/codebase-maintenance/references/gitignore.md) and [`formatter.md`](skills/codebase-maintenance/references/formatter.md). |
| [`github-maintenance`](skills/github-maintenance/SKILL.md) | Walks through a repo's GitHub settings, or every repo you own: deleting branches after merge and cleaning up the ones left behind, merge methods, a ruleset protecting the default branch (warning a solo maintainer that required reviews lock them out, and requiring only checks that actually run), Dependabot, secret and code scanning, Actions permissions and SHA pinning, who and what has access (collaborators, deploy keys, webhooks, apps, secrets), repo hygiene, local git defaults and archiving. Reads every setting first, asks a group at a time with the current value and a recommendation, lists every change for your yes before making any, then reads each one back. Saves your answers to `~/.claude/github-maintenance/` so the next run asks only about new repos and settings that have drifted. Commands are in [`github-api.md`](skills/github-maintenance/references/github-api.md). |

### Thinking

For thinking an idea through before you commit to it. They don't assume you're shipping a product, so they work for side projects, life decisions and plans of any kind. They run as one chain, each handing off to the next, and end in a single write-up per problem: the decision, the rules you're keeping, what would have to be true, and the final paragraph. They aren't part of `audit`.

| Skill | What it does |
|---|---|
| [`why-this`](skills/why-this/SKILL.md) | Asks why you want the idea, up to five times, one question at a time, to find the want underneath. Then asks whether you'd still want the idea if you got that some other way, and names a few other routes to it. |
| [`what-would-have-to-be-true`](skills/what-would-have-to-be-true/SKILL.md) | Makes the best case for the idea, lists what would have to be true for it to work and has you rate each one as known, believed or hoped. Then argues hard against the riskiest few, runs a quick pre-mortem and designs the cheapest test, with what result means continue or stop. Ratings can go one at a time by voice. |
| [`outside-read`](skills/outside-read/SKILL.md) | Has you write a one-paragraph pitch and hands only that paragraph to a fresh reader who hasn't seen your reasoning. Compares what they understood with what you meant, then revises and runs a second fresh read to catch anything the revision broke. |

### Short-form video

For the videos that go with a launch or a brand: TikTok, Instagram Reels and YouTube Shorts. These write and check videos rather than sites, so they aren't part of `audit`. The writing skills are adapted from [Vyral's content-skills](https://github.com/vyralcontent/content-skills) (MIT), with their product mentions taken out; `video-review` borrows its scorecard from Archive.com's [video-content-reviewer](https://github.com/archive-dot-com/creator-marketing-skills) and its breakdown from bradautomates' [video-content-analyzer](https://github.com/bradautomates/head-of-content) (both MIT). The account skills (`social-profile`, `humanize`, `replies`, `comments`, `social-audit`) adapt Jake Schincariol's [instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill) and Serge Bulaev's [instagram-skills](https://github.com/sergebulaev/instagram-skills) and [tiktok-skills](https://github.com/sergebulaev/tiktok-skills) (all MIT), made to work across platforms; none of them posts anything. Credits are in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

Ideas, scripts, hooks and finished videos are all weighed on the same three things: social proof, something only you could post, and a fast hook. The definition is in [`principles.md`](skills/audit/references/principles.md).

Every skill here that writes words you'll say or post reads your voice file first: `marketing/voice.md` in the project, or `~/.claude/social/voice.md`. [`skills/humanize/references/voice.md`](skills/humanize/references/voice.md) says how to write one from your own videos, and how it learns from the edits you make to Claude's drafts.

<table>
<thead>
<tr><th colspan="2">Skill</th><th>What it does</th></tr>
</thead>
<tbody>
<tr><td colspan="2"><a href="skills/video-review/SKILL.md"><code>video-review</code></a></td><td>Checks a finished video from the file before it's posted: the hook in the first three seconds on all three layers (what's seen, said and written), how fast it lands, whether the body pays off the hook, whether there's real proof and something only you could post, pacing and dead air, whether it works on mute, text in the safe zone (with <code>social-kit</code>'s safe-zone page), sound levels, length and frame for the platform, and the caption and call to action. Scores each with timestamps, gives a verdict (post, post after small edits, re-edit, reshoot), puts fixes that don't need a re-record first, and can make the edits with ffmpeg. Its inspector needs only ffmpeg.</td></tr>
<tr><td colspan="2"><a href="skills/video-edit/SKILL.md"><code>video-edit</code></a></td><td>Makes the edits, from the file, in place of Descript: transcribes with word timings, cuts ums, uhs and filler likes (keeping the likes that mean something, and listing the unclear ones to check), tightens long pauses if you want, burns in captions two or three words at a time with the spoken word highlighted, and reframes, levels the sound, adds music under the voice and exports for each platform. Shows the cut list before cutting, keeps your order and words, and saves a new file beside the original. Needs ffmpeg and faster-whisper.</td></tr>
<tr><td colspan="2"><a href="skills/short-form/SKILL.md"><code>short-form</code></a></td><td>The umbrella for writing short videos and carousels: picks a format, writes six to ten hooks across different archetypes, structures a script as hook, escalation, payoff and call to action, fits it to the platform, and critiques a draft for where viewers will leave. Hands off to the skills below for depth.</td></tr>
<tr><td></td><td><a href="skills/hooks/SKILL.md"><code>hooks</code></a></td><td>The first one to three seconds: a batch of hooks across named archetypes, each with its first frame, spoken line and on-screen text, ranked on proof, uniqueness and speed, a pass/fail checklist, and the anti-patterns that lose people before the first cut.</td></tr>
<tr><td></td><td><a href="skills/captions/SKILL.md"><code>captions</code></a></td><td>The text around the video: captions that earn saves and shares, on-screen text, hashtags, one call to action, the pinned comment, and a check for lines that read as engagement bait. A linter shows what the feed shows before "more."</td></tr>
<tr><td></td><td><a href="skills/video-ideas/SKILL.md"><code>video-ideas</code></a></td><td>Where ideas come from: content pillars, mining comments, search and competitors' outliers (with a script that ranks a hand-collected batch by each account's own median), turning one idea into several distinct videos, and the balance of evergreen and trend.</td></tr>
<tr><td></td><td><a href="skills/tiktok/SKILL.md"><code>tiktok</code></a></td><td>TikTok specifically: how the For You page tests and ranks a video, completion by length, sounds, duets and stitches, whether a trend fits the account, and why a TikTok flopped.</td></tr>
<tr><td></td><td><a href="skills/instagram-reels/SKILL.md"><code>instagram-reels</code></a></td><td>Reels specifically: sends per reach, Trial Reels, the originality rules (watermarks and reposts), the Edits app and reading Insights.</td></tr>
<tr><td></td><td><a href="skills/youtube-shorts/SKILL.md"><code>youtube-shorts</code></a></td><td>Shorts specifically: the Shorts feed, how retention is counted, search and the shelf, monetization, and sending Shorts viewers to long videos.</td></tr>
<tr><td colspan="2"><a href="skills/humanize/SKILL.md"><code>humanize</code></a></td><td>Takes the machine fingerprint out of anything Claude drafted for you to post (em dashes, stock AI words and phrases, invisible characters), flags sentence shapes to rewrite by hand, and scores the result on five local checks. Reads your voice file, and after you post, compares Claude's draft with what you actually posted and proposes voice rules, added only when you say yes.</td></tr>
<tr><td colspan="2"><a href="skills/social-profile/SKILL.md"><code>social-profile</code></a></td><td>Scores an Instagram profile out of 100 (twelve parts) or a TikTok profile on seven, then rewrites what loses followers in fix-first order: the searchable name field, the bio, the link (including TikTok's locked link under 1,000 followers), the three pinned posts, highlights and the first grid row.</td></tr>
<tr><td colspan="2"><a href="skills/replies/SKILL.md"><code>replies</code></a></td><td>Sorts the comments under your own posts (leads, substance, questions worth a whole video, support, noise) and drafts replies in that order, in your voice. Flags the questions to answer with a video reply.</td></tr>
<tr><td colspan="2"><a href="skills/comments/SKILL.md"><code>comments</code></a></td><td>Comments on other people's posts, nine types picked by what the post is, two options with one recommended. Never a pitch, never "great post."</td></tr>
<tr><td colspan="2"><a href="skills/social-audit/SKILL.md"><code>social-audit</code></a></td><td>A post-mortem on what you've posted: ranks by each post's multiple over your own median and by shares per reach, separates opening problems from profile problems, and says what to make more of, with the confidence the sample allows.</td></tr>
</tbody>
</table>

## The report

The report opens as a page: findings grouped by severity and collapsed to their titles until you open them, then the suggestions from the copy, case study and design reviews grouped by weight, real colour swatches for every contrast problem, filters by check, and boxes on each item to tick what you want fixed, or what you're leaving as it is on purpose, and copy the request back to Claude. In Claude it's published as a private Artifact; elsewhere it opens in your browser. The skill writes the findings as data (`skills/audit/references/report-format.md`) and `skills/audit/scripts/build-report.mjs` builds the page, so every report has the same shape.

Every finding names the concept it breaks and the rule that fixes it ("Concentric radii: inner radius equals outer radius minus the padding"), not just the symptom, so the fix follows from the rule. Anything you can see on the page comes with a cropped screenshot. Once you've approved and Claude has fixed it, an after shot taken at the same width, theme and state sits beside it, the finding moves to a Fixed group, and the report republishes to the same page.

## The opinions

These skills come from auditing real projects, and they encode how I want my work reviewed. The main one: **a decision made on purpose is not a finding.** If a timing, colour or size was chosen deliberately, the skills don't suggest changing it to taste. They still report it when it fails someone (a colour below 4.5:1, an animation that flickers), and offer the smallest fix that keeps the intent.

The rest are in [`skills/audit/references/principles.md`](skills/audit/references/principles.md): test with the real content rather than invented worst cases, keep a row's text still on hover, treat reduced motion as gentler rather than none, prune before measuring, and make every fix separately so it can be undone.

Design taste lives in its own file, [`skills/audit/references/design-taste.md`](skills/audit/references/design-taste.md), which starts empty and grows: when you turn down a design suggestion with a reason, `design-critique` offers to add it as a rule, and the next critique won't raise it again.

If your opinions differ, fork it and edit those files.

## Install

In Claude Code:

```
/plugin marketplace add helenvholmes/skills
/plugin install helenvholmes@helenvholmes
```

Then ask for an audit in plain words ("audit this site before I ship it"), or call a skill directly, for example `/helenvholmes:audit` or `/helenvholmes:accessibility-audit`.

`audit` runs every skill by default. Before it starts it asks whether to run all twelve checks or pick: layout, accessibility, motion and typesetting; prune, performance, security and client data; the basics sweep, copywriting, case studies and the design critique. Name them in the request to skip the question ("audit everything", "audit this but skip performance"). Checks you leave out show as "Not picked for this run" in the report.

When you add a skill that checks a site, add it to the table, the run order and the picker in `skills/audit/SKILL.md`, so "all" keeps meaning every check. Skills about something other than the site, like `resume-review`, stay out of the audit. A skill that another runs (like `contrast-check` inside `accessibility-audit`) goes in its parent's step list and table row instead of the picker.

Or copy any folder from `skills/` into `~/.claude/skills/` to use it on its own, without the `helenvholmes:` prefix. Each check skill reads `../audit/references/principles.md` if it's there, so copy `audit` along with it to keep the opinions.

## What it needs

- A browser Claude can drive (the Claude desktop app's built-in browser, Claude in Chrome, or Playwright) for the layout, accessibility and motion checks.
- Node.js, for the colour scripts in `skills/contrast-check/scripts/`.
- Python 3, for the scripts in `humanize`, `captions` and `video-ideas` (standard library only, nothing uploaded).
- ffmpeg, for `video-review` and `video-edit`, and Python's faster-whisper for `video-edit` (`pip install faster-whisper`; its first run downloads a model from Hugging Face).
- The site running locally: a dev server, and ideally a production build.
- The GitHub CLI (`gh`), signed in, for `github-maintenance`; admin on a repo to change its settings.
- A local git checkout of each repo, and its package manager, for `codebase-maintenance` and `agents-md`; `jq` for the format-on-edit hook `agents-md` writes.

## Scripts

The contrast scripts also work on their own:

```bash
# Contrast for colour pairs (foreground, background)
node skills/contrast-check/scripts/contrast.mjs '#c95e46' '#f9f3ef'

# The passing colour nearest to a failing one, keeping its hue
node skills/contrast-check/scripts/fit-aa.mjs '#c95e46' '#f9f3ef' '#f9f5ef'
```

The share-preview and site-icons scripts do too:

```bash
# What a link preview will show for a page, and what will break it
node skills/social-preview/scripts/check-preview.mjs https://example.com/

# A page showing a share image as feeds shrink it and chat apps crop it
node skills/social-preview/scripts/preview-crops.mjs og-image.png crops.html

# The same for several drafts side by side, to pick one
node skills/social-preview/scripts/preview-crops.mjs draft-a.png draft-b.png draft-c.png compare.html

# Every share image on a site, shown as each app's card, in one page
node skills/social-preview/scripts/gallery.mjs https://example.com/ --crawl --out share-gallery

# Every icon a browser or phone will look for, and its real size
node skills/site-icons/scripts/check-icons.mjs https://example.com/
```

So do the brand-asset ones (`render.mjs` needs Playwright):

```bash
# Render an HTML template or SVG to PNG, JPEG or PDF at an exact size
node skills/social-kit/scripts/render.mjs x-header.html x-header.png --size 1500x500
node skills/social-kit/scripts/render.mjs logo.svg logo-2000.png --width 2000 --transparent

# An image against a platform's crops and covering UI (--list for every preset)
node skills/social-kit/scripts/safe-zones.mjs x-header.png zones.html --preset x-header

# Everything video-review looks at in a video: hook frames, cuts, silences, loudness, audio for a transcript
skills/video-review/scripts/inspect-video.sh clip.mp4 /tmp/review

# Cut the ums and filler likes out of a video: transcribe, review the list, render, caption
skills/video-edit/scripts/transcribe.py clip.mp4
skills/video-edit/scripts/find-cuts.py clip-edit
skills/video-edit/scripts/apply-cuts.py clip-edit --with 4
skills/video-edit/scripts/make-captions.py clip-edit/words-trimmed.json clip-trimmed.mp4 --highlight

# Clean a draft caption or script, then score it on five checks
python3 skills/humanize/scripts/humanize.py draft.txt -o clean.txt --report
python3 skills/humanize/scripts/detect.py draft.txt clean.txt

# What the feed shows of a caption before "more," and eight checks on it
python3 skills/captions/scripts/caption.py caption.txt --keywords "mental load"

# Rank videos you collected by how far each beat its own account's median
python3 skills/video-ideas/scripts/outliers.py captured.tsv --out outliers.md

# What a press kit folder has, what's missing, and what will break
node skills/press-kit/scripts/check-kit.mjs public/press --palette "#c95e46,#1d1d1b"
```

`skills/accessibility-audit/scripts/axe-sweep.js` and `text-size.js`, `skills/contrast-check/scripts/selection.js` (selected and highlighted text, with each pair's ratio), `skills/keyboard-pass/scripts/focus-log.js`, `skills/semantic-html/scripts/elements.js` (elements doing a job another element was made for, like a clickable `<div>` or a link that's really a button) and `skills/target-size/scripts/target-size.js` (pointer targets under 24×24 CSS px, and whether spacing or an exception saves them) run inside the page, as do `skills/layout-check/scripts/widows.js`, which lists headings and paragraphs whose last line is a single word, `skills/typesetting/scripts/typesetting.js`, which measures line length, leading, letter-spacing, justification and paragraphs against the typesetting rules, `skills/typographic-marks/scripts/marks.js`, which finds quotes, dashes and symbols set wrong, and `skills/font-features/scripts/font-features.js`, which finds faked styles, missing tabular figures and kerning or ligatures switched off; each explains its use at the top.

## License

MIT
