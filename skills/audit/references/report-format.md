# Report format

The audit report is written as JSON, then turned into a page by `scripts/build-report.mjs`. Writing data rather than prose keeps every report in the same shape, and the page adds what text can't: real colour swatches, filters by check, and a way to pick which findings to fix.

```json
{
  "site": "example.com",
  "date": "2026-11-13",
  "source": "Dev server at localhost:4321, production build in dist/",
  "summary": "One or two sentences: the overall state and the one or two things that matter most.",
  "scope": {
    "Pages": ["/", "/about", "/blog", "404"],
    "Themes": "Light and dark",
    "Widths": "20 widths from 320 to 2560px"
  },
  "checks": {
    "Motion": { "note": "Reviewed in code: the browser couldn't emulate reduced motion" },
    "Security": { "skipped": "Static files only, no dependencies" }
  },
  "findings": [
    {
      "severity": "serious",
      "area": "Accessibility",
      "title": "Body text fails contrast in the light theme",
      "concept": { "name": "Text contrast", "rule": "Body text needs 4.5:1 against its background; large text needs 3:1." },
      "wcag": "1.4.3",
      "yourCall": true,
      "body": "One or more paragraphs. Supports `code`, **bold** and [links](https://example.com).",
      "list": ["Optional bullet points"],
      "swatches": [
        { "label": "Light: ink on paper", "fg": "#c95e46", "bg": "#f9f3ef", "suggest": "#b94f38" }
      ],
      "table": { "columns": ["Theme", "Ratio"], "rows": [["Light", "3.69"]] },
      "evidence": "What was measured, and how.",
      "fix": "The smallest change that fixes it.",
      "where": ["src/styles/global.css:16"]
    }
  ],
  "good": ["What was checked and holds up, one item per line."],
  "notChecked": ["What needs a person or a device, and what was out of scope."],
  "ask": "Tick what you'd like fixed, then paste the request back here."
}
```

## Fields

- **kind**: `audit` (the default), `critique`, `anonymize`, `review` or `resume`. On every kind but `review` and `resume`, findings start collapsed to their title row, with an "Expand all" control; a link to `#finding-7` opens that finding. A critique report comes from `design-critique` on its own: the page is titled as a design critique, shows only the Design check (and Typesetting, when the critique ran it), and every finding must be a Design suggestion or a Typesetting finding. An anonymize report comes from `anonymize-data` on its own: the page is titled as an anonymize-data report, every finding must be `Client data` with a `fix` (the recommendation) and a `why`, the boxes read "Accept" and "Reject", each picked item gets a note field, and the copied prompt carries the notes and asks Claude to save the decisions to the site's learnings file. `good` is shown as "Already safe".
- **site, date, summary** are required. `source` says what was tested (dev server, build, live site).
- **scope**: any labelled facts about what was covered. Each value is text or a list.
- **checks**: optional notes per check, keyed by `Layout`, `Accessibility`, `Motion`, `Typesetting`, `Prune`, `Performance`, `Security`, `Client data`, `Basics`, `Copy`, `Case studies` or `Design`. `note` adds a line under the check's counts; `skipped` replaces the counts with the reason it didn't run (for a check left out in the picker, `"Not picked for this run"`). The page counts findings per check on its own. `Copy`, `Case studies` and `Design` only appear on the page when they have findings or an entry here.
- **findings**: the list, in the order you want them numbered. Numbering runs across the whole report, so "fix 3 and 7" is unambiguous.
  - `severity`: `serious`, `moderate` or `minor`, as defined in the audit skill. Required for every area except the suggestion areas (`Copy`, `Case studies`, `Design`).
  - `area`: which check found it, one of the twelve above (`Client data` for `anonymize-data`, `Basics` for the basics sweep, `Copy` for `copywriting`, `Case studies` for `case-study-review`, `Design` for `design-critique`).
  - `weight`: for the suggestion areas only (`Copy`, `Case studies`, `Design`), whose findings are suggestions rather than problems: `heavy`, `medium` or `light`, as defined in `design-critique`. They're shown in their own Suggestions groups after the audit's findings, and the boxes read "Apply" and "Won't apply" rather than "Fix this" and "Won't fix".
  - `basis`: for suggestions, where each one comes from, shown as a tag: `Your taste`, a named fundamental such as `Gestalt: proximity` or `Krug: omit needless words`, named general advice in the same form, or `General advice`. A suggestion can also have a `concept`, and `design-critique` always gives one.
  - `image`: a cropped screenshot of what the finding is about, `{ "src", "alt", "caption" }`. `src` must be a base64 `data:` URI (png, jpeg or webp, under about 450KB), since the published page can't reach local files. `alt` is required and says what the crop shows; `caption` is optional, usually the width and theme.
  - `after`: once a finding is fixed, a screenshot of the same thing after the fix, in the same shape as `image`. It needs `image` as its before. Take it at the same width, theme, state and crop, so the only difference is the fix. The page shows the two side by side (stacked on narrow screens), tags the finding "Fixed", drops its "Fix this" box, and moves it out of its severity group into a Fixed group, so it no longer counts toward the totals. It keeps its number. A fix you can't see (a header, a dependency) has no `after`: give the new numbers in `evidence` instead.
  - `wontFix`: once the user decides to leave a finding as it is, `true`, or their reason as text when they gave one ("The brand red is fixed by the style guide"). Never set it on your own judgment: only the user can turn a finding down. The page tags the finding "Won't fix" (or "Won't apply" for a suggestion), shows the reason, drops its boxes, and moves it into a Won't fix group after the Fixed one, so it no longer counts toward the totals. It keeps its number. A finding can't have both `wontFix` and `after`.
  - `concept`: the named concept the finding breaks and the rule that fixes it, `{ "name", "rule" }`. Required for every area except the suggestion areas, where `basis` does this job. Name the concept a designer or engineer would search for, not the symptom: `Concentric radii` with the rule "Inner radius equals outer radius minus the padding between them", not "Corners look off". The rule should be specific enough that the fix follows from it. For a WCAG failure, the concept is the criterion's idea (`Text contrast`) and the rule is its threshold ("4.5:1 for body text, 3:1 for large text").
  - `title`: what's wrong, in a plain sentence.
  - `yourCall`: `true` when the fix touches something the author chose on purpose (a colour from the design file, a deliberate size). The page marks it "Your call".
  - `wcag`: the success criterion, when there is one.
  - `why`: why the fix is the right one, shown after it. Optional, except in an anonymize report.
  - `body`, `list`, `table`, `evidence`, `fix`, `where`: all optional (`fix` is required in an anonymize report). Use what the finding needs. `where` holds file paths with line numbers, or page and width.
  - `swatches`: for contrast findings. Each shows the real colours with the measured ratio. `needs` sets the ratio to meet (default 4.5; 3 for large text and non-text). `suggest` adds the nearest passing colour from `contrast-check`'s `fit-aa.mjs`, shown on the same background, or on `suggestOn` if it sits on a different one.
