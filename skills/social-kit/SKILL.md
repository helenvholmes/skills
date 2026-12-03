---
name: social-kit
description: Make the images a brand needs beyond its own website — profile pictures and banners for each social platform, post, story and carousel templates, launch graphics (App Store and Google Play icons, screenshots and feature graphics, Product Hunt, GitHub), email headers and video-call backgrounds — each built from the site's own design at the size the platform actually wants, then checked against that platform's crops, covering UI and real display sizes. Use this whenever someone asks for social media images, profile or header images, a banner, a story or Instagram template, post templates, "assets for launch", app store graphics, a Product Hunt kit, or asks what sizes they need for a platform.
---

# Social kit

A brand turns up in a dozen places it doesn't control: a circle on X, a strip across a LinkedIn page, a tile in an Instagram grid, an icon on a phone. Each crops, covers and shrinks the image differently, and each publishes its sizes somewhere different, if at all. This skill makes the set a brand actually needs, from the brand's own design, and checks each image the way its platform shows it.

Link previews (`og:image`) belong to `social-preview` and the favicon and other site icons to `site-icons`; run those for the website itself. Logo files and a press page belong to `press-kit`. This skill reuses both where they overlap rather than making the same file twice.

Read `../audit/references/principles.md` first if it's there. The rules that shape this skill: the author's design decisions stand (every image uses their palette, type and marks, not a new look), facts come from the author, and nothing is made or changed until the author picks it.

Every size here comes from `references/sizes.md`, which notes when it was checked and how sure each number is. Read it before making anything, and if its date is more than six months old, tell the author the *guide* rows may have moved.

## 1. Find out what's needed

A kit for every platform is forty images nobody maintains. Ask, with your question tool if you have one, and answer from the project first where you can (social links in the site's footer, a launch checklist, an `ios/` or `android/` folder):

- **Which platforms** the brand is on now, or launching on. Only those.
- **What's happening**: a standing presence (profiles and a few templates), a launch (store graphics, a Product Hunt kit, an announcement post), or an event (speaker cards, a title slide, a call background).
- **What already exists**: a `brand/` or `assets/` folder, a Figma file, old banners. Reuse and resize before making new.

Turn the answers into a checklist of files from `references/sizes.md`, one row per file with its platform, size and purpose, and show it to the author before making anything. It's the brief: a wrong list means wasted images.

## 2. Gather the brand

Everything is made from what the brand already has:

- **Marks.** The full logo, and the symbol on its own if there is one. Small and square places (every avatar, every app icon) need the symbol: a wordmark shrunk into a 48px circle is unreadable. If there's no symbol, say so plainly, and offer the options (the first letter in the brand's type, a cropped detail of the logo, a new mark from a designer) for the author to choose. Don't invent a mark.
- **Colours and type.** Take the values from the site's CSS or design tokens, and the font files the site loads. Note which colour pairs pass 4.5:1, with `../contrast-check/scripts/contrast.mjs`, before laying text on anything.
- **Imagery.** Product screenshots, photography and illustration the site already uses. Screenshots with real customer data go through `anonymize-data` first.

Put the shared values in one stylesheet (`brand.css`: `@font-face` rules pointing at the font files, colour variables, the logo as an inline SVG or file path), so every template reads from one place and a colour change is one edit.

## 3. Make each image as a template

Write each image as an HTML page at the platform's exact size, linking `brand.css`, and render it with `scripts/render.mjs`:

```bash
node scripts/render.mjs brand/templates/x-header.html brand/social/x-header.png --size 1500x500
node scripts/render.mjs brand/logo-symbol.svg brand/social/avatar.png --size 1080x1080
```

`render.mjs` waits for fonts, lists each one with its status, and refuses to write the file if one failed or if text fell back to a font that never loaded. It renders at 1× because the sizes in `references/sizes.md` already allow for high-density screens. Use `--transparent` for files that need it and `.jpg` for photographic images.

Per image type:

