---
name: social-preview
description: Get a website ready to be shared — the Open Graph and X card tags every page needs, a share image (1200×630), drafted in a few directions for the author to pick and made from the site's own design, that still reads when a feed shrinks it to a phone column or a chat app crops it to a square, a check of what a link-preview crawler actually sees, including the image's real size. Use this whenever someone asks about social previews, link previews, share cards, unfurls, OG tags or og:image, Twitter/X cards, "what shows up when I paste my link", a launch or announcement, wants a new or different share image, or why a shared link shows no picture, the wrong picture or an old one.
---

# Social preview

When someone pastes a link into a post, a chat or a Slack channel, a crawler fetches the page and builds a card from its tags: a title, a line of description, the domain and an image. That card is often the first thing anyone sees of the site, and it's made by a robot that doesn't run JavaScript, doesn't wait, and caches what it saw for days. This skill makes sure the robot finds the right things, and that the image survives the sizes it's actually shown at.

The favicon and other site icons belong to `site-icons`; profile pictures, banners, post templates and store graphics to `social-kit`; logo files and a press page to `press-kit`. Sizes for every platform, with how sure each one is, are in `../social-kit/references/sizes.md`.

Read `../audit/references/principles.md` first if it's there. Two of its rules shape this skill: the author's design decisions stand (the card is built from their palette and type, not a new look), and nothing changes until the author picks it.

## 1. Find every page that gets shared

