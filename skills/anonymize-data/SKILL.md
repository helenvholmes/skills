---
name: anonymize-data
description: "Check every public page and file of a website for real client data — names, emails, faces and avatars of real people, customer records and figures in product screenshots, internal URLs and tool names, unreleased work, credentials in a screenshot, and clients shown under NDA — by running anonymize-text (the text, filenames and metadata in pages) and anonymize-images (images, video, PDFs and their metadata) in turn, then build a separate report page with every anonymizing recommendation and why, where the author accepts or rejects each one and copies a prompt back, and apply what they accept with consistent fictional stand-ins, remembering their decisions for the next run. Use this whenever someone asks to anonymize, redact, scrub or sanitize a whole site or portfolio, mentions an NDA or confidential work, or is about to publish case studies. For only the text or only the images, use that skill directly."
---

# Anonymize data

Portfolios and product sites are full of screenshots of real work, and real work is full of real people: a customer's name in a table, a colleague's face in an avatar, a revenue figure on a dashboard, a Slack thread, an internal URL in the address bar. Each one was fine inside the company and isn't on the open web. This skill finds every piece of real client data a visitor (or a crawler) can reach, recommends how to anonymize each one and why, on a page of its own where the author accepts or rejects each recommendation, then replaces what they accept with fictional data that keeps the work readable.

Read `../audit/references/principles.md` first if it's there. Two of its rules matter most here:

- **A decision made on purpose is not a finding.** A client the author names with permission, a public launch, a figure the client published themselves: those are theirs to show. You can't know which permissions exist, so a named client or company is the author's call (`yourCall`), never something you anonymize on your own.
- **Nothing changes until the author picks it.** Anonymizing rewrites their work; show what you found first.

## 0. Read what the author decided last time

Look for this site's learnings file, `~/.claude/anonymize-data/<site>.md` (the site's domain, or the project folder's name if it has none). It's written in step 6 from the author's past accept and reject decisions, and it outranks your own judgment:

- **Keep public:** things the author rejected anonymizing, with their reason ("Acme gave permission to be named"). Don't raise them again. If the reason no longer seems to hold (a page now shows *more* than was approved), raise it once and quote the earlier decision.
- **Always anonymize:** rules from accepted recommendations ("Everything from the Northwind project is under NDA"). Apply them as findings without debating them.
- **Stand-ins:** the real → fictional table already in use, so the same customer keeps the same fake name across runs.

The file lives in the home folder, outside the project and outside this plugin, because it names real clients: never copy it into a repository or a report.

## 1. List everything public

Public means anything a stranger can fetch, not just what the nav links to:

- **Every page**, from the routes, not the nav: drafts and orphaned pages still ship. Include the 404 page, RSS and JSON feeds, the sitemap, and anything prerendered.
- **Every file the build serves.** Walk the output folder (`dist/`, `build/`, `out/`, `.next/static`, `public/`). An image no page uses any more is still at its URL. Count every generated variant too: responsive sizes, AVIF and WebP copies, thumbnails, blur placeholders and share images all carry the same picture.
- **Embeds and links out**: Figma, Loom, YouTube and CodePen embeds, linked PDFs and slide decks, prototypes on other hosts. Note them; anything not in this project goes under Not checked, with a line saying where it lives.
- **The repository**, if it's public. Everything in the git history is public too, including images since deleted. Check with `gh repo view --json visibility` or ask.

Then read the case studies and about page to learn **who the clients are**: employers, client companies, their products and codenames, and the people mentioned. Ask the author which clients and projects are under NDA, and which they have permission to name, if neither the learnings file nor the project says so. Keep the list: you'll search for every name on it.

## 2. Know what counts

What counts as client data, how severe each kind usually is, and how stand-ins work are in `references/client-data.md`. Read it before searching, and pass it to the focused checks.

## 3. The focused checks

Run each in turn, following its own instructions, with the list of everything public, the client list and the learnings from steps 0 and 1. Finish one before starting the next:

1. `anonymize-text`: names, emails, numbers, internal URLs and quotes in every page's text, alt text, meta tags, feeds and inline data, and in filenames.
2. `anonymize-images`: every image, video, GIF, PDF and SVG looked at by eye at full size, with OCR and video frames as a second pass, and their metadata.

Collect their findings into one list rather than reporting per skill: the same customer often turns up in a caption and the screenshot above it, and one recommendation should cover both.

## 4. Recommend, with the reason

For every finding, decide the recommendation before writing anything down. Each one says exactly what to do and why that's the right treatment for this piece of data, so the author can judge it without opening the file:

