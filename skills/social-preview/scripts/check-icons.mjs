#!/usr/bin/env node
// Every icon a browser, phone or app launcher will look for on a site, and
// whether each one is there, loads, and is the size it claims.
//
//   node check-icons.mjs <url-or-html-file> [--origin <url>]
//
// Reads the page's <head> as served (no JavaScript), then fetches each icon it
// links, /favicon.ico, and the web app manifest's icons, and reads their real
// sizes from the files:
//
//   favicon       <link rel="icon">: an SVG (ideally with a dark-mode style) or
//                 a PNG, plus /favicon.ico for anything that ignores the link
//   apple-touch   180×180 PNG, opaque: iOS fills transparency with black
//   manifest      192 and 512 PNGs, and a 512 "maskable" one for Android,
//                 which crops icons to circles, squircles and rounded squares
//   theme-color   the colour browsers tint their UI with, ideally one per theme
//
// For a local build, give the HTML file and --origin, or let root-relative
// paths ("/icon.svg") resolve against the HTML file's folder.
//
// Exits 1 when something is broken, so it can run in CI.

import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const args = process.argv.slice(2);
const oi = args.indexOf("--origin");
const origin = oi >= 0 ? args.splice(oi, 2)[1].replace(/\/$/, "") : null;
const target = args[0];
if (!target) {
  console.error("Usage: node check-icons.mjs <url-or-html-file> [--origin <url>]");
  process.exit(1);
}

const isUrl = /^https?:\/\//.test(target);
const root = isUrl ? new URL(target).origin : origin;
const fileRoot = isUrl ? null : dirname(target);

// Resolve an href to something load() can read: a URL, or a path on disk.
function resolve(href, base = isUrl ? target : root ? root + "/" : null) {
  if (/^data:/.test(href)) return href;
  if (/^https?:\/\//.test(href)) return origin ? href.replace(/^https?:\/\/[^/]+/, origin) : href;
  if (base) return new URL(href, base).href;
  return join(fileRoot, href.replace(/^\//, "").split(/[?#]/)[0]);
}
async function load(where) {
  if (where.startsWith("data:")) {
    const [, meta, body] = where.match(/^data:([^,]*),(.*)$/s);
    const buf = meta.endsWith(";base64") ? Buffer.from(body, "base64") : Buffer.from(decodeURIComponent(body));
    return { ok: true, status: 200, type: meta.replace(/;base64$/, ""), buf };
  }
  if (/^https?:/.test(where)) {
    const res = await fetch(where, { headers: { "user-agent": "icon-check" } });
    return { ok: res.ok, status: res.status, type: res.headers.get("content-type") || "?", buf: Buffer.from(await res.arrayBuffer()) };
  }
  try {
    return { ok: true, status: 200, type: "file", buf: await readFile(where) };
  } catch {
    return { ok: false, status: 404, type: "file", buf: Buffer.alloc(0) };
  }
}

const page = await load(target);
const html = page.buf.toString("utf8");
const head = (html.match(/<head[\s>][\s\S]*?<\/head>/i) || [html])[0];
const attrs = (tag) =>
  Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)].map((m) => [m[1].toLowerCase(), (m[3] ?? m[4]).replace(/&amp;/g, "&")]));
const links = [...head.matchAll(/<link\b[^>]*>/gi)].map(([t]) => attrs(t));
const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map(([t]) => attrs(t));
const rel = (a) => (a.rel || "").toLowerCase().split(/\s+/);

const problems = [];
const notes = [];
const good = [];

console.log(`\nIcons for ${target}\n`);

async function inspect(label, href, want = {}) {
  const where = resolve(href);
  let r;
  try {
    r = await load(where);
  } catch (e) {
    problems.push(`${label} (${href}) couldn't be fetched: ${e.message}.`);
    console.log(`${label.padEnd(14)}${href}  FAILED`);
    return null;
  }
  const info = r.ok ? describe(r.buf) : null;
  console.log(`${label.padEnd(14)}${href.length > 60 ? href.slice(0, 57) + "…" : href}  ${r.status}${info ? `, ${info.text}` : ""}, ${(r.buf.length / 1024).toFixed(1)} KB`);
  if (!r.ok) { if (!want.optional) problems.push(`${label} (${href}) returns ${r.status}.`); return null; }
  else if (!info) problems.push(`${label} (${href}) isn't a PNG, ICO, SVG, WebP, GIF or JPEG (${r.type}).`);
  if (info && want.size && info.w && (info.w !== want.size || info.h !== want.size))
    notes.push(`${label} is ${info.w}×${info.h}; ${want.size}×${want.size} is what ${want.why}.`);
  if (info && want.declared) {
    const [dw, dh] = want.declared.split("x").map(Number);
    if (info.w && (dw !== info.w || dh !== info.h)) problems.push(`${label} declares sizes="${want.declared}", the file is ${info.w}×${info.h}.`);
  }
  return info && { ...info, bytes: r.buf.length };
}