List the pages people will link to: the home page, every article, case study and project page, and anything announced on its own (a launch page, a talk, a PDF). Note how the pages are built (static HTML, a framework's head API, a CMS field) so the tags can come from the same place as the rest of the page's content, not a hand-copied list that drifts.

A page whose tags are added by client-side JavaScript has none as far as crawlers are concerned. If the site renders in the browser, the tags must be in the HTML the server sends: prerendering, server rendering, or a static `<head>`.

## 2. Check what a crawler sees

Run `scripts/check-preview.mjs` on each page, against what's served, not the source:

```bash
node scripts/check-preview.mjs https://example.com/writing/post
node scripts/check-preview.mjs dist/index.html --origin http://localhost:4321
```

It reads the HTML without running scripts, prints the title, description, URL and image a preview would use and where each came from, then downloads the image and reads its real size from the file. `--origin` lets a local build stand in for production when the tags point at the live domain. Lines marked `BROKEN` stop the preview working; `NOTE` lines make it worse. It exits 1 on anything broken, so it can run in CI.

The concepts to name in findings:

- **Open Graph metadata.** Every shared page has `og:title`, `og:description`, `og:url`, `og:type` (`website`, or `article` for posts) and `og:image`, plus `og:image:width`, `og:image:height` and `og:image:alt`. `og:site_name` is worth adding on sites with many pages. X reads these too; add `twitter:card` set to `summary_large_image`, or it shows a small square thumbnail.
- **Per-page tags.** Each page says what *it* is. The same title and description on every page means every shared article looks like the home page. Titles fit in about 60 characters (previews cut the rest), descriptions in one or two sentences, and both lose the site-wide suffix that `<title>` often carries.
- **Absolute image URLs.** `og:image` and `og:url` are full `https://` URLs on the production domain. A relative path, `localhost`, or a preview deployment's URL that later disappears all leave the card blank.
- **Image format and size.** PNG or JPEG (WebP works on most platforms; SVG and AVIF aren't reliably shown). About 1.91:1, 1200×630 being the standard. Under 300 KB works everywhere: WhatsApp drops images over 600 KB, and X and LinkedIn refuse anything over 5 MB. The declared width and height match the file: they let the first share show the image straight away instead of after the platform has measured it.
- **Reachable.** The image and page return 200 to a stranger: not behind a login, a preview-deployment password, or a `robots.txt` rule that blocks crawlers.

## 3. Show every share image where it appears

Make one page the author can look through: every share image the site uses, each in the places it turns up. Run `scripts/gallery.mjs` on the live site:

```bash
node scripts/gallery.mjs https://example.com/ --crawl --out /tmp/share-gallery
```

`--crawl` reads the sitemap and follows same-origin links (up to `--max`, 60 by default: raise it to cover a whole archive or library), reading each page the way a crawler does. It downloads each distinct `og:image` once into `img/` and writes `index.html` beside it. The page opens with a contact sheet of every image, flagged where one is cropped by its shape, too narrow, over 600 KB, relative or missing alt text, then a section per image: the full image with the step 4 guides, the pages that use it with their titles and descriptions, and the card each app draws from them (iMessage, WhatsApp, Slack, Discord, X, LinkedIn, Facebook, Bluesky, and the 120px and 64px squares), with a switch between light and dark apps. Pages with no image get a section of their own, showing the text-only cards they fall back to. Old URLs that redirect elsewhere are shown with the card of the page they land on, since that's what a share of them shows.

The cards follow each app's layout (what it shows, in what order, how it crops and cuts text off); they're not copies of the apps, and are labelled with the app's name only, no logos.

**Hand it over as an artifact.** If you have a tool that publishes a page with its own files (an artifact or similar), publish the folder as it is (`index.html` plus every file in `img/`) and give the author the link. Look at every image in the contact sheet before publishing: they come from the site, and a library or link page often carries other sites' images. Without such a tool, open `index.html` in a browser or give the author its path. Run it again after the images or tags change, so the author can see the before and after.

## 4. Look at the image the way it's shown

A share image is designed at 1200×630 and almost never seen at that size. Run `scripts/preview-crops.mjs` and screenshot the page it writes:

```bash
node scripts/preview-crops.mjs public/og-image.png /tmp/crops.html --title "…" --desc "…" --domain example.com
```

It shows the image full size with guides (the centre square, a 2:1 crop and a 60px margin), as a 500px wide card, at 340px as in a phone feed, and as the 120px and 64px square thumbnails chat apps use. Judge the image there, not in the design file:

- **Legible at phone size.** At 340px wide the card is shown at 28% of its size, so text needs to be about 40px or larger on the 1200px canvas to stay readable (around 11px on screen). Anything smaller is texture, not words: cut it, or make it bigger.
- **Few words.** The title and description already sit under the image as text. The image's job is recognition: the name or mark, and at most one short line. Repeating the title in the image is fine; a paragraph is not.
- **Safe area.** Keep everything at least 60px from every edge, and inside the 2:1 band: some platforms trim the top and bottom.
- **The square crop.** Chat apps and X's small card cut the centre square out of the wide image. Whatever must survive that (a mark, a monogram, the first word of the name) goes in the middle. If the design can't put it there, say so, and consider a mark that reads on its own.
- **Contrast.** Text on the image meets 4.5:1 against what's behind it, measured with `../contrast-check/scripts/contrast.mjs`. Text over a photo needs a solid or scrimmed area behind it, checked where the text actually sits.
- **Both themes.** The image is shown on white feeds and dark ones. An image whose background is the page's own light colour can disappear into a white card; give it its own colour or a clear edge.

## 5. Make the image from the site itself

When the site needs a share image, or the author wants a new one, build it from the site's own design: its colours, typefaces and a layout the author would recognise, not a template. The author's decisions stand here as everywhere: use their palette and type, and suggest, don't impose, any change to them.

**Draft directions first.** What the image should look like is the author's call, and few people can pick from a description. Before finishing one image, make three or four rough drafts and let the author choose:

- **Gather what the brand already has.** Marks and monograms (a favicon, a Discord or app icon, a logo), recurring motifs (a squiggle, a pattern, handwriting, an illustration style), the palette and the display face. Look in `brand/` or `assets/` folders and the site's icon files as well as the pages. A share image the platform picked for itself (the first photo on the page, often the author's face) means the author never chose one; it's no direction to keep.
- **Make each draft a real choice.** Vary one big thing per draft: the background colour (each of the brand's strong colours), wordmark against symbol, plain type against the site's motif. Every draft keeps the name inside the centre square and passes step 4, so the author chooses between looks, not between working and broken.
- **Keep the words evergreen.** Leave out prices, "spots left", "waitlist open" and dates unless the author asks for them: the title and description under the card carry the offer, and the image outlives it.
- **Show them as they'll be seen.** Render each draft as item 2 below describes, then pass them all to `scripts/preview-crops.mjs` in one call. With several images it writes one comparison page: a row per draft at full width, phone-card size and both square crops. Screenshot it, show it to the author with one line on what each draft is for, and ask which to ship, with your question tool if you have one.

Drafting is done when the author has picked one, or asked for a mix. Then finish that draft:

1. **Write it as an HTML page** 1200×630 that loads the site's own font files (self-hosted ones by `file://` path, so the render doesn't depend on a network) and uses its colour values.
2. **Render it** at exactly 1200×630 with a device scale factor of 1, after `document.fonts.ready`, and confirm every font reports `loaded`. A fallback font in a share image is easy to miss and ships for months. `../social-kit/scripts/render.mjs og.html og-image.png --size 1200x630` does all of this and refuses to write the file if a font didn't load.
3. **Save it as PNG** for flat colour and type, JPEG for photographs, next to the site's other static assets, with a stable name. Then run steps 2 to 4 on it.
4. **Keep the source.** Save the HTML template and its font files in the repo (a `brand/share-image/` folder works), with the render command in a comment or a script beside it, so the image can be regenerated when the name, tagline or design changes.

For sites with many pages, one card per page beats one for the whole site: generate them at build time from each page's title (a template rendered by a headless browser, or the framework's own image route), falling back to the site card for pages without one.

## 6. After shipping: caches

Platforms cache a page's card for days, sometimes weeks, so a fixed tag doesn't fix links already shared. Tell the author:

- Facebook's [Sharing Debugger](https://developers.facebook.com/tools/debug/) and LinkedIn's [Post Inspector](https://www.linkedin.com/post-inspector/) fetch the page again and show what they see. Use them after every change to the tags or image.
- Other platforms have no refresh button. A new image filename (`og-image-2.png`) makes every platform fetch it fresh for new shares; changing the bytes behind the same URL may not.
- Test with a real share in a private message to yourself before announcing anything.

## 7. Report and fix

Inside `audit`, these are findings under `Basics`, in the shape in `../audit/SKILL.md`: no share image, a broken or relative image URL, or tags missing so the card falls back to nothing are **moderate** (every share of the site looks broken); the rest are **minor**. Give the image's crops as the finding's `image` (a screenshot of the preview-crops page), and once fixed, the same crops as `after`. Link the gallery from step 3 at the top of the report. On its own, use the same headings: Serious, Moderate, Minor, Already good, Not checked. Under "Not checked", list the platforms you couldn't see a real share on.

Change nothing until the author picks. Make each fix on its own: tags in one change, the image in another, so either can be reverted. Never commit or push unless asked.
