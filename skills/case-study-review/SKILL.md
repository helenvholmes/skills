---
name: case-study-review
description: "Review the case studies on someone's portfolio site the way the reader they want reads them — a hiring manager, using Brian Lovin's advice on presenting product design work (context, the problem before the solution, constraints, explored options, real artifacts, outcomes, what was learned, honest credit), or a prospective client, using a client checklist (who the client is, why they hired you, the work in use, what changed for them, their own words, whether they came back) — then build a review page to pick changes from, and fix only what they choose. Use this whenever someone asks to review, critique, or get feedback on their portfolio, case studies, or project write-ups, asks \"is my portfolio good?\", \"would this get me hired?\" or \"would a client hire me from this?\", or has just finished adding real case studies to their site."
---

# Case study review

Read each case study on the person's site the way the reader they want reads it, and tell them, briefly, what will land and what to change. The goal is case studies that give that reader what they came for.

There are two checklists, one per reader:

- **Getting hired:** Brian Lovin's [How to give a great product design portfolio presentation](https://brianlovin.com/writing/how-to-give-a-great-product-design-portfolio-presentation). It's written for live presentations, but the same story is what makes a written case study work for a hiring manager, who reads to see how someone thinks and works on a team. The nine parts are in step 2.
- **Getting contracting work:** `references/client-checklist.md`. A prospective client reads to see whether this person can solve a problem like theirs and whether it was worth it, so the story is the client's: why they hired you, the work in use, what changed for them, and someone else saying so. Read that file before reviewing for this goal; Lovin's checklist isn't the right yardstick here.

## How to work

Read `../audit/references/principles.md` first if it's there. The rule that matters most here: decisions they made on purpose are theirs. Suggest, and explain why, but don't push a change to taste.

- **Their words are theirs.** Point out what's missing or unclear and suggest how to fix it; don't rewrite their case studies unless they ask. When you suggest wording, offer it as a draft for them to change.
- **Keep it short.** For each case study: what's working (one line), and the few changes that would help most. Don't turn every missing part of the checklist into a suggestion; the scorecard already shows them. Pick what matters to this reader.
- **Be specific.** "Add the constraint you mentioned in the meeting notes: one engineer, two weeks" beats "add more context". Quote the line you mean.
- **Real content only.** Review the case studies they've written. If a project is still placeholder text, skip it and say so.
- **Don't invent outcomes.** If a number, quote or result is missing, ask whether they have one; never make one up or suggest a plausible-sounding figure.

## 1. Find the case studies

Read every case study page in the project (the content files, not just the rendered site), and look at the site too, so you see the images and how each one reads. If a case study only exists as a built or archived page, review the live page and say so.

Ask, as a question card if you have one: **What are you going for?** Getting hired · Getting contracting work. The answer picks the checklist. Inside `audit` the audit has already asked; use its answer and don't ask again.

## 2. Check each one against the story

Score every case study on all nine parts of its goal's checklist: **Shown**, **Thin** or **Missing**, each with a one-line reason. That's the scorecard on the review page. Then pick the few suggestions that would help most, weighting the parts the reader cares most about.

### Getting hired: Lovin's story

A strong case study tells a story: who you are and where you worked, the problem, what stood in the way, what you tried, what shipped, and what happened. The key in brackets is what the report calls each part.

1. **Context up front** (`context`). Who they are, the company or client, the team, and their role. Readers don't know the organization; a sentence or two saves them guessing.
2. **The problem before the solution** (`problem`). Does it open with "we wanted to improve X, so we made Y"? That skips the design process. It should show how they found and prioritized the problem, which says more about them than the finished screens.
3. **Constraints and tradeoffs** (`constraints`). Time, team size, bad data, a design system missing what they needed, a new platform, regulations. At least one specific tradeoff they made, and why.
4. **Exploration** (`exploration`). Several directions, how they were tested, and which were rejected and why. Ideas that didn't work are a strength here, not a weakness: they show breadth instead of fixating on the first idea.
5. **Artifacts from each phase** (`artifacts`). Sketches, early wireframes, prototypes, research notes, each with a line on what it taught them and how feedback shaped the next round. Not just final mockups.
6. **The real product** (`product`). The shipped thing, or screenshots and screen recordings of what customers actually used. If it never shipped or is private, high-fidelity prototypes or recordings with realistic data; never lorem ipsum. For senior roles, readers will compare against what actually shipped, so it should show how they drove decisions to get it out.
7. **Outcomes, tied back to the problem** (`outcomes`). A direct answer to "did it work?", then the evidence: numbers, charts, customer quotes, and how the results shaped what came next.
8. **What they learned** (`learned`). What worked, what didn't, and how the team regrouped if something failed. Bonus: what they'd try next, or with unlimited time.
9. **Honest credit** (`credit`). What they did themselves, what the team did, and praise for collaborators. Readers trust a clear "I did this, the team did that" more than "I did everything".

Hiring managers weigh `problem`, `exploration` and `outcomes` most. Cite these as `Lovin: <part>`, e.g. `Lovin: problem before solution`.

If they worked at an agency and never saw results after handoff, that's fine: the case study should say so plainly, so readers don't assume they skipped the outcome.

### Getting contracting work: the client checklist

The nine parts, what each looks for, which weigh most, and how to cite them are in `references/client-checklist.md`.

### Across the site

Also check: are the strongest one or two case studies first? Is each one short enough to skim, with the story readable from the headings and images alone? These go in the report as site-wide suggestions.

When the goal is getting hired and the site has a resume or links to one, offer `resume-review` once the review is done: the hiring manager reads the two together.

## 3. Report

The review is a page the person can read, tick changes on, and answer questions in, built with the audit's report builder so it looks and works like an audit report. Every review ends with that page open in front of them.

1. **Write the review as JSON**, in the format in `../audit/references/report-format.md` with `kind: "review"`: the `goal`, one entry in `caseStudies` per case study (strongest first) with its `working` line and its `story` scorecard, and one finding per suggestion with its `caseStudy`, a `weight`, the checklist part as its `basis`, the line it's about in `quote`, and the change in `fix`. A suggestion that needs a fact only they have gets a `question`: the page gives it an answer box, and the answers come back with the request. Take a cropped screenshot where seeing the page helps (a caption that's missing, a mismatch between text and image) and add it as `image`. Save the JSON somewhere disposable, never in the project.
2. **Build the page:** `node ../audit/scripts/build-report.mjs <review.json> <review.html>`. Fix the JSON and run it again if the script says something doesn't fit.
3. **Show it and open it,** the way `audit` does: published as an Artifact with the icon `checklist` and then opened for them, or `--standalone` in their browser, or as Markdown in the same shape if neither works.
4. **In chat**, give one sentence on how the case studies read to this reader, the link, and ask them to tick what to apply, answer what they can, and copy the request back.

Inside `audit`, don't build a page of your own: file the suggestions under `Case studies` in the audit's report, as the audit says.

## 4. Apply what they pick

The copied request lists the suggestions to apply, the ones they won't, and their answers. Then:

- If a picked change still needs a fact they didn't give, ask for it in plain text, one at a time.
- Draft the change, show it, and apply it once they're happy. One change per commit, so any can be undone.
- Mark each one they turned down with `wontFix` (`true`, or their reason), add an `after` screenshot for each change you could see, rebuild the page and publish it to the same Artifact.
- If the site is running locally, they can see each change as it lands.

## Don't

- Rewrite their story in your voice, or change what they say happened.
- Invent numbers, quotes or results, or round up vague ones.
- Pad the review: no general portfolio advice, no repeating the checklist back.