// Favicon links
const iconLinks = links.filter((a) => rel(a).includes("icon") && !rel(a).includes("apple-touch-icon") && a.href);
let hasSvg = false;
for (const a of iconLinks) {
  const info = await inspect(rel(a).includes("mask-icon") ? "mask-icon" : "icon", a.href, a.sizes && a.sizes !== "any" ? { declared: a.sizes.split(/\s+/)[0] } : {});
  if (info?.kind === "SVG") {
    hasSvg = true;
    if (info.dark) good.push("SVG favicon adapts to dark mode (prefers-color-scheme).");
    else notes.push("SVG favicon has no prefers-color-scheme style: check it reads on a dark tab bar, or add one.");
    if (!info.viewBox) problems.push("SVG favicon has no viewBox: browsers can't scale it to tab size.");
  }
  if (info?.kind === "PNG" && info.w > 64 && !hasSvg) notes.push(`PNG favicon is ${info.w}px: browsers scale it down to 16–32px, which blurs fine detail. An SVG, or a 32px PNG drawn for that size, reads better.`);
}
if (!iconLinks.length) notes.push('No <link rel="icon">: browsers fall back to /favicon.ico. Link an SVG favicon so it\'s sharp at every size.');

// /favicon.ico, requested by browsers, feed readers and crawlers regardless of links
if (root || fileRoot) {
  const ico = await inspect("/favicon.ico", "/favicon.ico", { optional: true });
  if (ico?.kind === "ICO") {
    if (!ico.sizes.some((s) => s === 32) && !ico.sizes.some((s) => s === 16)) notes.push(`favicon.ico holds ${ico.sizes.join(", ")}px only; include 32 (and 16) for tab-size use.`);
  } else if (!ico) {
    if (!iconLinks.length) problems.push("No favicon at all: no icon link and /favicon.ico is missing.");
    else notes.push("/favicon.ico is missing: older browsers, RSS readers and some crawlers ask for it whatever the page links. Serve one (a 32px ICO is enough).");
  }
}

// Apple touch icon
const apple = links.find((a) => rel(a).includes("apple-touch-icon") && a.href);
if (apple) {
  const info = await inspect("apple-touch", apple.href, { size: 180, why: "iPhones and iPads use" });
  if (info?.kind === "PNG" && info.alpha) notes.push("apple-touch-icon has an alpha channel: if any of it is transparent, iOS shows black there. Flatten it onto the background colour.");
  if (info && info.kind !== "PNG") problems.push(`apple-touch-icon is ${info.kind}: iOS needs a PNG.`);
} else {
  const fallback = root || fileRoot ? await load(resolve("/apple-touch-icon.png")).catch(() => null) : null;
  if (fallback?.ok) console.log("apple-touch   /apple-touch-icon.png (not linked, found by convention)");
  else notes.push("No apple-touch-icon: \"Add to Home Screen\" on iOS uses a screenshot of the page. Add a 180×180 opaque PNG.");
}

