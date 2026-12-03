---
name: responsive-images
description: "Make a website's images as light as they can be at every width — srcset with a few widths and a sizes that matches how wide each image really renders, AVIF and WebP with a JPEG or PNG fallback, no file wider than twice its largest displayed size, width and height set so nothing shifts, above-the-fold images loaded eagerly and the rest lazily, using the framework's own image component where it has one. Use this whenever the user asks about image size or weight, srcset or sizes, picture elements, WebP or AVIF, lazy loading, layout shift from images, Largest Contentful Paint, or why a phone downloads a huge image."
---

# Responsive images

Images are usually most of what a page downloads, and the easiest to cut: the same picture can weigh a tenth as much on a phone without looking any different. This check measures what each image costs at a phone and a desktop width and fixes the markup and formats so each visitor gets the smallest file that looks right. Read `../audit/references/principles.md` first if it's there: the author's choice of image and crop stands.

## 1. Measure what each image costs

Build for production. On each page, at 375px and 1440px wide with cache disabled, list every image: the file the browser chose, its size, its natural width, and the width it's displayed at. Note which are above the fold.

## 2. What each image needs

- **The right file for the width.** Any photo or large image shown at different widths needs `srcset` with a few widths and a `sizes` that says how wide it actually renders (`sizes="(min-width: 960px) 50vw, 100vw"`), so a phone doesn't download the desktop file. The largest candidate only needs about twice the image's widest displayed size, for high-density screens; a 5000px original is never needed. Check `sizes` against the rendered width in the browser: a missing or wrong `sizes` defaults to `100vw` and makes the browser pick a file far too big.
- **Modern formats.** Serve photos as AVIF first, then WebP, with JPEG (or PNG for transparency) as the fallback, in one `<picture>` so each browser takes the smallest format it supports: AVIF is often about half a JPEG's size, WebP about a quarter to a third smaller. Use `<picture>` with different sources only when the crop changes between widths (art direction), not just the size.
- **No layout shift.** `width` and `height` on every image, so the browser reserves the space before the file arrives.
- **Loading order.** Above-the-fold images load eagerly (and the largest one can take `fetchpriority="high"`); the rest take `loading="lazy"`. A lazy-loaded hero image is a common reason the page's largest paint is late.

## 3. Use the framework's image component

Prefer the framework's image component where it generates the formats, widths and markup for you: in Astro, `<Picture src={img} formats={['avif', 'webp']} widths={[...]} sizes="..." alt="..." />` with the image imported from `src/` (not `public/`, which Astro doesn't process); in Next, `<Image>` with `formats` set in `next.config`. Check the build has the image processor it needs (sharp) enabled.

## 4. Report and fix

Use the shape in `../audit/SKILL.md` when running inside an audit, under `Performance`. Give a table of each image with what it downloads at 375px and 1440px, and what it would download fixed. Lead with the biggest savings. On its own, use the headings Serious, Moderate, Minor, Already good, Not checked.

Change nothing until the user picks, make each change on its own so it can be reverted, and after fixing, measure again at both widths and give before and after. Never commit or push unless asked.
