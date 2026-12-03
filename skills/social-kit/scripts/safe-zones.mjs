#!/usr/bin/env node
// A page showing an image the way one platform will crop, cover and shrink it,
// so you can see what survives before uploading it.
//
//   node safe-zones.mjs <image> <out.html> --preset <name> [--preset <name> …]
//   node safe-zones.mjs --list
//
// Each preset draws on the full-size image:
//
//   red fill        covered by the platform's own UI (an avatar over a banner,
//                   a story's caption and buttons, a video's running time)
//   blue dashes     a crop some screen shows (mobile, the profile grid, a TV)
//   green dashes    the safe area: what every screen shows
//
// then shows the image at the sizes it's really seen at, cropped the way it
// really is (circles for avatars, the centre strip of a banner, a grid tile).
// It reads the file's real size and says if it isn't the size the platform
// wants, or has transparency where that shows as black.
//
// Positions of covering UI are approximate and change with app versions: they
// mark where not to put anything, not pixel-exact copies of any app. The
// sizes behind each preset are in ../references/sizes.md.

import { readFile, writeFile } from "node:fs/promises";
import { extname } from "node:path";

// Everything in fractions of the canvas (x, y, w, h), so a preset works for any
// upload at the right ratio.
const circle = (x, y, d, aspect = 1) => ({ shape: "circle", x, y, w: d, h: d * aspect });
const PRESETS = {
  avatar: {
    label: "Profile picture (any platform)", size: [1080, 1080], square: true,
    guides: [{ kind: "crop", ...circle(0, 0, 1), label: "circle crop" }, { kind: "safe", ...circle(0.1, 0.1, 0.8), label: "keep the mark inside" }],
    views: [{ label: "Profile, 160px", width: 160, round: "50%" }, { label: "Feed, 48px", width: 48, round: "50%" }, { label: "Reply, 32px", width: 32, round: "50%" }],
  },
  maskable: {
    label: "Android maskable icon", size: [512, 512], square: true, opaque: true,
    guides: [{ kind: "safe", ...circle(0.1, 0.1, 0.8), label: "safe circle (80%)" }],
    views: [
      { label: "Circle", width: 96, round: "50%" },
      { label: "Squircle", width: 96, round: "32%" },
      { label: "Rounded square", width: 96, round: "16%" },
      { label: "Teardrop", width: 96, round: "50% 50% 50% 12%" },
    ],
  },
  "app-icon": {
    label: "App Store / home screen icon", size: [1024, 1024], square: true, opaque: true,
    guides: [{ kind: "safe", x: 0.1, y: 0.1, w: 0.8, h: 0.8, label: "keep detail inside" }],
    views: [{ label: "Home screen, 120px", width: 120, round: "22.5%" }, { label: "Spotlight, 80px", width: 80, round: "22.5%" }, { label: "Settings, 58px", width: 58, round: "22.5%" }, { label: "Notification, 40px", width: 40, round: "22.5%" }],
  },
  "x-header": {
    label: "X header", size: [1500, 500],
    guides: [
      { kind: "safe", x: 0, y: 0.12, w: 1, h: 0.76, label: "shown on every screen" },
      { kind: "cover", ...circle(0.027, 0.667, 0.222, 3), label: "avatar (approx.)" },
    ],
    views: [{ label: "Desktop, 600px", width: 600 }, { label: "Phone, 360px", width: 360 }],
  },
  "linkedin-cover": {
    label: "LinkedIn Page cover", size: [4200, 700],
    guides: [{ kind: "cover", x: 0.02, y: 0.5, w: 0.09, h: 0.6, label: "logo (approx.)" }, { kind: "safe", x: 0.2, y: 0, w: 0.6, h: 1, label: "keep content centred" }],
    views: [{ label: "Desktop, 1128px", width: 1128 }, { label: "Phone, 360px", width: 360 }],
  },
  "linkedin-profile": {
    label: "LinkedIn personal background", size: [1584, 396],
    guides: [{ kind: "cover", ...circle(0.03, 0.62, 0.19, 4), label: "photo (approx.)" }, { kind: "crop", x: 0.125, y: 0, w: 0.75, h: 1, label: "phone (approx.)" }],
    views: [{ label: "Desktop, 804px", width: 804 }, { label: "Phone, 360px", width: 360, crop: [0.125, 0, 0.75, 1] }],
  },
  "facebook-cover": {
    label: "Facebook Page cover", size: [1640, 624],
    guides: [{ kind: "crop", x: 0.162, y: 0, w: 0.676, h: 1, label: "phone shows this 16:9 slice" }],
    views: [{ label: "Desktop, 820px", width: 820 }, { label: "Phone, 360px", width: 360, crop: [0.162, 0, 0.676, 1] }],
  },
  "youtube-banner": {
    label: "YouTube channel banner", size: [2560, 1440],
    guides: [
      { kind: "crop", x: 0, y: 0.353, w: 1, h: 0.294, label: "desktop strip" },
      { kind: "safe", x: 0.198, y: 0.353, w: 0.604, h: 0.294, label: "safe on every device (1546×423)" },
    ],
    views: [{ label: "TV, 640px", width: 640 }, { label: "Desktop, 900px", width: 900, crop: [0, 0.353, 1, 0.294] }, { label: "Phone, 360px", width: 360, crop: [0.198, 0.353, 0.604, 0.294] }],
  },
  "bluesky-banner": {
    label: "Bluesky banner", size: [3000, 1000],
    guides: [{ kind: "cover", ...circle(0.02, 0.62, 0.15, 3), label: "avatar (approx.)" }],
    views: [{ label: "Desktop, 600px", width: 600 }, { label: "Phone, 360px", width: 360 }],
  },
  "mastodon-header": {
    label: "Mastodon header", size: [1500, 500],
    guides: [{ kind: "cover", x: 0.02, y: 0.6, w: 0.16, h: 0.48, label: "avatar (approx.)" }],
    views: [{ label: "Profile, 600px", width: 600 }],
  },
  story: {
    label: "Story / Reel / TikTok / Short", size: [1080, 1920],
    guides: [
      { kind: "cover", x: 0, y: 0, w: 1, h: 0.13, label: "name, progress bar" },
      { kind: "cover", x: 0, y: 0.781, w: 1, h: 0.219, label: "caption, reply box" },
      { kind: "cover", x: 0.889, y: 0.4, w: 0.111, h: 0.381, label: "buttons" },
      { kind: "safe", x: 0.056, y: 0.13, w: 0.833, h: 0.651, label: "safe for text" },
    ],
    views: [{ label: "Phone, 300px", width: 300 }, { label: "Grid tile, 120px", width: 120, crop: [0, 0.125, 1, 0.75] }],
  },
  portrait: {
    label: "Portrait post 4:5", size: [1080, 1350],
    guides: [{ kind: "crop", x: 0.031, y: 0, w: 0.938, h: 1, label: "Instagram grid (3:4)" }, { kind: "crop", x: 0, y: 0.1, w: 1, h: 0.8, label: "square crop" }],
    views: [{ label: "Feed, 390px", width: 390 }, { label: "Profile grid, 130px", width: 130, crop: [0.031, 0, 0.938, 1] }],
  },
  "portrait-3x4": {
    label: "Instagram 3:4 post", size: [1080, 1440],
    guides: [{ kind: "crop", x: 0, y: 0.125, w: 1, h: 0.75, label: "square crop" }],
    views: [{ label: "Feed, 390px", width: 390 }, { label: "Profile grid, 130px", width: 130 }],
  },
  square: {
    label: "Square post", size: [1080, 1080], square: true,
    guides: [{ kind: "safe", x: 0.056, y: 0.056, w: 0.889, h: 0.889, label: "60px margin" }],
    views: [{ label: "Feed, 390px", width: 390 }, { label: "Grid, 130px", width: 130, crop: [0.125, 0, 0.75, 1] }],
  },
  landscape: {
    label: "Landscape post 16:9", size: [1200, 675],
    guides: [{ kind: "safe", x: 0.05, y: 0.089, w: 0.9, h: 0.822, label: "60px margin" }],
    views: [{ label: "Desktop feed, 500px", width: 500 }, { label: "Phone feed, 340px", width: 340 }],
  },
  pinterest: {
    label: "Pinterest pin", size: [1000, 1500],
    guides: [{ kind: "safe", x: 0.06, y: 0.04, w: 0.88, h: 0.92, label: "margin" }],
    views: [{ label: "Feed column, 236px", width: 236 }],
  },
  "youtube-thumb": {
    label: "YouTube thumbnail", size: [1280, 720],
    guides: [{ kind: "cover", x: 0.85, y: 0.86, w: 0.13, h: 0.1, label: "running time" }, { kind: "cover", x: 0, y: 0.97, w: 1, h: 0.03, label: "progress bar" }],
    views: [{ label: "Home, 360px", width: 360 }, { label: "Up next, 168px", width: 168 }],
  },
  "github-social": {
    label: "GitHub repository preview", size: [1280, 640],
    guides: [{ kind: "safe", x: 0.031, y: 0.0625, w: 0.938, h: 0.875, label: "40px border" }],
    views: [{ label: "Card, 500px", width: 500 }, { label: "Phone, 340px", width: 340 }],
  },
  "play-feature": {
    label: "Google Play feature graphic", size: [1024, 500], opaque: true,
    guides: [{ kind: "cover", ...circle(0.44, 0.38, 0.12, 2.048), label: "play button (when there's a video)" }, { kind: "safe", x: 0.1, y: 0.1, w: 0.8, h: 0.8, label: "margin" }],
    views: [{ label: "Store page, 360px", width: 360 }],
  },
  "virtual-background": {
    label: "Video call background", size: [1920, 1080],
    guides: [{ kind: "cover", x: 0.25, y: 0.2, w: 0.5, h: 0.8, label: "the person" }],
    views: [{ label: "Call tile, 480px", width: 480 }, { label: "Gallery tile, 240px", width: 240 }],
  },
};

