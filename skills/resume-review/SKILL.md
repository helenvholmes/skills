---
name: resume-review
description: "Review a designer's resume the way its three readers read it — the applicant tracking system that extracts the text, the recruiter's seven-second skim of the top third, and the hiring manager reading the bullets and clicking through to the portfolio — scoring it on a nine-part checklist (machine-readable text, the top third, summary, scope of each role, impact in Bock's XYZ shape, order, fit to the job posting, agreement with the portfolio, length and consistency), then build a review page to pick changes from, and apply only what they choose. Use this whenever someone asks to review, critique, improve or tailor their resume or CV, asks \"would this get past an ATS?\" or \"is my resume good?\", or wants their resume to match a job posting or their portfolio."
---

# Resume review

Read the person's resume the way the people hiring will read it, and tell them, briefly, what will land and what to change. The goal is a resume that survives the machine, makes its case in the top third, and gets the hiring manager to the portfolio.

The checklist, its three readers and the sources behind it are in `references/resume-checklist.md`. Read it before reviewing.

## How to work

Read `../audit/references/principles.md` first if it's there. The rule that matters most here: decisions they made on purpose are theirs. Suggest, and explain why, but leave a deliberate choice (a two-page resume for a long career, a designed layout they love) to them, and say what it costs with each reader.

- **Their words are theirs.** Point out what's missing or unclear and suggest how to fix it. When you suggest wording for a bullet, offer it as a draft for them to change.
- **Real numbers only.** When a bullet needs a measure, ask whether they have one, as a `question`. Every number in a suggestion comes from them or from the resume itself; a hiring manager will ask about it in the interview.
- **Keep it short.** One line on what's working, the scorecard, and the few changes that would help most. The scorecard already shows every gap; the suggestions pick what matters for the job they want.
- **Be specific.** Quote the line you mean. "Lead with the 30% drop in support tickets, currently your fourth bullet" beats "lead with impact".
- **Private by default.** A resume carries a phone number, an email and often an address. Keep those out of the review's quotes and JSON, keep the JSON in the scratchpad, and keep the page private. If the resume is also published on their site, mention `anonymize-data` for anything there they'd rather a stranger didn't have, such as a home address.

## 1. Find the resume and the job

Find the resume: a file they name or attach (PDF, Word, Pages), a source file in the project (Typst, LaTeX, Markdown, HTML), a resume page on their site, or all of these. Note which one is the source they edit and which is the file they send; review the file they send, and apply changes to the source.

Find the portfolio: the site in this project, or the link on the resume. Read its case study titles, roles and dates for the `match` check.

Ask, as a question card if you have one: **What job is this for?** A specific posting (ask them to paste it or link it) · A kind of role (ask which) · General. A posting makes `fit` concrete; with none, judge `fit` against the role on the resume's title and say so.

## 2. Read it the way each reader does

Do all three passes before scoring. Each is complete when its result is written down for the scorecard.

1. **The machine.** Extract the text the way a parser would: `pdftotext` (from poppler) without `-layout`, or `pypdf`, or the `pdf` skill's extraction. Save it to the scratchpad and read it top to bottom. Note every place the order breaks, a word comes out wrong, or something visible on the page is absent from the text (the name, contact details, a section). Check that each link in the PDF is a real link annotation and goes where its text says. For a Word file, extract its text the same way. This pass is done when you can say, for every section on the page, whether it came out intact.
2. **The skim.** Look at the rendered page as an image (read the PDF, or render it with `pdftoppm -png -r 100`). Cover everything below the top third and ask what a recruiter knows after seven seconds: who this is, what job they want, where they've worked, how to see the work. Done when you can write that answer in one sentence, or say what's missing from it.
3. **The hiring manager.** Read every role and every bullet against the job. For each bullet, note whether it states an outcome, a measure and an action, or a duty. Compare titles, dates and projects with the portfolio. Done when every bullet has a note.

## 3. Score it and pick the suggestions

Score the resume on all nine parts in `references/resume-checklist.md`: **Shown**, **Thin** or **Missing**, each with a one-line reason. Then pick the few suggestions that would help most, weighting `parse`, `top` and `impact` heaviest. A suggestion about one role belongs to that role's section; one about the whole page (parsing, length, consistency, the top third) has no section and shows under "Across the resume".

## 4. Report

The review is a page the person can read, tick changes on, and answer questions in, built with the audit's report builder so it looks and works like the other reviews. Every review ends with that page open in front of them.

1. **Write the review as JSON**, in the format in `../audit/references/report-format.md` with `kind: "resume"` (see "A resume review" there): `site` as the person's name, the target `role` and `posting` link if there is one, the `working` line, the `story` scorecard, one entry in `sections` per role that gets a suggestion (most recent first), and one finding per suggestion with its `section`, a `weight`, the checklist part as its `basis`, the line in `quote` and the change in `fix`. Add a `question` wherever a suggestion needs a fact only they have. Put what the machine pass found in `evidence` (the extracted lines that broke, in order). Add a cropped `image` of the page where seeing it helps (a sidebar that parses out of order, a link that isn't one). Save the JSON in the scratchpad.
2. **Build the page:** `node ../audit/scripts/build-report.mjs <review.json> <review.html>`. Fix the JSON and run it again if the script says something doesn't fit.
3. **Show it and open it** the way `case-study-review` does: published as a private Artifact with the icon `checklist` and then opened for them, or `--standalone` in their browser, or as Markdown in the same shape if neither works.
4. **In chat**, give one sentence on how the resume reads for the job they want, the link, and ask them to tick what to apply, answer what they can, and copy the request back.

## 5. Apply what they pick

The copied request lists the suggestions to apply, the ones they won't, and their answers. Then:

- If a picked change still needs a fact they didn't give, ask for it in plain text, one at a time.
- Make each change in the source they edit, show the changed lines, and apply it once they're happy. In a git project, one change per commit.
- If they only have the exported file (a PDF with no source), give them the exact text changes, one per suggestion, to make in whatever they built it with.
- Once the source is re-exported, run the machine pass again on the new file and say whether `parse` now holds.
- Mark each suggestion they turned down with `wontFix` (`true`, or their reason), add an `after` screenshot for each change you could see, rebuild the page and publish it to the same Artifact.