- **Profile pictures.** The symbol, centred, inside the central 80% circle, on a solid brand colour: transparent avatars land on white in one app and black in the next. One file (1080×1080) serves every platform; export smaller copies only where a platform's upload limit needs it.
- **Banners.** Background colour, pattern or photograph across the whole width, with anything meant to be read inside the safe area. The avatar covers the lower left on most platforms, and phones trim the sides or the top and bottom. Don't repeat the logo next to an avatar that already shows it. A short line (what the brand does, a launch date) is enough.
- **Post templates.** A small set the author will reuse: announcement, quote or testimonial, event, hiring, and a carousel (cover, body slide, end slide). Make each at the shapes the brand posts in (usually 1080×1350 and 1080×1080, plus 1200×675 for X and LinkedIn). Mark text that changes per post with a class (`.slot-title`), so the next post means editing one line, not rebuilding the template.
- **Stories and short video covers.** 1080×1920, with text inside the safe area: the top, bottom and right edge are covered by names, captions and buttons.
- **Launch graphics.** App Store and Google Play icons are opaque, with square corners: the store rounds or masks them. Store screenshots are the real app, captured at the required size, with an optional line of caption above. Never a mock-up of features that don't exist. Product Hunt gallery images and the GitHub social preview follow the same rules as the share image.
- **Email and calls.** Email headers at 1200 wide (shown at 600), PNG or JPEG, never SVG. A video-call background keeps the centre clear for the person and puts the mark in an upper corner.

Text sizes that read. A 1080px post is seen about 390px wide on a phone, a third of its size: text under about 36px on the canvas falls below 12px on screen. Headlines should be much bigger, and the few words on an image should say one thing.

## 4. Check each image the way it's shown

Run `scripts/safe-zones.mjs` on each image with its platform's preset, and look at the page it writes (screenshot it if you can't view it directly):

```bash
node scripts/safe-zones.mjs brand/social/x-header.png /tmp/x.html --preset x-header
node scripts/safe-zones.mjs brand/social/avatar.png /tmp/avatar.html --preset avatar --preset maskable
node scripts/safe-zones.mjs --list
```

It marks what the platform's UI covers (red), what some screens crop to (blue) and what every screen shows (green), then shows the image cropped and shrunk the way it's really seen: circles at 32px, the centre slice of a banner on a phone, a 3:4 grid tile. It also reads the file's real size and warns if it's the wrong shape, too small, or transparent where the platform shows black.

Judge each image there, not in the template:

- **Nothing that matters under red or outside green.** The positions of covering UI are approximate. Leave a margin.
- **Legible at its smallest.** The avatar still reads as the brand at 32px, and the banner's line still reads in the phone view.
- **Contrast.** Text meets 4.5:1 against what's directly behind it, measured where it sits, including over gradients and photographs.
- **Both themes.** Feeds are white and dark. An image whose edge is the feed's own colour loses its shape: give it a colour of its own or a clear edge.
- **Weight.** Under each platform's limit in `references/sizes.md`. Under 1 MB is comfortable for anything but photographs and the YouTube banner.

## 5. Hand it over

Save everything in one folder the author keeps, for example:

```
brand/
  brand.css
  templates/      one HTML file per image, the source of truth
  social/         rendered files, named <platform>-<asset>.png: x-header.png, linkedin-cover.png, avatar.png, post-announcement-4x5.png
  README.md       each file, its size, where it's uploaded, and the date sizes.md was checked
```

Write alt text for every post image and put it in the README next to the file, so it's there when the post goes up.

Don't upload anything or change any profile: the author does that. Do tell them, per platform, what to check right after uploading: look at the profile on a phone and on a desktop, and open a post in the feed, since the crops are only certain once they're live.

## 6. Report

List what was made, each with its preset's crop page as evidence, what was checked, and anything left out and why. Name the platforms whose sizes are *guide* rows in `references/sizes.md`, so the author knows which to look at closely after uploading. Change nothing in the project until the author picks it, keep each image a separate change so it can be reverted alone, and never commit or push unless asked.
