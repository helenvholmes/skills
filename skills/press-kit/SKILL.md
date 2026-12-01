---
name: press-kit
description: Put together a brand's press kit — the logo suite (every lockup in full colour, black and white, as SVG, PDF and large transparent PNG), a brand sheet (colours, type, clear space, minimum size, misuse), product screenshots, headshots and photography with credits, the boilerplate and fact sheet, and a /press page with a single download — built from what the brand already has, named so anyone can find the right file, and checked before a journalist, partner or printer opens it. Use this whenever someone asks for a press kit, media kit, brand assets page, logo pack or downloads, brand guidelines or a brand sheet, "where do people get our logo", or is preparing for press, a partnership, a sponsorship or a conference.
---

# Press kit

A press kit is for someone in a hurry who doesn't know the brand: a journalist on deadline, a partner's designer making a co-branded slide, a conference organiser filling a sponsor wall, a printer. They need the right file first time, with no back-and-forth, and they'll use whatever they can find if the right one isn't there: a blurry logo screenshotted from the website, a headshot cropped from a group photo. This skill makes sure the right file is there.

Read `../audit/references/principles.md` first if it's there. Three rules shape this skill: the author's design decisions stand (the kit packages the brand; it doesn't redesign it), facts come from the author (numbers, dates, names, quotes, colour values for print), and nothing is made or changed until the author picks it.

Sizes and formats come from `../social-kit/references/sizes.md`; rendering uses `../social-kit/scripts/render.mjs`.

## 1. The brief

Answer from the project first, then ask, one at a time, only what it doesn't say:

- **Who it's for.** Press, partners, sponsors and events, app reviewers, investors. The audience decides the emphasis: press want photos and facts, partners want logos and usage rules, printers want vectors and colour values.
- **What exists.** A `brand/` folder, a Figma file, a designer's handoff, an old press page. Inventory it before making anything.
- **The source files.** Who has the original artwork (Figma, Illustrator, Affinity)? Vector exports for print should come from there: an SVG rebuilt from a PNG trace is not the logo.

Show the author a checklist of the kit's contents (the sections below, cut to what the audience needs) before making anything.

## 2. The logo suite

The grid every kit needs, with only the lockups the brand actually has:

| Lockup | What it is | Where it's used |
|---|---|---|
| Primary | The logo as normally shown | Most places |
| Horizontal | Mark beside the name | Headers, wide spaces, sponsor walls |
| Stacked | Mark above the name | Square and tall spaces |
| Wordmark | The name alone | Where the mark would be too small |
| Symbol | The mark alone | Avatars, favicons, app icons, anywhere small or square |

Each lockup in three colourways: **full colour**, **black** (one ink, for newspapers, forms and engraving) and **white** (for dark backgrounds and photographs). Each colourway in three formats: **SVG** (screens and designers), **PDF** (print, vector, exported from the source file) and **transparent PNG** at about 500px and 2000px wide (slides, documents, CMS uploads: most people can't use an SVG).

- **Only lockups that exist.** Recolouring a logo to black or white is mechanical; do it. Arranging a new stacked or horizontal version is a design decision: propose it, show it, and make it only if the author picks it.
- **Clean files.** Trim the artboard to the artwork, so the file's edge is the logo's edge and spacing is set by the person placing it. Text converted to outlines, no embedded rasters, no editor metadata, colours exactly the palette values.
- **Render the PNGs from the SVG** with `render.mjs --width 2000 --transparent`, so every size matches the vector exactly.
- **Name every file** `<brand>-<lockup>-<colourway>[-<width>].<ext>`: `acme-horizontal-fullcolour.svg`, `acme-symbol-white-2000.png`. A name that says what the file is means nobody has to open twenty files to find one.

## 3. The brand sheet

One page (two at most), made as HTML and rendered to PDF with `render.mjs brand-sheet.html brand-sheet.pdf --size 794x1123` (A4; 816x1056 for US Letter), plus a PNG of each page for the press page:

- **Logo on light and on dark**, with **clear space** (the margin nothing else enters, given as a fraction of the mark, such as "the height of the 'a'") and **minimum size** (in px for screens and mm for print, the smallest the logo still reads at).
- **Colours.** HEX and RGB from the site. CMYK and Pantone only if the author or their designer has them: a converted CMYK value or a guessed Pantone match prints visibly wrong, so leave a marked gap rather than invent one.
- **Type.** The typefaces by name, where they're licensed, and what each is used for. Don't put font files in the kit: most licences don't allow it.
- **Misuse.** Four to six small examples drawn from the real logo: stretched, recoloured, rotated, outlined, given effects, placed on a busy photograph without its white version. Showing is faster than describing.
- **Co-branding**, if partners will use it: the lockup with a partner's logo (separated by a rule or "×", equal optical weight, shared clear space).

## 4. Images

- **Product screenshots.** Raw (the screen alone, at 2× resolution) and framed (in a device or on a brand background), each with a one-line caption. Real product only. Anything showing real customer data goes through `anonymize-data` first.
- **Photography.** Hero and in-use images at 2000px or more on the long side, JPEG at quality 85–90, under 10 MB each so they survive email.
- **Headshots.** Every person the press might write about, matching each other (same background, light and crop), in landscape and portrait, at 2000px or more. Get each person's agreement before publishing their photo.
- **Credits.** A `credits.txt` naming the photographer for each image, and anything the licence requires.

## 5. Words

Drafted with `copywriting`, with every fact from the author:

- **Boilerplate** at about 50 and 100 words: what the brand is, who it's for, what's different. The paragraph journalists paste at the end of an article.
- **Fact sheet**: founded, founders, location, what it does, key numbers, notable customers or partners, and links. Leave marked gaps (`[year founded?]`) for anything the project doesn't state, and ask.
- **Press releases**, if there are any, as PDFs with dates.
- **Press contact**: a name and an address that's checked, and how fast they'll answer.

## 6. The press page and the download

The kit lives at `/press` (or `/brand`) on the site, built with the site's own layout:

- A preview of every asset with a direct link to each file, white logos shown on a dark swatch so they don't look blank, and the file's format and size beside the link.
- **One ZIP of everything**, linked at the top, with a README inside saying what each folder holds, who to contact and the date it was updated. Keep it under about 50 MB; link large video separately.
- The boilerplate as text, so it can be copied, and the press contact.
- A short usage line: who may use the assets, and for what (editorial coverage, partner materials), and that the logo isn't to be changed.
- The date the kit was last updated.

The press page gets shared more than most pages: run `social-preview` on it.

## 7. Check the kit

Run `scripts/check-kit.mjs` on the kit folder:

```bash
node scripts/check-kit.mjs public/press --palette "#c95e46,#1d1d1b,#f9f3ef"
```

It prints the lockup × colourway grid with the formats in each cell, then flags gaps (no white version, no PNG, no symbol, no PDF), SVGs that will render differently for other people (live text, embedded rasters, physical units, editor leftovers, colours off the palette), logo PNGs without transparency, press images under 2000px, font files that shouldn't be shared, and missing documents. Then look at the logos yourself on light and dark swatches at their minimum size, and open the ZIP somewhere fresh to check it unpacks into something a stranger could navigate.

## 8. Report

Report the grid, what was made, what's missing and why (most often a source file only the author or their designer has), and every gap left for a fact. Change nothing in the project until the author picks it, make each part (logos, brand sheet, images, page) a separate change, and never commit or push unless asked.
