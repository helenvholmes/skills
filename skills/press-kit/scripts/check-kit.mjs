#!/usr/bin/env node
// What's in a press kit folder, what's missing, and which files will cause
// trouble when a journalist, partner or printer opens them.
//
//   node check-kit.mjs <press-kit-folder> [--brand <name>] [--palette "#hex,#hex,…"]
//
// Logo files are recognised by the naming convention in SKILL.md:
//
//   <brand>-<lockup>-<colourway>[-<width>].<ext>
//   acme-horizontal-fullcolour.svg   acme-symbol-white-2000.png
//
// lockups:    primary horizontal stacked wordmark symbol
// colourways: fullcolour black white  (plus "reversed", treated as white)
//
// It prints the lockup × colourway grid with the formats found in each cell,
// then checks each file:
//
//   SVG   has a viewBox, no fixed width/height in physical units, no live
//         <text> (it renders in the viewer's fonts), no embedded raster, no
//         editor leftovers, and colours that match --palette if given
//   PNG   has transparency (logos) or none (photos), is big enough to use
//   JPEG  photos and headshots: long side 2000px or more
//   PDF   present for print
//
// and looks for the documents a kit needs (a README or index, the fact sheet,
// the brand sheet, credits). Exits 1 if no logo is usable at all.

import { readdir, readFile } from "node:fs/promises";
import { join, extname, basename, relative } from "node:path";

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : null; };
let brand = opt("--brand");
const palette = (opt("--palette") || "").split(",").map((c) => norm(c)).filter(Boolean);
const dir = args[0];
if (!dir) {
  console.error('Usage: node check-kit.mjs <press-kit-folder> [--brand <name>] [--palette "#hex,#hex"]');
  process.exit(1);
}