- **good** and **notChecked**: lists of short lines.
- **ask**: the closing question.

## A case study review

`kind: "review"` comes from `case-study-review` on its own. The page is titled as a case study review and has a section per case study instead of the check strip and severity groups: the case study's "What's working" line, a scorecard of the nine parts of its story, then its suggestions by weight. Findings start open, since a review is short and its question boxes need to be seen. The extra fields:

```json
{
  "kind": "review",
  "goal": "contracting",
  "caseStudies": [
    {
      "id": "cip",
      "name": "Fastly's Customer Insights Panel",
      "url": "https://example.com/work/cip/",
      "working": "One line on what will land with this reader.",
      "story": {
        "client": { "state": "shown", "note": "Fastly, 2017, what the conference was for." },
        "results": { "state": "missing", "note": "The page ends at the deliverables." }
      }
    }
  ],
  "findings": [
    {
      "caseStudy": "cip",
      "area": "Case studies",
      "weight": "heavy",
      "basis": "Clients: results",
      "title": "There's no answer to \"did it work?\"",
      "quote": "The line on the page the suggestion is about.",
      "fix": "The change, as a draft.",
      "question": "What happened after the event?"
    }
  ]
}
```

- **goal**: `hiring` or `contracting`, required. It picks the checklist: Lovin's nine parts for `hiring` (`context`, `problem`, `constraints`, `exploration`, `artifacts`, `product`, `outcomes`, `learned`, `credit`), the client checklist for `contracting` (`client`, `challenge`, `scope`, `approach`, `work`, `results`, `proof`, `relationship`, `next`). The page names the checklist and marks the parts that reader weighs most.
- **caseStudies**: at least one, strongest first. `id` and `name` are required; `url` links the live page. `story` scores each part `shown`, `thin` or `missing`, with a one-line `note`; a part left out shows as missing.
- **findings**: every one is `Case studies` with a `weight`. `caseStudy` is the `id` it belongs to; leave it out for a site-wide suggestion, shown under "Across the site". `quote` shows the line it's about. `question` asks for a fact only the author has: the finding is tagged "Needs a fact from you", gets an answer box, and the copied request carries the answers.
- `scope`, `good` and `checks` aren't used; `notChecked` and `ask` are.

## A resume review

`kind: "resume"` comes from `resume-review`. It works like a case study review, with one scorecard for the whole resume instead of one per case study, and a section per role to group suggestions. `site` is the person's name ("Jane Doe"; the page adds "resume review") and `source` the file reviewed. Keep phone numbers, emails and addresses out of every field. The extra fields:

```json
{
  "kind": "resume",
  "site": "Jane Doe",
  "source": "jane-doe-resume.pdf",
  "role": "Senior product designer",
  "posting": "https://example.com/jobs/123",
  "working": "One line on what will land with this reader.",
  "story": {
    "parse": { "state": "thin", "note": "The skills sidebar extracts between two roles." },
    "impact": { "state": "missing", "note": "Every bullet is a duty." }
  },
  "sections": [{ "id": "acme", "name": "Acme, Senior product designer, 2022–now" }],
  "findings": [
    {
      "section": "acme",
      "area": "Resume",
      "weight": "heavy",
      "basis": "Resume: impact",
      "title": "The redesign bullet doesn't say what changed",
      "quote": "Led redesign of onboarding flow.",
      "fix": "Cut onboarding drop-off by [X]% by redesigning the flow around …",
      "question": "Do you know how drop-off changed after launch?"
    }
  ]
}
```

- **role**: the job it's for, required. **posting**: a link to the posting, when there is one.
- **story**: the nine parts of `resume-review`'s checklist (`parse`, `top`, `summary`, `scope`, `impact`, `order`, `fit`, `match`, `form`), each `shown`, `thin` or `missing` with a one-line `note`; a part left out shows as missing. **working**: the one line on what's working.
- **sections**: optional, most recent first, each with an `id` and a `name`. A finding's `section` is the `id` it belongs to; leave it out for a suggestion about the whole resume, shown under "Across the resume".
- **findings**: every one is `Resume` with a `weight`; `quote` and `question` work as in a case study review.
- `scope` adds rows under the role; `notChecked` and `ask` are used; `good` and `checks` aren't.

Text fields support only `code`, **bold** and [links](https://…). Everything else is shown as written, so HTML in a finding is displayed, never run.
