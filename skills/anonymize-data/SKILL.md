---
name: anonymize-data
description: "Check every public page and file of a website for real client data — names, emails, faces and avatars of real people, customer records and figures in product screenshots, internal URLs and tool names, unreleased work, credentials in a screenshot, and clients shown under NDA — in the text, the images, videos and PDFs, and the metadata and filenames, then build a separate report page with every anonymizing recommendation and why, where the author accepts or rejects each one and copies a prompt back, and apply what they accept with consistent fictional stand-ins, replacing the files themselves rather than hiding them, and remembering their decisions for the next run. Use this whenever someone asks to anonymize, redact, scrub or sanitize a site or portfolio, asks whether screenshots show real customer or client data, mentions an NDA or confidential work, or is about to publish case studies or product screenshots."
---

# Anonymize data

Portfolios and product sites are full of screenshots of real work, and real work is full of real people: a customer's name in a table, a colleague's face in an avatar, a revenue figure on a dashboard, a Slack thread, an internal URL in the address bar. Each one was fine inside the company and isn't on the open web. This skill finds every piece of real client data a visitor (or a crawler) can reach, recommends how to anonymize each one and why, on a page of its own where the author accepts or rejects each recommendation, then replaces what they accept with fictional data that keeps the work readable.

Read `../audit/references/principles.md` first if it's there. Two of its rules matter most here:

- **A decision made on purpose is not a finding.** A client the author names with permission, a public launch, a figure the client published themselves: those are theirs to show. You can't know which permissions exist, so a named client or company is the author's call (`yourCall`), never something you anonymize on your own.
- **Nothing changes until the author picks it.** Anonymizing rewrites their work; show what you found first.

## 0. Read what the author decided last time

Look for this site's learnings file, `~/.claude/anonymize-data/<site>.md` (the site's domain, or the project folder's name if it has none). It's written in step 7 from the author's past accept and reject decisions, and it outranks your own judgment:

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

| Kind | Examples | Usual severity |
|---|---|---|
| **Credentials** | An API key, token, password or session URL visible in a screenshot or recording | Serious, and it needs revoking, not just hiding (see `security-audit`) |
| **Real people's personal data** | Names, emails, phone numbers, addresses, usernames and handles, faces and avatars, signatures, in a product screenshot, a chat, a comment thread or a user-research quote | Serious |
| **Customer and business data** | Account names, order or transaction rows, amounts, IDs, health or financial records, private messages, revenue, metrics and growth figures the client never published | Serious |
| **Unreleased or confidential work** | Roadmaps, features that never launched, codenames, internal strategy decks | Serious if under NDA; otherwise the author's call |
| **Internal systems** | Internal hostnames and URLs (`*.corp`, `*.internal`, staging domains, `*.atlassian.net`, Slack workspace names), internal tool names, repo paths, employee directories, browser tabs and bookmarks bars in a screenshot | Moderate |
| **The client's identity** | Logo, name, product name, distinctive UI, when it may be under NDA | Moderate, `yourCall` |
| **Metadata and names** | EXIF (GPS, camera owner, author), PDF author and title, layer and artboard names in an SVG, filenames like `acme-billing-v3.png`, alt text and captions | Minor, unless it reveals something above (then that severity) |

Real data has a texture fake data doesn't: names that aren't "Jane Doe", amounts that aren't round, dates that line up with the project, emails on real domains. When you can't tell whether a value is real or a placeholder the designer typed, list it and ask; don't guess either way.

## 3. Search the text

Search the built output, not only the source, so content from a CMS, MDX or data files is included. Look at visible text, alt text, captions, `title` attributes, meta tags, JSON-LD, feeds and inline JSON data:

- Every name on the client list from step 1, case-insensitively, including in filenames and paths (`find dist -iname '*acme*'`).
- Emails: `[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}`, ignoring the author's own address and `example.com`.
- Phone numbers, street addresses, and long digit runs that could be account or card numbers.
- Internal hosts: `\.(corp|internal|local|lan)\b`, `staging\.`, `atlassian\.net`, `slack\.com/archives`, `notion\.so`, `linear\.app`, `figma\.com/file`, private IP ranges.
- Quotes from user research or support tickets, which often carry the person's name or company.

## 4. Look at every image

Text search can't see inside a picture, so look at each one yourself. This is the slow part, and it's the part that matters.

- **Open each image at full size**, not as a thumbnail, and zoom into anything that looks like UI: table rows, sidebars, avatars, notification badges, browser chrome, the corner of a screen recording. Client data hides in the 10px grey text.
- **OCR as a second pass**, if `tesseract` is installed (`tesseract image.png - 2>/dev/null`), then search its output for the patterns in step 3. It misses small and stylised text, so it adds to looking; it doesn't replace it.
- **Video and GIFs:** pull frames (`ffmpeg -i clip.mp4 -vf fps=1 frames/%03d.png`, more often for fast cuts) and look at them the same way. A data row visible for half a second is still public.
- **PDFs and decks:** read the text (`pdftotext`), look at each page, and check the metadata.
- **SVGs** are text: search them like pages, including `id`s and layer names exported from the design tool.
- **Metadata:** `exiftool -a -G1 <file>` on every image, video and PDF. Look for GPS, author, owner, software paths with usernames, and document titles.