const args = process.argv.slice(2);
if (args.includes("--list")) {
  for (const [k, p] of Object.entries(PRESETS)) console.log(`${k.padEnd(20)}${p.size.join("×").padEnd(12)}${p.label}`);
  process.exit(0);
}
const presets = [];
for (let i; (i = args.indexOf("--preset")) >= 0; ) presets.push(args.splice(i, 2)[1]);
const [image, out] = args;
if (!image || !out || !presets.length) {
  console.error("Usage: node safe-zones.mjs <image> <out.html> --preset <name> [--preset <name> …]\n       node safe-zones.mjs --list");
  process.exit(1);
}
for (const p of presets) if (!PRESETS[p]) {
  console.error(`No preset "${p}". Run with --list to see them.`);
  process.exit(1);
}

const types = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif" };
const buf = /^https?:\/\//.test(image) ? Buffer.from(await (await fetch(image)).arrayBuffer()) : await readFile(image);
const src = `data:${types[extname(image).toLowerCase()] || "image/png"};base64,${buf.toString("base64")}`;
const dim = imageSize(buf);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const findings = [];
if (dim) console.log(`${image}: ${dim.kind} ${dim.w}×${dim.h}, ${(buf.length / 1024).toFixed(0)} KB${dim.alpha ? ", has an alpha channel" : ""}`);
for (const name of presets) {
  const p = PRESETS[name];
  if (!dim) { findings.push(`Couldn't read the image's size (${name}).`); continue; }
  const [W, H] = p.size;
  const want = W / H, got = dim.w / dim.h;
  if (Math.abs(want - got) / want > 0.02) findings.push(`${p.label}: the image is ${got.toFixed(2)}:1, the platform wants ${want.toFixed(2)}:1 (${W}×${H}). It will be cropped differently from what's shown here.`);
  else if (!p.square && (dim.w < W * 0.98)) findings.push(`${p.label}: ${dim.w}×${dim.h} is smaller than ${W}×${H}; it will be upscaled and look soft.`);
  else if (p.square && dim.w < W * 0.98) findings.push(`${p.label}: ${dim.w}px is under the ${W}px recommended.`);
  if (p.opaque && dim.alpha) findings.push(`${p.label}: the PNG has an alpha channel. If any of it is transparent it shows as black or is rejected: flatten it onto a background colour.`);
}
for (const f of findings) console.log(`NOTE    ${f}`);

