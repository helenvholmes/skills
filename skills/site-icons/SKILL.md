---
name: site-icons
description: "Check and make a website's icons — the favicon (an SVG that stays legible on dark tab bars, plus /favicon.ico), the apple-touch-icon for iPhone home screens, the web app manifest's icons including the maskable one Android crops, and theme-color for each theme — reading what the site actually serves and each file's real size, then drawing anything missing from the site's own mark. Use this whenever someone asks about a favicon, tab icon, bookmark icon, apple-touch-icon, home screen or app icon for a website, a web app manifest, maskable icons, theme-color, or why their site shows a blank or blurry icon."
---

# Site icons

The other picture of a site people see: in the tab, in bookmarks, on a phone's home screen, in a feed reader. It's tiny, easy to ship without because nothing breaks, and the first thing to look wrong next to every other tab. This skill checks what the site serves and makes what's missing from the site's own mark.

Link previews and share images belong to `social-preview`; profile pictures and store icons to `social-kit`; logo files to `press-kit`. Sizes for every platform, with how sure each one is, are in `../social-kit/references/sizes.md`.

Read `../audit/references/principles.md` first if it's there. The author's mark and colours stand: an icon is drawn from them, not redesigned.

## 1. Check what's served

Run `scripts/check-icons.mjs` on the home page, as served:

```bash
node scripts/check-icons.mjs https://example.com/
node scripts/check-icons.mjs dist/index.html
```

It reads the icon links, `/favicon.ico`, the web app manifest and `theme-color` from the HTML without running scripts, fetches each icon and reads its real size from the file. Then check every other page links the same icon: a page with its own `<head>` (a blog template, a standalone landing page) often forgets it. Pages that are separate sites (examples, demos) can have their own icon or none; don't give them the main site's.

## 2. What a site needs

- **`favicon.svg`**, linked with `<link rel="icon" type="image/svg+xml">`, square, with a `@media (prefers-color-scheme: dark)` style inside if the mark would vanish on a dark tab bar. Draw it for 16px: the symbol, not the wordmark, with detail thickened or dropped.
- **`/favicon.ico`** with 32px (and 16px) in it, served whether or not it's linked: old browsers, feed readers and crawlers request it regardless, and log a 404 when it's missing.
- **`apple-touch-icon.png`**, 180×180 and opaque: iOS shows transparent pixels as black. Draw it square; iOS rounds the corners.
- **A web app manifest** only if the site should install or be saved to an Android home screen: 192 and 512 icons, plus a separate 512 icon with `"purpose": "maskable"` whose mark sits inside the central 80% circle. Check it with `../social-kit/scripts/safe-zones.mjs icon.png out.html --preset maskable`.
- **`theme-color`**, once per theme with `media="(prefers-color-scheme: …)"`, matching the site's own background or header.

## 3. Look at it where it's shown

A number can't say whether a mark reads at 16px. Screenshot the favicon in a real tab on a light and a dark tab bar, and the apple-touch-icon and maskable icon in the crops `safe-zones.mjs` draws. A mark that turns into a smudge at tab size needs the symbol alone, or thicker strokes; say so rather than shipping it.

## 4. Make what's missing

Start from the site's own mark: a symbol or monogram if there is one, the first letter of the wordmark set in the site's display face if not. Write it as an SVG with a square `viewBox`, then make the PNGs from it with `../social-kit/scripts/render.mjs icon.svg apple-touch-icon.png --size 180x180`, after giving the SVG a solid background for the opaque ones. Keep the SVG source in the repo beside the other brand files, so every size can be made again when the mark changes.

## 5. Report and fix

Inside `audit`, these are findings under `Basics`, in the shape in `../audit/SKILL.md`: no favicon at all (no icon link and no `/favicon.ico`) is **moderate**; everything else is **minor**. Give a screenshot of the tab, or the crops, as the finding's `image`, and once fixed, the same view as `after`. On its own, use the same headings: Serious, Moderate, Minor, Already good, Not checked. Under "Not checked", list the devices you couldn't add the site to a home screen on.

Change nothing until the author picks. Make each fix on its own (the favicon, the touch icon, the manifest) so any can be reverted. Never commit or push unless asked.