For each finding, note the file, every page that shows it, and every generated variant of it.

## 5. Recommend, with the reason

For every finding, decide the recommendation before writing anything down. Each one says exactly what to do and why that's the right treatment for this piece of data, so the author can judge it without opening the file:

- **The recommendation** (`fix`): the specific change, using the treatments in step 7. "Re-export the billing screenshot from the Figma file with the demo account", "Replace the three customer names in rows 1–3 with fictional names of the same length", "Strip EXIF from all 14 photos in `/public/work`", "Describe the client as 'a European neobank' instead of naming them".
- **Why** (`why`): what it protects, and why this treatment rather than a lighter or heavier one. "The table shows real customers' names and emails; a solid block would hide the table's design, which is the point of the case study, so fictional rows keep it readable." "Pixelating would leave the account numbers recoverable."
- **What it covers**: every page, file and variant the change touches, in `where`.

When there's a real choice between treatments (re-export versus redraw, naming the client versus describing them), make the one you'd pick the recommendation, and give the other in `body` as the alternative, so the author can accept yours or reject it with a note asking for the other.

Recommend nothing for a client the author has permission to name. If you don't know, recommend describing them rather than naming them, mark it `yourCall`, and say that rejecting it is the right answer if they have permission.

## 6. The report page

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

## 7. Apply what's accepted, and remember the decisions

Wait for the author's prompt. Then:

- **Accepted:** apply the recommendation as written, or as their note changes it, following the treatments below. One change per finding, so any one can be undone.
- **Rejected:** change nothing. Set the finding's `wontFix` to their note, or to `true` if they gave none, so it moves to the page's Kept as is group.
- **Rebuild and republish** the page to the same place, with an `after` crop on each anonymized finding.
- **Save the decisions** to the learnings file from step 0, creating it if needed. Add each rejection under `## Keep public` and each accepted rule that will matter next time under `## Always anonymize`, in the author's words where they gave them, with the date. Add the stand-ins you used under `## Stand-ins`. Say in chat what you added. Only record what the author decided: nothing goes in on inference.

### Treatments

#### Text

- Replace with **fictional data of the same shape**: a name of similar length and the same kind (a person for a person, a company for a company), an email at `example.com`, `example.org` or `example.net` (reserved for exactly this), phone numbers in a reserved fictional range (`555-0100` to `555-0199` in North America, Ofcom's drama ranges in the UK), figures rounded or scaled so trends keep their shape but not their values.
- **Stay consistent.** Keep one table of real → fictional for the whole site, so the same customer has the same fake name in the text, the caption and the screenshot. It goes in the learnings file's Stand-ins, never in the project: it's a key to the real data.
- Never swap in a **real** company, product or person, and avoid fictional names that happen to belong to someone (check a company name quickly before using it).
- A client's name the author can't use becomes a description of the client ("a European neobank", "a Fortune 500 retailer"), which usually tells a reader more anyway.

#### Images and video

In order of preference:

1. **Re-export from the source with fake data.** Ask whether the design file or a staging environment exists. Swapping the data in Figma, or seeding a demo account, gives a clean image that still looks real. It's the best result when it's available.
2. **Redraw the region.** Cover the data with the surrounding background colour and set fictional text in the same font, size and colour, or replace rows with neutral placeholder bars that keep the table's rhythm. Faces and avatars become initials on a coloured circle, or a generic illustration.
3. **Cover it solidly.** A filled block in a colour from the interface, when nothing better fits.

Don't blur or pixelate text. Pixelated and lightly blurred text can often be recovered, especially numbers and anything set in a known font. If a soft look is wanted, fill the region solid first, then blur on top. ImageMagick does both: `magick in.png -fill '#f4f4f5' -draw 'rectangle 120,340 480,368' out.png`.

Then, for every changed image:

- **Replace the file itself**, and regenerate every variant (sizes, formats, placeholders, share images) from the new one. A CSS blur, an overlay or a crop in the page leaves the original at its URL.
- **Strip metadata** from everything served: `exiftool -all= -overwrite_original <files>`, and for PDFs re-export or clear the document info.
- **Rename files** whose names name the client, with redirects only if the old URL was linked from elsewhere (otherwise the redirect keeps the name public).
- Keep a copy of each original **outside the project** (a scratch folder), so a change can be undone, and delete it when the author's happy.
- Take an `after` crop at the same size as the redacted `image`, and add it to the report.

#### What anonymizing can't reach

Say plainly what anonymizing the files doesn't reach:

- **Git history.** If the repository is public, the originals are still in it. Removing them means rewriting history (`git filter-repo`) and force-pushing, which breaks every clone and fork. That's the author's decision; explain it, and never do it unasked.
- **Caches and archives.** CDNs, image services, search engines, social previews and the Wayback Machine keep old copies. Purge the host's cache after deploying, and tell the author where else copies may live (and that archive.org takes removal requests).
- **Credentials** found in any image need revoking and rotating, whatever happens to the picture.
