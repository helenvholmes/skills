# Sizes

Every image a website or brand gets asked for, at the size to make it. **Checked December 2026.** Platforms change these without notice; before a launch, re-check the rows marked *guide* and anything more than six months old, and update the date.

The **Source** column says how sure the number is. *Official*: the platform's own help or developer docs say so. *Guide*: the platform publishes nothing, so this is the figure current size guides agree on, or the safest of the ones they disagree on.

Rules that hold across every table:

- **Make it at the size shown, at 1×.** The sizes below are already large enough for high-density screens. Don't double them unless the row says @2x.
- **sRGB, PNG for flat colour and type, JPEG for photographs.** No transparency anywhere it would show as black (Apple, Google Play, iOS home screens) or vanish on a dark background (most feeds).
- **File weight matters more than people expect.** The smallest limit in a row's group decides the file: one share image under 300 KB works everywhere.

## Link previews

| Asset | Size | Limit | Source | Notes |
|---|---|---|---|---|
| Open Graph image (`og:image`) | 1200×630 | 8 MB Facebook, 5 MB X and LinkedIn | Official | Facebook asks for 1080px or more wide and refuses under 600. 1.91:1 is the shape every platform's wide card uses |
| LinkedIn link image | 1200×627 | 5 MB | Official | The OG image above works; LinkedIn's minimum is 1200×627 |
| X `summary_large_image` | 2:1, min 300×157 | 5 MB | Official | Uses `og:image`. JPEG, PNG, WebP or GIF (first frame) |
| X `summary` | 1:1, min 144×144 | 5 MB | Official | The small square card |
| WhatsApp | ≥300 px wide, ≤4:1 | 600 KB | Official | Heavier images show no picture. Under 300 KB is reliable in practice |
| GitHub repository social preview | 1280×640, min 640×320 | 1 MB | Official | Avoid transparency: it lands on a dark background in dark mode |

## Site icons

| Asset | Size | Source | Notes |
|---|---|---|---|
| `favicon.svg` | any (square viewBox) | Official | Linked with `<link rel="icon" type="image/svg+xml">`. A `prefers-color-scheme: dark` style inside keeps it legible on dark tab bars |
| `favicon.ico` | 32 and 16 in one file | Convention | Served at `/favicon.ico`: older browsers, feed readers and crawlers request it regardless of links |
| `apple-touch-icon.png` | 180×180 | Official | Opaque: iOS shows transparent pixels as black. iOS rounds the corners itself, so draw it square |
| Manifest icon | 192×192 and 512×512 | Official | `purpose: "any"` |
| Manifest maskable icon | 512×512 | Official | A separate file with `purpose: "maskable"`. Everything that matters inside the central circle 80% of the width across; the outer 10% on each side may be cropped |
| Manifest monochrome icon | 512×512 | Official | Optional: one flat colour on transparency, for Android's themed icons |
| `theme-color` | — | Official | One `<meta>` per theme, each with `media="(prefers-color-scheme: …)"` |
| Safari pinned tab (`mask-icon`) | — | — | Obsolete; Safari uses the regular favicon. Skip it |

## Profile pictures

Every one of these is shown as a circle somewhere. Keep the mark inside the inscribed circle, with a margin: the sides and corners are cropped.

| Platform | Upload | Shown at | Limit | Source |
|---|---|---|---|---|
| X | 400×400 | circle | 2 MB | Official |
| LinkedIn Page logo | 400×400 (min 268) | square | 3 MB | Official |
| LinkedIn personal photo | 400×400 | circle | 8 MB | Official |
| YouTube | 800×800 | 98 px circle | 4 MB | Official |
| Instagram, Threads | 1080×1080 | circle | — | Guide |
| Facebook Page | 720×720 | 176 desktop, 196 mobile | — | Guide |
| TikTok | 400×400 or more | circle | — | Guide |
| Bluesky | 1000×1000 | circle | 1 MB | Guide (the byte limit is official) |
| Mastodon | 400×400 | rounded square | 2 MB | Official |
| Discord server icon | 512×512 | circle | — | Official |
| Twitch | 256×256 | circle | — | Guide |
| GitHub organisation | 500×500 | rounded square | 1 MB | Guide |

## Banners and headers

