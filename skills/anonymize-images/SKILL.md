---
name: anonymize-images
description: "Look at every image, video, GIF, PDF and SVG a website serves for real client data a text search can't see — names, emails, avatars and faces, customer rows and figures in product screenshots, internal URLs and browser tabs, credentials in a recording — by eye at full size with OCR and video frames as a second pass, plus the metadata (EXIF, GPS, PDF author, layer names), then fix what the author accepts by re-exporting with fake data, redrawing or covering the region solidly, never blurring, and replacing the files and every generated variant. Use this whenever someone asks whether screenshots, recordings or PDFs show real customer or client data, asks to redact or blur an image, mentions EXIF or image metadata, or is about to publish product screenshots."
---

# Anonymize images

Text search can't see inside a picture, and pictures are where most real client data on a portfolio lives: a table of customers in a screenshot, a colleague's avatar, a revenue chart, a Slack thread, an internal URL in the address bar. This check looks at every image and file yourself, which is the slow part and the part that matters, and fixes what the author accepts in the file itself. Read `../audit/references/principles.md` first if it's there.

What counts as client data, how severe each kind is, and how stand-ins work are in `../anonymize-data/references/client-data.md`. Read it first.

## 1. Know the site and the clients

If `anonymize-data` has run, use its list of everything public (every file the build serves, with every generated variant), its client list and the author's past decisions. Otherwise do its steps 0 and 1 first (`../anonymize-data/SKILL.md`).

## 2. Look at every image

- **Open each image at full size**, not as a thumbnail, and zoom into anything that looks like UI: table rows, sidebars, avatars, notification badges, browser chrome, the corner of a screen recording. Client data hides in the 10px grey text.
- **OCR as a second pass**, if `tesseract` is installed (`tesseract image.png - 2>/dev/null`), then search its output for the patterns in `anonymize-text` step 2. It misses small and stylised text, so it adds to looking; it doesn't replace it.
- **Video and GIFs:** pull frames (`ffmpeg -i clip.mp4 -vf fps=1 frames/%03d.png`, more often for fast cuts) and look at them the same way. A data row visible for half a second is still public.
- **PDFs and decks:** read the text (`pdftotext`), look at each page, and check the metadata.
- **SVGs** are text: search them like pages, including `id`s and layer names exported from the design tool.
- **Metadata:** `exiftool -a -G1 <file>` on every image, video and PDF. Look for GPS, author, owner, software paths with usernames, and document titles.

For each finding, note the file, every page that shows it, and every generated variant of it.

## 3. Recommend, report, apply

Recommend, report and wait for the author's choices as `anonymize-data` steps 4 to 6 say. Inside `anonymize-data`, hand your findings to it; on your own, follow those steps yourself. A finding's `image` shows where the data is with the data itself covered by a solid block, so the report doesn't become one more copy of it.

For what the author accepts, in order of preference:

1. **Re-export from the source with fake data.** Ask whether the design file or a staging environment exists. Swapping the data in Figma, or seeding a demo account, gives a clean image that still looks real. It's the best result when it's available.
2. **Redraw the region.** Cover the data with the surrounding background colour and set fictional text in the same font, size and colour, or replace rows with neutral placeholder bars that keep the table's rhythm. Faces and avatars become initials on a coloured circle, or a generic illustration. Use the stand-ins from the learnings file, so the screenshot matches the text.
3. **Cover it solidly.** A filled block in a colour from the interface, when nothing better fits.

Don't blur or pixelate text. Pixelated and lightly blurred text can often be recovered, especially numbers and anything set in a known font. If a soft look is wanted, fill the region solid first, then blur on top. ImageMagick does both: `magick in.png -fill '#f4f4f5' -draw 'rectangle 120,340 480,368' out.png`.

Then, for every changed image:

- **Replace the file itself**, and regenerate every variant (sizes, formats, placeholders, share images) from the new one. A CSS blur, an overlay or a crop in the page leaves the original at its URL.
- **Strip metadata** from everything served: `exiftool -all= -overwrite_original <files>`, and for PDFs re-export or clear the document info.
- **Rename files** whose names name the client, with redirects only if the old URL was linked from elsewhere (otherwise the redirect keeps the name public).
- Keep a copy of each original **outside the project** (a scratch folder), so a change can be undone, and delete it when the author's happy.
- Take an `after` crop at the same size as the redacted `image`, and add it to the report.

One change per finding, so any one can be undone. Credentials found in any image need revoking and rotating, whatever happens to the picture (see `secrets-scan`). Never commit or push unless asked.