- **The recommendation** (`fix`): the specific change, using the treatments in `anonymize-text` or `anonymize-images`. "Re-export the billing screenshot from the Figma file with the demo account", "Replace the three customer names in rows 1–3 with fictional names of the same length", "Strip EXIF from all 14 photos in `/public/work`", "Describe the client as 'a European neobank' instead of naming them".
- **Why** (`why`): what it protects, and why this treatment rather than a lighter or heavier one. "The table shows real customers' names and emails; a solid block would hide the table's design, which is the point of the case study, so fictional rows keep it readable." "Pixelating would leave the account numbers recoverable."
- **What it covers**: every page, file and variant the change touches, in `where`.

When there's a real choice between treatments (re-export versus redraw, naming the client versus describing them), make the one you'd pick the recommendation, and give the other in `body` as the alternative, so the author can accept yours or reject it with a note asking for the other.

Recommend nothing for a client the author has permission to name. If you don't know, recommend describing them rather than naming them, mark it `yourCall`, and say that rejecting it is the right answer if they have permission.

## 5. The report page

The anonymize-data report is its own page, separate from the audit's, because every item on it is a decision the author makes about real people's data.

1. **Write the JSON** in the format in `../audit/references/report-format.md`, with `kind: "anonymize"`. Every finding has `area: "Client data"`, a `severity`, a `concept`, a `fix` (the recommendation) and a `why`; the builder refuses one without them. Put what was checked and is fine (images with only demo data, a client named with permission) in `good`, and anything you couldn't reach (an embed on another host, a deck behind a login) in `notChecked`. Save it somewhere disposable, never in the project.
2. **Build the page:** `node ../audit/scripts/build-report.mjs <report.json> <report.html>`.
3. **Show it** the way `audit` does: published as an Artifact (icon: `shield`; description: one sentence naming the site and the counts), or built with `--standalone` and opened in the browser, or, failing both, as Markdown by severity with each recommendation and its reason.
4. **In chat**, give the summary, the link and one question: which to accept.

The page groups the recommendations by severity. Each has an **Accept** box, a **Reject** box, and, once either is ticked, a note field for the author's reason or for changes to the recommendation. The bar at the bottom copies a prompt like this back to Claude:

```text
Apply recommendations 1, 3 and 4, and keep what recommendations 2 and 5 are about as it is, in the example.com anonymize-data report (2026-11-30).

Changes to the recommendations I accepted:
- 3: Call them "a payments company", not "a European neobank"

Why I rejected these:
- 2: Acme gave us permission to name them

Save these decisions and reasons to this site's anonymize-data learnings, so the next run applies them.
```

The page repeats nothing it's flagging:

- **Describe, don't quote.** "A customer's full name and email in row 3 of the billing table", not the name and email. Never put a credential's value in the report.
- **Redact the crop.** A finding's `image` shows where the data is, with the data itself covered by a solid block, so the report doesn't become one more copy of it. The author can open the original file to see it.

Inside a full `audit`, file the same findings under `Client data` in the audit's report instead, and offer this page afterwards if there are more than a few.

## 6. Apply what's accepted, and remember the decisions

Wait for the author's prompt. Then:

- **Accepted:** apply the recommendation as written, or as their note changes it, following the treatments in `anonymize-text` for text and `anonymize-images` for images, video and PDFs. One change per finding, so any one can be undone.
- **Rejected:** change nothing. Set the finding's `wontFix` to their note, or to `true` if they gave none, so it moves to the page's Kept as is group.
- **Rebuild and republish** the page to the same place, with an `after` crop on each anonymized finding.
- **Save the decisions** to the learnings file from step 0, creating it if needed. Add each rejection under `## Keep public` and each accepted rule that will matter next time under `## Always anonymize`, in the author's words where they gave them, with the date. Add the stand-ins you used under `## Stand-ins`. Say in chat what you added. Only record what the author decided: nothing goes in on inference.

### What anonymizing can't reach

Say plainly what anonymizing the files doesn't reach:

- **Git history.** If the repository is public, the originals are still in it. Removing them means rewriting history (`git filter-repo`) and force-pushing, which breaks every clone and fork. That's the author's decision; explain it, and never do it unasked.
- **Caches and archives.** CDNs, image services, search engines, social previews and the Wayback Machine keep old copies. Purge the host's cache after deploying, and tell the author where else copies may live (and that archive.org takes removal requests).
- **Credentials** found in any image need revoking and rotating, whatever happens to the picture.