// Manifest
const man = links.find((a) => rel(a).includes("manifest") && a.href);
if (man) {
  const where = resolve(man.href);
  const r = await load(where).catch((e) => ({ ok: false, status: e.message, buf: Buffer.alloc(0) }));
  console.log(`${"manifest".padEnd(14)}${man.href}  ${r.status}`);
  let m = null;
  if (!r.ok) problems.push(`Manifest (${man.href}) returns ${r.status}.`);
  else {
    try { m = JSON.parse(r.buf.toString("utf8")); } catch { problems.push("Manifest isn't valid JSON."); }
  }
  if (m) {
    const base = /^https?:/.test(where) ? where : null;
    const icons = m.icons || [];
    if (!m.name && !m.short_name) notes.push("Manifest has no name or short_name.");
    if (!m.theme_color) notes.push("Manifest has no theme_color.");
    if (!m.background_color) notes.push("Manifest has no background_color (shown behind the icon while an installed app starts).");
    const found = { 192: false, 512: false, maskable: false };
    for (const icon of icons) {
      const purpose = (icon.purpose || "any").split(/\s+/);
      const href = base ? new URL(icon.src, base).href : icon.src;
      const info = await inspect(`  ${purpose.includes("maskable") ? "maskable" : "icon"}`, href, icon.sizes && icon.sizes !== "any" ? { declared: icon.sizes.split(/\s+/)[0] } : {});
      if (!info) continue;
      if (info.w === 192) found[192] = true;
      if (info.w >= 512) found[512] = true;
      if (purpose.includes("maskable")) found.maskable = true;
      if (purpose.includes("any") && purpose.includes("maskable")) notes.push(`${icon.src} is both "any" and "maskable": one image can't be both. A maskable icon has padding that looks wrong uncropped; make two files.`);
    }
    if (!found[192]) notes.push("Manifest has no 192×192 icon (Android home screen).");
    if (!found[512]) notes.push("Manifest has no 512×512 icon (Android splash screen and install prompts).");
    if (!found.maskable) notes.push('Manifest has no "maskable" icon: Android shrinks the icon onto a white circle. Add one with the mark inside the central 80% circle.');
  }
} else {
  notes.push("No web app manifest. Fine for a plain website; needed if it should install as an app or look right when saved to an Android home screen.");
}

// theme-color
const themes = metas.filter((a) => (a.name || "").toLowerCase() === "theme-color");
if (themes.length) console.log(`${"theme-color".padEnd(14)}${themes.map((t) => t.content + (t.media ? ` (${t.media})` : "")).join(", ")}`);
else notes.push("No theme-color meta: Safari and mobile Chrome pick a toolbar colour themselves. Set one per theme with media=\"(prefers-color-scheme: …)\".");
if (themes.length === 1 && /prefers-color-scheme/.test(html)) notes.push("One theme-color but the site has a dark theme: add a second with media=\"(prefers-color-scheme: dark)\".");

console.log("");
for (const p of problems) console.log(`BROKEN  ${p}`);
for (const n of notes) console.log(`NOTE    ${n}`);
for (const g of good) console.log(`GOOD    ${g}`);
if (!problems.length && !notes.length) console.log("Nothing to fix.");
process.exit(problems.length ? 1 : 0);

function describe(b) {
  const s = b.subarray(0, 512).toString("utf8").trimStart();
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<svg\b/i.test(s) || /^<svg\b/i.test(s)) {
    const t = b.toString("utf8");
    const vb = (t.match(/viewBox\s*=\s*["']([^"']+)["']/i) || [])[1];
    return { kind: "SVG", viewBox: vb, dark: /prefers-color-scheme\s*:\s*dark/.test(t), text: `SVG${vb ? `, viewBox ${vb}` : ", no viewBox"}` };
  }
  if (b.length > 6 && b.readUInt16LE(0) === 0 && b.readUInt16LE(2) === 1) {
    const n = b.readUInt16LE(4);
    const sizes = [];
    for (let i = 0; i < n && 6 + i * 16 + 16 <= b.length; i++) sizes.push(b[6 + i * 16] || 256);
    return { kind: "ICO", sizes, w: null, text: `ICO, ${sizes.map((x) => `${x}px`).join(", ")}` };
  }
  if (b.length > 25 && b.readUInt32BE(0) === 0x89504e47) {
    const w = b.readUInt32BE(16), h = b.readUInt32BE(20), colour = b[25];
    const alpha = colour === 4 || colour === 6 || b.includes(Buffer.from("tRNS"));
    return { kind: "PNG", w, h, alpha, text: `PNG ${w}×${h}${alpha ? " with alpha" : ""}` };
  }
  if (b.length > 10 && b.toString("ascii", 0, 3) === "GIF") return { kind: "GIF", w: b.readUInt16LE(6), h: b.readUInt16LE(8), text: `GIF ${b.readUInt16LE(6)}×${b.readUInt16LE(8)}` };
  if (b.length > 30 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return { kind: "WebP", w: null, text: "WebP" };
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) return { kind: "JPEG", w: null, text: "JPEG" };
  return null;
}