const box = (g) => `left:${g.x * 100}%;top:${g.y * 100}%;width:${g.w * 100}%;height:${g.h * 100}%;${g.shape === "circle" ? "border-radius:50%;" : ""}`;
const sections = presets.map((name) => {
  const p = PRESETS[name];
  const [W, H] = p.size;
  const shown = Math.min(900, (W / H) * 600, W);
  const guides = p.guides.map((g) => `<i class="${g.kind}" style="${box(g)}"><span>${esc(g.label)}</span></i>`).join("");
  const views = p.views.map((v) => {
    const [cx, cy, cw, ch] = v.crop || [0, 0, 1, 1];
    const vw = v.width, vh = (vw * (H * ch)) / (W * cw);
    // Scale the whole image so the crop fills the view, then shift it into place.
    const iw = vw / cw, ih = iw * (H / W);
    return `<figure><div class="view" style="width:${vw}px;height:${vh}px;border-radius:${v.round || "4px"}"><img src="${src}" alt="" style="width:${iw}px;height:${ih}px;left:${-cx * iw}px;top:${-cy * ih}px"></div><figcaption>${esc(v.label)}</figcaption></figure>`;
  }).join("");
  return `<section><h2>${esc(p.label)} <small>${W}×${H} · --preset ${esc(name)}</small></h2>
<div class="canvas" style="width:${shown}px;aspect-ratio:${W}/${H}"><img src="${src}" alt="">${guides}</div>
<div class="views">${views}</div></section>`;
}).join("");

