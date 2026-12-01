#!/usr/bin/env node
// Render an HTML template or an SVG to a PNG, JPEG or PDF at an exact size,
// and refuse to call it done if a font didn't load.
//
//   node render.mjs <in.html|in.svg> <out.png|out.jpg|out.pdf> --size 1200x630 [options]
//   node render.mjs logo.svg logo-2000.png --width 2000 --transparent
//   node render.mjs brand-sheet.html brand-sheet.pdf --size 794x1123
//
// A .pdf keeps text and vectors as vectors (a print-ready brand sheet, fact
// sheet or logo file). --size is the page size in CSS pixels at 96 per inch:
// A4 is 794x1123, US Letter 816x1056.
//
//   --size WxH      the output's size in CSS pixels
//   --width W       for an SVG: this width, height from its viewBox
//   --scale N       device scale factor (default 1). Exports are made at the
//                   platform's real size, so leave this at 1 unless a spec asks
//                   for @2x
//   --transparent   keep the background transparent (PNG only): logos, icons
//   --quality N     JPEG quality, default 85
//   --selector S    capture just this element instead of the whole viewport
//
// An HTML template should load the site's own font files by relative path
// (they resolve next to the template) and set its own background. Every
// @font-face is reported with its status, and the render fails if one errored
// or if text is set in a family that never loaded, the usual way a share image
// ships in a fallback font.
//
// An SVG is drawn as an image, so it can't load web fonts or external files:
// logos for a press kit should have their text converted to outlines anyway.

import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { resolve, extname } from "node:path";
import { pathToFileURL } from "node:url";

// require() also finds a globally installed Playwright (via NODE_PATH), which
// an ES import doesn't.
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)("playwright"));
} catch {
  console.error("Needs Playwright: npm i -D playwright && npx playwright install chromium");
  process.exit(1);
}

const args = process.argv.slice(2);
const opt = (name, fallback = null) => {
  const i = args.indexOf(name);
  if (i < 0) return fallback;
  const [, v] = args.splice(i, 2);
  return v;
};
const flag = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? (args.splice(i, 1), true) : false;
};
const size = opt("--size");
const widthOnly = opt("--width");
const scale = Number(opt("--scale", "1"));
const quality = Number(opt("--quality", "85"));
const selector = opt("--selector");
const transparent = flag("--transparent");
const [input, out] = args;
if (!input || !out || (!size && !widthOnly)) {
  console.error("Usage: node render.mjs <in.html|in.svg> <out.png|out.jpg> (--size WxH | --width W) [--scale N] [--transparent] [--quality N] [--selector S]");
  process.exit(1);
}
const jpeg = /\.jpe?g$/i.test(out);
const pdf = /\.pdf$/i.test(out);
if (jpeg && transparent) {
  console.error("JPEG has no transparency: write a .png for --transparent.");
  process.exit(1);
}

const isSvg = extname(input).toLowerCase() === ".svg";
let w, h;
let svgText = null;
if (isSvg) {
  svgText = await readFile(input, "utf8");
  const vb = (svgText.match(/viewBox\s*=\s*["']\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i) || []).slice(3, 5).map(Number);
  if (size) [w, h] = size.split("x").map(Number);
  else if (vb.length === 2) [w, h] = [Number(widthOnly), Math.round((Number(widthOnly) * vb[1]) / vb[0])];
  else {
    console.error("This SVG has no viewBox, so its height can't be worked out from --width. Give --size, or add a viewBox.");
    process.exit(1);
  }
  if (/<text\b/i.test(svgText)) console.log("NOTE    The SVG contains <text>: it renders in whatever font the viewer has. Convert text to outlines for logo files.");
  if (/<image\b/i.test(svgText)) console.log("NOTE    The SVG embeds a raster <image>: it won't stay sharp when scaled. Logo files should be all vector.");
} else {
  if (!size) {
    console.error("HTML templates need --size WxH.");
    process.exit(1);
  }
  [w, h] = size.split("x").map(Number);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
if (isSvg) {
  const src = `data:image/svg+xml;base64,${Buffer.from(svgText).toString("base64")}`;
  await page.setContent(`<!doctype html><style>html,body{margin:0;background:${transparent ? "transparent" : "#fff"}}img{display:block;width:${w}px;height:${h}px}</style><img src="${src}">`);
  await page.waitForFunction(() => document.images[0].complete);
} else {
  await page.goto(pathToFileURL(resolve(input)).href, { waitUntil: "networkidle" });
  if (transparent) await page.addStyleTag({ content: "html,body{background:transparent!important}" });
}

const fonts = await page.evaluate(async () => {
  await document.fonts.ready;
  const faces = [...document.fonts].map((f) => ({ family: f.family.replace(/^["']|["']$/g, ""), weight: f.weight, style: f.style, status: f.status }));
  // Families actually used by elements that contain text.
  const used = new Set();
  const generic = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-\w+|emoji|math|fangsong)$/i;
  for (const el of document.querySelectorAll("body *")) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const first = getComputedStyle(el).fontFamily.split(",")[0].trim().replace(/^["']|["']$/g, "");
    if (first && !generic.test(first)) used.add(first);
  }
  return { faces, used: [...used] };
});

let failed = false;
for (const f of fonts.faces) console.log(`font    ${f.family} ${f.weight} ${f.style}: ${f.status}`);
for (const f of fonts.faces.filter((f) => f.status === "error")) {
  console.log(`BROKEN  ${f.family} ${f.weight} ${f.style} failed to load: check the src path in @font-face.`);
  failed = true;
}
for (const fam of fonts.used) {
  const loaded = fonts.faces.some((f) => f.family === fam && f.status === "loaded");
  // A family with no @font-face rendered only if the machine has it installed:
  // text set in it measures differently from both generic fallbacks.
  const installed = !fonts.faces.some((f) => f.family === fam) && (await page.evaluate((f) => {
    const c = document.createElement("canvas").getContext("2d");
    const width = (font) => ((c.font = font), c.measureText("mmmmmmmmmmlli1WQ@").width);
    return ["monospace", "serif"].every((g) => width(`72px "${f}", ${g}`) !== width(`72px ${g}`));
  }, fam));
  if (!loaded && !installed) {
    console.log(`BROKEN  Text is set in "${fam}", which never loaded: the render used a fallback font.`);
    failed = true;
  } else if (installed) console.log(`NOTE    "${fam}" isn't loaded with @font-face: it rendered only because it's installed here. Load the file so the render is the same on any machine.`);
}

if (failed) {
  await browser.close();
  console.log("\nNot written: fix the fonts first.");
  process.exit(1);
}

if (pdf) {
  await page.pdf({ path: out, width: `${w}px`, height: `${h}px`, printBackground: !transparent, pageRanges: "" });
  await browser.close();
  const bytes = (await readFile(out)).length;
  console.log(`\nWrote ${out}: ${w}×${h} px page, ${(bytes / 1024).toFixed(0)} KB`);
  process.exit(0);
}
const shotOpts = { path: out, type: jpeg ? "jpeg" : "png", omitBackground: transparent, ...(jpeg ? { quality } : {}) };
if (selector) await page.locator(selector).screenshot(shotOpts);
else await page.screenshot({ ...shotOpts, clip: { x: 0, y: 0, width: w, height: h } });
await browser.close();
const bytes = (await readFile(out)).length;
console.log(`\nWrote ${out}: ${w * scale}×${h * scale}, ${(bytes / 1024).toFixed(0)} KB`);