| Platform | Upload | Limit | Source | What gets covered or cropped |
|---|---|---|---|---|
| X header | 1500×500 | 5 MB | Official | Avatar covers the lower left; the top and bottom are trimmed on some screens. Keep content in the middle band |
| LinkedIn Page cover | 4200×700 (6:1) | 3 MB | Official | Logo covers the lower left. Changed from 1128×191 in 2025: old covers render soft |
| LinkedIn personal background | 1584×396 (4:1) | 8 MB | Guide | Photo covers the lower left; mobile trims the sides |
| Facebook Page cover | 1640×624 | — | Guide | Desktop shows about 820×312 (all of it); mobile shows a 16:9 slice from the centre, cutting the sides |
| YouTube channel banner | 2560×1440 | 6 MB | Official | TVs show all of it; desktop shows a 2560×423 strip; the safe area visible everywhere is the central 1546×423 |
| Bluesky banner | 3000×1000 (3:1) | 1 MB | Guide | Avatar covers the lower left |
| Mastodon header | 1500×500 | 2 MB | Official | Avatar covers the lower left |
| Discord server banner | 960×540 | — | Official | Needs server boost level 2 |
| Discord profile banner | 680×240 min | — | Official | |
| Twitch banner | 1200×480 | — | Guide | |

## Posts

| Use | Size | Source | Notes |
|---|---|---|---|
| Square post (Instagram, LinkedIn, Facebook, Threads) | 1080×1080 | Official | Works on every feed |
| Portrait post | 1080×1350 (4:5) | Official | The most screen a feed post can take on a phone. Instagram's profile grid crops it to 3:4, so keep the subject inside the central 1012×1350 |
| Instagram 3:4 post | 1080×1440 | Guide | Matches the profile grid exactly (since 2025); the feed shows it whole |
| Landscape post (X, LinkedIn, Facebook) | 1200×675 (16:9) | Guide | X shows single images from about 2:1 to 3:4 uncropped; outside that it crops from the centre |
| Story, Reel, TikTok, Short | 1080×1920 (9:16) | Guide | Keep text out of the top 250 px and bottom 420 px (name, caption, buttons) and 120 px on the right (the action buttons). These platforms publish no numbers; these are the most cautious of the guides |
| Carousel slide | same as the post's shape | Official | Every slide the same shape as the first, which sets it. A LinkedIn document carousel is a PDF of 1080×1350 pages (≤100 MB, ≤300 pages) |
| Pinterest pin | 1000×1500 (2:3) | Official | Taller pins get cut off in the feed. 20 MB |
| YouTube thumbnail | 1280×720 | Official | 2 MB. The video's length covers the lower right corner: nothing there |

## Launch and app stores

| Asset | Size | Source | Notes |
|---|---|---|---|
| App Store icon | 1024×1024 | Official | Opaque, square corners: Apple rounds them |
| App Store iPhone screenshots | 1320×2868 or 1290×2796 (6.9") | Official | One large set is required; Apple scales it for smaller phones. Up to 10, no transparency. 6.5" (1284×2778) is accepted instead of 6.9" |
| App Store iPad screenshots | 2064×2752 or 2048×2732 (13") | Official | Required if the app runs on iPad |
| Google Play icon | 512×512 | Official | 32-bit PNG, 1 MB. Google applies the mask; keep the mark inside the central circle |
| Google Play feature graphic | 1024×500 | Official | JPEG or 24-bit PNG, no transparency. May be overlaid with a play button in the centre |
| Google Play screenshots | 1080×1920 or larger | Official | 2–8 per device type, long side no more than twice the short, 8 MB, no transparency |
| Product Hunt gallery | 1270×760 | Official | The first image may be cropped to 4:3 in the feed |
| Product Hunt thumbnail | 240×240 | Official | A GIF is allowed, under 3 MB |

## Email

| Asset | Size | Source | Notes |
|---|---|---|---|
| Email header or hero | 1200 px wide, shown at 600 | Convention | PNG or JPEG. Gmail doesn't show SVG |
| Logo in email | 2× the shown size, PNG | Convention | Padded with its own background, so it doesn't vanish when a mail app switches to dark mode |
| Email signature logo | about 300×100, PNG | Convention | Many mail apps block images until asked: the signature still works as text |
| BIMI logo | SVG Tiny PS, square | Official | Only for bulk mail with DMARC enforcement; shows the logo beside the sender in Gmail and Apple Mail |

## Video calls, slides and events

| Asset | Size | Notes |
|---|---|---|
| Virtual background | 1920×1080 | The person covers the centre and lower middle: put the mark in an upper corner, and remember the camera mirrors it for the speaker only |
| Title slide | 1920×1080 | |
| Speaker or event card | 1080×1350 and 1200×675 | One portrait for Instagram and LinkedIn, one landscape for X |