async function walk(d) {
  const out = [];
  for (const e of await readdir(d, { withFileTypes: true })) {
    if (e.name.startsWith(".")) continue;
    const p = join(d, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}
const files = await walk(dir);
const rel = (f) => relative(dir, f);

const LOCKUPS = ["primary", "horizontal", "stacked", "wordmark", "symbol"];
const COLOURS = ["fullcolour", "black", "white"];
const alias = { fullcolor: "fullcolour", color: "fullcolour", colour: "fullcolour", reversed: "white", knockout: "white", mono: "black", logomark: "symbol", mark: "symbol", icon: "symbol", logotype: "wordmark", vertical: "stacked" };
const logos = [];
for (const f of files) {
  const parts = basename(f, extname(f)).toLowerCase().split("-").map((p) => alias[p] || p);
  const lockup = parts.find((p) => LOCKUPS.includes(p));
  const colour = parts.find((p) => COLOURS.includes(p));
  if (!lockup) continue;
  if (!brand) brand = parts[0];
  logos.push({ f, lockup, colour: colour || "?", ext: extname(f).slice(1).toLowerCase() });
}

const problems = [], notes = [], good = [];
console.log(`\nPress kit: ${dir}${brand ? `  (brand "${brand}")` : ""}\n`);

// The grid
if (!logos.length) problems.push("No logo files found by name. Name them <brand>-<lockup>-<colourway>.<ext>, e.g. acme-horizontal-fullcolour.svg.");
else {
  const usedLockups = LOCKUPS.filter((l) => logos.some((x) => x.lockup === l));
  console.log("".padEnd(12) + COLOURS.map((c) => c.padEnd(18)).join(""));
  for (const l of usedLockups) {
    const cells = COLOURS.map((c) => {
      const exts = [...new Set(logos.filter((x) => x.lockup === l && x.colour === c).map((x) => x.ext))];
      return (exts.length ? exts.join(" ") : "—").padEnd(18);
    });
    console.log(l.padEnd(12) + cells.join(""));
  }
  console.log("");
  for (const l of usedLockups) for (const c of COLOURS) {
    const exts = logos.filter((x) => x.lockup === l && x.colour === c).map((x) => x.ext);
    if (!exts.length) notes.push(`No ${l} logo in ${c}.${c === "white" ? " Needed for dark backgrounds and photos." : c === "black" ? " Needed for one-colour print and fax-grade reproduction (newspapers, forms)." : ""}`);
    else {
      if (!exts.includes("svg")) notes.push(`${l} ${c} has no SVG: editors and designers need a vector they can scale.`);
      if (!exts.includes("png")) notes.push(`${l} ${c} has no PNG: most people opening a press kit can't use an SVG (slides, Word, CMS uploads).`);
    }
  }
  if (!usedLockups.includes("symbol")) notes.push("No symbol (the mark without the name): needed for avatars, favicons and anywhere square or small.");
  if (logos.some((x) => x.colour === "?")) notes.push(`Some logo files don't name a colourway: ${logos.filter((x) => x.colour === "?").map((x) => rel(x.f)).join(", ")}.`);
  if (!logos.some((x) => x.ext === "pdf" || x.ext === "eps")) notes.push("No PDF (or EPS) logo: printers ask for one. Export it from the source design file so it stays vector.");
}

// Each file
for (const f of files) {
  const ext = extname(f).toLowerCase();
  const isLogo = logos.some((x) => x.f === f);
  const b = await readFile(f);
  const kb = b.length / 1024;
  if (ext === ".svg") {
    const t = b.toString("utf8");
    const name = rel(f);
    if (!/viewBox\s*=/.test(t)) problems.push(`${name}: no viewBox, so it can't be scaled reliably.`);
    if (/<svg\b[^>]*\b(width|height)\s*=\s*["'][\d.]+(mm|cm|in|pt)["']/i.test(t)) notes.push(`${name}: width/height in physical units; browsers and slide apps size it oddly. Remove them or use px.`);
    if (/<text\b/i.test(t)) problems.push(`${name}: contains live <text>, which renders in whatever fonts the viewer has. Convert text to outlines.`);
    if (/<image\b/i.test(t)) problems.push(`${name}: embeds a raster image, so it isn't really a vector logo.`);
    if (/sodipodi:|inkscape:|sketch:|data-name=|Adobe Illustrator|<metadata/i.test(t)) notes.push(`${name}: carries editor metadata. Run it through SVGO (or export "for web") to shrink it and drop internal layer names.`);
    if (/<style\b|class=/.test(t) && /\.cls-\d/.test(t)) notes.push(`${name}: uses generic .cls-N classes; pasted into a page next to another SVG, the styles collide. Inline the fills.`);
    const colours = [...new Set([...t.matchAll(/(?:fill|stroke|stop-color)\s*[:=]\s*["']?\s*(#[0-9a-f]{3,8}|rgb\([^)]*\))/gi)].map((m) => norm(m[1])).filter(Boolean))];
    if (colours.length) console.log(`${"colours".padEnd(9)}${name}: ${colours.join(" ")}`);
    if (palette.length) {
      const off = colours.filter((c) => !palette.includes(c) && c !== "#ffffff" && c !== "#000000");
      if (off.length) notes.push(`${name}: colours outside the palette: ${off.join(", ")}. A near-miss (one digit off) is usually an export or eyedropper error.`);
    }
    const lu = logos.find((x) => x.f === f);
    if (lu?.colour === "white" && colours.length && colours.some((c) => c !== "#ffffff")) notes.push(`${name}: named white but uses ${colours.filter((c) => c !== "#ffffff").join(", ")}.`);
    if (lu?.colour === "black" && colours.length && colours.some((c) => c !== "#000000")) notes.push(`${name}: named black but uses ${colours.filter((c) => c !== "#000000").join(", ")}. If that's a brand near-black, fine; a one-colour print version should be one ink.`);
    if (kb > 100) notes.push(`${name}: ${kb.toFixed(0)} KB is large for a logo; it may contain hidden layers or embedded data.`);
  } else if (ext === ".png") {
    if (b.readUInt32BE(0) !== 0x89504e47) { problems.push(`${rel(f)}: named .png but isn't a PNG.`); continue; }
    const w = b.readUInt32BE(16), h = b.readUInt32BE(20), ct = b[25];
    const alpha = ct === 4 || ct === 6 || b.includes(Buffer.from("tRNS"));
    if (isLogo) {
      if (!alpha) notes.push(`${rel(f)}: logo PNG with no transparency: it brings a box of background colour with it.`);
      if (Math.max(w, h) < 1000) notes.push(`${rel(f)}: ${w}×${h}. Include a large PNG (2000px wide or more) for print and big screens.`);
    } else if (Math.max(w, h) < 2000 && /shot|screen|photo|head|team|hero/i.test(f)) notes.push(`${rel(f)}: ${w}×${h}. Press images want 2000px or more on the long side.`);
    if (/white/.test(f) && alpha) good.push(`${rel(f)}: white logo with transparency. Show it on a dark swatch on the press page, or it looks like a blank file.`);
  } else if (ext === ".jpg" || ext === ".jpeg") {
    const size = jpegSize(b);
    if (isLogo) notes.push(`${rel(f)}: logo as JPEG: no transparency and blurred edges. Use PNG and SVG.`);
    else if (size && Math.max(size.w, size.h) < 2000) notes.push(`${rel(f)}: ${size.w}×${size.h}. Press images want 2000px or more on the long side.`);
    if (kb > 15 * 1024) notes.push(`${rel(f)}: ${(kb / 1024).toFixed(1)} MB; many email clients and CMSs refuse files over 10–15 MB. Export at quality 85–90.`);
  } else if ([".ttf", ".otf", ".woff", ".woff2"].includes(ext)) {
    problems.push(`${rel(f)}: a font file in the kit. Most font licences don't allow redistribution; name the typeface and link to where it's licensed instead.`);
  }
}

// Documents
const has = (re) => files.some((f) => re.test(basename(f).toLowerCase()));
if (!has(/^(readme|index)\.(md|txt|html|pdf)$/)) notes.push("No README or index: say what each folder holds, who to contact, and when the kit was updated.");
if (!has(/fact|about|boilerplate/)) notes.push("No fact sheet or boilerplate.");
if (!has(/brand|guideline|usage/)) notes.push("No brand sheet or usage guidelines (clear space, minimum size, colours, what not to do).");
if (files.some((f) => /photo|head|team|hero/i.test(f)) && !has(/credit/)) notes.push("Photos but no credits file: journalists need a photographer credit for each image.");

console.log("");
for (const p of problems) console.log(`BROKEN  ${p}`);
for (const n of notes) console.log(`NOTE    ${n}`);
for (const g of good) console.log(`GOOD    ${g}`);
if (!problems.length && !notes.length) console.log("Nothing to fix.");
process.exit(logos.length ? 0 : 1);

function norm(c) {
  if (!c) return null;
  c = c.trim().toLowerCase();
  const m = c.match(/^rgb\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/);
  if (m) return "#" + m.slice(1, 4).map((n) => (+n).toString(16).padStart(2, "0")).join("");
  if (/^#[0-9a-f]{3}$/.test(c)) return "#" + [...c.slice(1)].map((x) => x + x).join("");
  if (/^#[0-9a-f]{6}([0-9a-f]{2})?$/.test(c)) return c.slice(0, 7);
  return null;
}
function jpegSize(b) {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}