const page = `<!doctype html><meta charset="utf-8"><title>Safe zones</title>
<style>
  body { margin: 0; padding: 32px; font: 14px/1.4 system-ui, sans-serif; background: #f3f3f1; color: #1d1d1b; }
  h2 { font-size: 15px; margin: 40px 0 12px; } h2 small { font-weight: 400; color: #666; margin-left: 8px; }
  section:first-of-type h2 { margin-top: 0; }
  .canvas { position: relative; overflow: hidden; max-width: 100%; box-shadow: 0 0 0 1px #ccc; }
  .canvas > img { width: 100%; height: 100%; object-fit: fill; display: block; }
  .canvas i { position: absolute; pointer-events: none; box-sizing: border-box; }
  .canvas i span { position: absolute; left: 4px; top: 2px; font: 600 11px system-ui; padding: 1px 4px; border-radius: 3px; white-space: nowrap; }
  .cover { background: rgba(229, 0, 60, .35); border: 1px solid #e5003c; } .cover span { background: #e5003c; color: #fff; }
  .crop { border: 2px dashed #0a6cff; } .crop span { background: #0a6cff; color: #fff; }
  .safe { border: 2px dashed #0a9d58; } .safe span { background: #0a9d58; color: #fff; top: auto !important; bottom: 2px; }
  .views { display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-end; margin-top: 16px; }
  .views figure { margin: 0; } .views figcaption { font-size: 12px; color: #555; margin-top: 6px; }
  .view { position: relative; overflow: hidden; background: #fff; box-shadow: 0 0 0 1px #ddd; }
  .view img { position: absolute; max-width: none; }
  .notes { background: #fff8e6; border: 1px solid #f0d58a; padding: 12px 16px; border-radius: 8px; margin-bottom: 24px; }
</style>
${findings.length ? `<div class="notes">${findings.map((f) => `<div>${esc(f)}</div>`).join("")}</div>` : ""}
<p style="margin-top:0;color:#555"><b style="color:#e5003c">Red</b>: covered by the platform's UI. <b style="color:#0a6cff">Blue</b>: a crop some screens show. <b style="color:#0a9d58">Green</b>: safe everywhere. Covering positions are approximate.</p>
${sections}`;
await writeFile(out, page);
console.log(`Wrote ${out}`);

function imageSize(b) {
  if (b.length > 25 && b.readUInt32BE(0) === 0x89504e47)
    return { kind: "PNG", w: b.readUInt32BE(16), h: b.readUInt32BE(20), alpha: b[25] === 4 || b[25] === 6 || b.includes(Buffer.from("tRNS")) };
  if (b.length > 10 && b.toString("ascii", 0, 3) === "GIF") return { kind: "GIF", w: b.readUInt16LE(6), h: b.readUInt16LE(8) };
  if (b.length > 30 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const c = b.toString("ascii", 12, 16);
    if (c === "VP8X") return { kind: "WebP", w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3), alpha: !!(b[20] & 0x10) };
    if (c === "VP8L") { const bits = b.readUInt32LE(21); return { kind: "WebP", w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 }; }
    if (c === "VP8 ") return { kind: "WebP", w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { kind: "JPEG", w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}
