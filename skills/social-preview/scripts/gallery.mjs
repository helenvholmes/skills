#!/usr/bin/env node
// One page showing every share image a site uses, and each one in the places
// it actually appears: iMessage, WhatsApp, Slack, Discord, X, LinkedIn,
// Facebook, Bluesky and the small square thumbnails, in light and dark apps.
//
//   node gallery.mjs <url>... --out <dir> [--crawl] [--max 60] [--origin <url>]
//
// Reads each page the way a link-preview crawler does (served HTML, no
// JavaScript), downloads every distinct og:image, and writes <dir>/index.html
// with the images beside it in <dir>/img/. The folder opens straight from disk,
// and publishes as it is (index.html plus img/) wherever a page with its own
// files can be hosted.
//
// --crawl adds the pages in the site's sitemap.xml and every same-origin link
// found on the pages it reads, up to --max pages. --origin swaps the scheme and
// host of the image URLs for another, to check a local build whose tags point
// at production.
//
// The cards are drawn after each platform's layout (what's shown, in what order,
// how it's cropped and cut off), not copies of their interfaces, and platforms
// change them often: they show the shapes that matter, not pixel-exact apps.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { readTags, previewOf, imageSize } from "./read-tags.mjs";

const args = process.argv.slice(2);
const opt = (name, fallback = "") => {
  const i = args.indexOf(name);
  return i >= 0 ? args.splice(i, 2)[1] : fallback;
};
const flag = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? (args.splice(i, 1), true) : false;
};
const out = opt("--out");
const max = +opt("--max", "60");
const origin = opt("--origin") || null;
const crawl = flag("--crawl");
const seeds = args;
if (!seeds.length || !out) {
  console.error("Usage: node gallery.mjs <url>... --out <dir> [--crawl] [--max 60] [--origin <url>]");
  process.exit(1);
}

const ua = { "user-agent": "link-preview-check" };
const site = new URL(seeds[0]).origin;
const clean = (u) => { const x = new URL(u); x.hash = ""; x.search = ""; return x.href; };
const queue = seeds.map(clean);
const seen = new Set(queue);
const enqueue = (u) => {
  try {
    const x = new URL(u, site);
    if (x.origin !== site) return;
    if (/\.(?!html?$)[a-z0-9]{2,5}$/i.test(x.pathname)) return; // assets, not pages
    const c = clean(x.href);
    if (!seen.has(c) && seen.size < max) { seen.add(c); queue.push(c); }
  } catch {}
};

if (crawl) {
  try {
    const xml = await (await fetch(`${site}/sitemap.xml`, { headers: ua })).text();
    for (const [, loc] of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) enqueue(loc);
  } catch {}
}

const pages = [];
const finals = new Set();
while (queue.length) {
  const url = queue.shift();
  let res, html;
  try {
    res = await fetch(url, { headers: ua, redirect: "follow" });
    html = await res.text();
  } catch (e) {
    pages.push({ url, error: e.message });
    continue;
  }
  if (crawl) for (const [, href] of html.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"'#][^"']*)["']/gi)) enqueue(href);
  const final = clean(res.url);
  if (final !== url && finals.has(final)) continue;
  finals.add(final);
  if (!res.ok) { pages.push({ url, error: `returns ${res.status}` }); continue; }
  if (!/html/i.test(res.headers.get("content-type") || "")) continue;
  const p = previewOf(readTags(html));
  pages.push({
    url,
    redirectedTo: final !== url ? final : null,
    title: p.title, desc: p.desc, siteName: p.siteName, card: p.card,
    themeColor: p.themeColor, alt: p.alt,
    domain: new URL(p.url && /^https?:/.test(p.url) ? p.url : final).host.replace(/^www\./, ""),
    imageUrl: p.image,
  });
  process.stdout.write(`. ${url}\n`);
}

// Download each distinct image once.
await mkdir(join(out, "img"), { recursive: true });
const images = [];
const byUrl = new Map();
for (const [i, page] of pages.entries()) {
  if (page.error || !page.imageUrl) continue;
  let abs;
  try { abs = new URL(page.imageUrl, page.url).href; } catch { continue; }
  if (!byUrl.has(abs)) {
    const img = { url: abs, pages: [], relative: !/^https?:\/\//.test(page.imageUrl) };
    const fetchUrl = origin ? abs.replace(/^https?:\/\/[^/]+/, origin.replace(/\/$/, "")) : abs;
    try {
      const res = await fetch(fetchUrl, { headers: ua });
      const buf = Buffer.from(await res.arrayBuffer());
      const size = res.ok ? imageSize(buf) : null;
      img.status = res.status;
      img.kb = Math.round(buf.length / 1024);
      if (size) {
        img.w = size.w; img.h = size.h; img.kind = size.kind;
        img.file = `img/${images.length + 1}.${{ PNG: "png", JPEG: "jpg", WebP: "webp", GIF: "gif" }[size.kind]}`;
        await writeFile(join(out, img.file), buf);
      } else {
        img.error = res.ok ? `not a PNG, JPEG, WebP or GIF (${res.headers.get("content-type")})` : `returns ${res.status}`;
      }
    } catch (e) {
      img.error = `couldn't be fetched: ${e.message}`;
    }
    img.name = new URL(abs).pathname.split("/").pop() || abs;
    byUrl.set(abs, img);
    images.push(img);
  }
  const img = byUrl.get(abs);
  img.pages.push(i);
  page.image = images.indexOf(img);
}

const data = { site, date: new Date().toLocaleDateString("en-CA"), pages, images };
const json = JSON.stringify(data).replace(/</g, "\\u003c");
const host = new URL(site).host;
await writeFile(join(out, "index.html"), template(host, json));
console.log(`\n${pages.length} pages, ${images.length} share image${images.length === 1 ? "" : "s"}. Wrote ${join(out, "index.html")}`);

function template(host, json) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Share images for ${host}</title>
<meta name="claude:search" content="A gallery of every share image (Open Graph image) a website uses, each shown the way it appears when the link is pasted into messaging apps and social feeds. Cards are drawn in the layout of iMessage, WhatsApp, Slack, Discord, X, LinkedIn, Facebook and Bluesky, with square thumbnails, in light or dark app appearance. Also called a link preview or unfurl gallery.">
<style>
:root{color-scheme:light dark;--bg:light-dark(#f6f5f1,#121212);--ink:light-dark(#1b1b19,#ededea);--mute:light-dark(#686862,#a3a39c);--line:light-dark(#dcdad3,#2e2e2b);--panel:light-dark(#ffffff,#1c1c1b);--accent:light-dark(#c2185b,#ff6fa5)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;overflow-x:clip}
header,main{max-width:1240px;margin:0 auto;padding:0 20px}
header{padding-top:40px}
h1{font-size:clamp(32px,5vw,48px);line-height:1.05;margin:0 0 12px;letter-spacing:-.01em}
.lede{color:var(--mute);margin:0 0 24px;max-width:68ch}
.lede b{color:var(--ink);font-weight:600}
.bar{max-width:1240px;margin:0 auto;padding:10px 20px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line)}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:999px;padding:3px;background:var(--panel)}
.seg button{font:inherit;font-size:14px;border:0;background:none;color:var(--ink);padding:0 16px;min-height:38px;border-radius:999px;cursor:pointer}
.seg button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
.seg button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.sheet{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px;padding:28px 0;border-bottom:1px solid var(--line)}
.sheet a{color:inherit;text-decoration:none;display:grid;align-content:start;gap:6px;font-size:13px}
.sheet a:hover .lbl,.sheet a:focus-visible .lbl{text-decoration:underline}
.sheet a:focus-visible{outline:2px solid var(--accent);outline-offset:4px;border-radius:6px}
.sheet img,.sheet .noimg{display:block;width:100%;aspect-ratio:1.91;object-fit:cover;border-radius:8px;border:1px solid var(--line);background:var(--panel)}
.sheet .lbl{font-weight:600;font-size:14px;word-break:break-word}
.sheet .dim{color:var(--mute)}
details>summary{cursor:pointer;font-weight:600;margin:0 0 20px;min-height:44px;display:flex;align-items:center}
details>summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
section{padding:36px 0 24px;border-bottom:1px solid var(--line)}
h2{font-size:26px;line-height:1.15;margin:0 0 6px}
.meta{color:var(--mute);font-size:14px;margin:0 0 20px}
.meta b{color:var(--ink);font-weight:600}
.warn{color:var(--accent);font-weight:600}
.hero{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:28px;align-items:start;margin-bottom:28px}
@media(max-width:820px){.hero{grid-template-columns:minmax(0,1fr)}}
.full{position:relative;border-radius:10px;overflow:hidden;border:1px solid var(--line);background:var(--panel)}
.full img{display:block;width:100%;height:auto}
.full i{position:absolute;pointer-events:none;border:2px dashed}
.full .sq{top:0;bottom:0;left:50%;aspect-ratio:1;transform:translateX(-50%);border-color:#e5007e}
.full .two{left:0;right:0;top:50%;aspect-ratio:2;transform:translateY(-50%);border-color:#00a0a0}
.full .mg{inset:9.5% 5%;border-color:#f08000}
.guides .full i,.guides .legend{display:none}.guides.on .full i{display:block}.guides.on .legend{display:flex}
.legend{font-size:13px;color:var(--mute);display:flex;gap:14px;flex-wrap:wrap;margin-top:8px}
.pagelist{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.pagelist li{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:14px}
.pagelist a{color:var(--ink);font-weight:600;word-break:break-word}
.pagelist p{margin:2px 0 0;color:var(--mute)}
.ctx{columns:340px;column-gap:24px}
.ctx figure{break-inside:avoid;margin:0 0 28px;display:inline-block;width:100%}
.ctx figcaption{font-size:13px;color:var(--mute);margin-bottom:8px}
.ctx figcaption b{color:var(--ink);font-size:14px;margin-right:6px}
.stage{border-radius:14px;padding:16px;overflow:hidden}
footer{max-width:1240px;margin:0 auto;padding:24px 20px 48px;color:var(--mute);font-size:14px}

/* App surfaces. Each mock reads its colours from .lt or .dk on .stage. */
.lt{--s:#fff;--t:#0f1419;--m:#536471;--b:#e1e4e8;--l:#1264a3;--g:#f0f2f5;--bub:#e9e9eb;--wa:#d9fdd3;--wa2:#d1f4cc;--wabg:#efeae2;--wal:#027eb5;--dc:#f2f3f5;--dcl:#006ce7}
.dk{--s:#000;--t:#e7e9ea;--m:#8b98a5;--b:#2f3336;--l:#1d9bf0;--g:#3a3b3c;--bub:#262628;--wa:#005c4b;--wa2:#025144;--wabg:#0b141a;--wal:#53bdeb;--dc:#2b2d31;--dcl:#00a8fc}
.stage{background:var(--s);color:var(--t);font:14px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.stage.wa{background:var(--wabg)}
.stage img{display:block;width:100%;aspect-ratio:1.91;object-fit:cover;background:var(--g)}
.clamp1,.clamp2,.clamp3{display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden}
.clamp1{-webkit-line-clamp:1}.clamp2{-webkit-line-clamp:2}.clamp3{-webkit-line-clamp:3}
.dim{color:var(--m)}
.noimg{aspect-ratio:1.91;display:grid;place-items:center;background:var(--g);color:var(--m);font-size:12px}

.im{max-width:262px;margin-left:auto;border-radius:18px;overflow:hidden;background:var(--bub)}
.im .tx{padding:8px 12px 9px}.im b{font-weight:600;font-size:13px}.im .dim{font-size:12px}

.wab{max-width:320px;margin-left:auto;background:var(--wa);border-radius:8px;padding:4px;font-size:14px}
.wab .in{background:var(--wa2);border-radius:6px;overflow:hidden}
.wab .in .tx{padding:6px 8px 8px}.wab .in b{font-weight:600}.wab .in .dim{font-size:12px}
.wab .lnk{color:var(--wal);padding:6px 6px 2px;word-break:break-all}
.wab.sm .in{display:flex;gap:0}.wab.sm .in img{width:82px;aspect-ratio:1;flex:none}

.sl{display:flex;gap:10px}.sl .av{width:36px;height:36px;border-radius:6px;background:var(--g);flex:none}
.sl .un{border-left:4px solid var(--b);padding-left:12px;margin-top:6px;max-width:380px}
.sl .sn{font-weight:700;font-size:13px}.sl a{color:var(--l);font-weight:700;text-decoration:none}
.sl img{max-width:360px;border-radius:8px;margin-top:8px}

.dc{background:var(--dc);border-left:4px solid var(--bar,#1e1f22);border-radius:4px;padding:10px 14px 14px;max-width:432px}
.dc .sn{font-size:12px}.dc a{color:var(--dcl);font-weight:600;font-size:16px;text-decoration:none;display:block;margin:4px 0}
.dc img{border-radius:4px;margin-top:12px}

.xl{border-radius:16px;overflow:hidden;border:1px solid var(--b);position:relative}
.xl .pill{position:absolute;left:12px;bottom:12px;background:rgba(0,0,0,.77);color:#fff;font-size:13px;padding:0 6px;border-radius:4px;line-height:20px}
.xs{display:flex;border:1px solid var(--b);border-radius:16px;overflow:hidden}
.xs img,.xs .noimg{width:130px;aspect-ratio:1;flex:none;border-right:1px solid var(--b)}
.xs .tx{padding:12px;display:grid;gap:2px;align-content:center;font-size:15px}
.from{font-size:13px;margin-top:4px}

.li{border:1px solid var(--b);border-radius:8px;overflow:hidden}
.li .tx{padding:8px 12px 10px;background:var(--g)}.li b{font-weight:600}.li .dim{font-size:12px}

.fb{overflow:hidden;border-radius:0}
.fb .tx{background:var(--g);padding:10px 12px}.fb .dm{font-size:12px;text-transform:uppercase;letter-spacing:.02em}
.fb b{font-size:16px;font-weight:600;display:block;margin:2px 0}

.bs{border:1px solid var(--b);border-radius:12px;overflow:hidden}
.bs .tx{padding:10px 12px;display:grid;gap:4px}.bs b{font-weight:600;font-size:15px}
.bs .dm{border-top:1px solid var(--b);padding-top:8px;font-size:12px}

.sqs{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.sqs img,.sqs .noimg{aspect-ratio:1;border-radius:8px;border:1px solid var(--b)}
.row{display:flex;gap:10px;align-items:center;border:1px solid var(--b);border-radius:12px;padding:8px;margin-top:12px}
.row img,.row .noimg{width:56px;aspect-ratio:1;border-radius:6px;flex:none}
@media(prefers-reduced-motion:no-preference){.seg button{transition:background .15s}}
</style>
</head>
<body>
<header>
  <h1 id="h1">Share images for ${host}</h1>
  <p class="lede" id="lede"></p>
</header>
<div class="bar">
    <div class="seg" role="group" aria-label="App appearance">
      <button id="lt" aria-pressed="true">Light apps</button><button id="dk" aria-pressed="false">Dark apps</button>
    </div>
    <div class="seg" role="group" aria-label="Crop guides">
      <button id="gd" aria-pressed="false">Show crop guides</button>
    </div>
</div>
<main id="main"></main>
<footer id="foot"></footer>
<script type="application/json" id="data">${json}</script>
<script>
{
const D = JSON.parse(document.getElementById("data").textContent);
const e = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const path = (u) => { try { const x = new URL(u); return x.pathname + x.search; } catch { return u; } };
const pic = (img, cls = "") => img && img.file ? \`<img class="\${cls}" src="\${e(img.file)}" alt="" loading="lazy">\` : \`<div class="noimg \${cls}">No image</div>\`;

// Each platform: what it shows of a page, in its order and its crop.
const P = [
  ["iMessage", "Wide image, the title and the domain. No description.", (p, img) => \`<div class="im">\${img ? pic(img) : ""}<div class="tx"><b class="clamp2">\${e(p.title)}</b><div class="dim">\${e(p.domain)}</div></div></div>\`],
  ["WhatsApp", img => img && img.kb > 600 ? "The image is over 600 KB, so WhatsApp shows the small square." : "Large preview: image, title, description, domain, then the link.", (p, img) => {
    const big = img && img.file && img.kb <= 600;
    return \`<div class="wa-host"><div class="wab \${big ? "" : "sm"}"><div class="in">\${img ? pic(img) : ""}<div class="tx"><b class="clamp2">\${e(p.title)}</b><div class="dim clamp2">\${e(p.desc)}</div><div class="dim">\${e(p.domain)}</div></div></div><div class="lnk">\${e(p.url)}</div></div></div>\`;
  }],
  ["Slack", "Site name, title as a link, description, then the image at most 360px wide.", (p, img) => \`<div class="sl"><div class="av"></div><div><b>You</b><div>\${e(p.url)}</div><div class="un"><div class="sn">\${e(p.siteName || p.domain)}</div><a class="clamp2" href="#">\${e(p.title)}</a><div class="clamp3">\${e(p.desc)}</div>\${img && img.file ? pic(img) : ""}</div></div></div>\`],
  ["Discord", "Embed with a theme-colour edge, site name, title, description and image.", (p, img) => \`<div class="dc" style="--bar:\${e(p.themeColor || "")}"><div class="sn">\${e(p.siteName || "")}</div><a href="#">\${e(p.title)}</a><div class="clamp3">\${e(p.desc)}</div>\${img && img.file ? pic(img) : ""}</div>\`],
  ["X", (img, p) => p.card === "summary_large_image" && img ? "Large card: the image alone with the domain over its corner. The title isn't shown." : "Summary card: the centre square of the image beside the title.", (p, img) => p.card === "summary_large_image" && img
    ? \`<div class="xl">\${pic(img)}<span class="pill">\${e(p.domain)}</span></div><div class="from dim">From \${e(p.domain)}</div>\`
    : \`<div class="xs">\${pic(img)}<div class="tx"><span class="dim">\${e(p.domain)}</span><span class="clamp1">\${e(p.title)}</span><span class="dim clamp2">\${e(p.desc)}</span></div></div>\`],
  ["LinkedIn", "Image, then the title and domain on a grey band.", (p, img) => \`<div class="li">\${img ? pic(img) : ""}<div class="tx"><b class="clamp2">\${e(p.title)}</b><div class="dim">\${e(p.domain)}</div></div></div>\`],
  ["Facebook", "Image, then the domain in capitals, title and one line of description.", (p, img) => \`<div class="fb">\${img ? pic(img) : ""}<div class="tx"><div class="dm dim">\${e(p.domain)}</div><b class="clamp2">\${e(p.title)}</b><div class="dim clamp1">\${e(p.desc)}</div></div></div>\`],
  ["Bluesky", "Image, title, two lines of description, domain.", (p, img) => \`<div class="bs">\${img ? pic(img) : ""}<div class="tx"><b class="clamp2">\${e(p.title)}</b><div class="dim clamp2">\${e(p.desc)}</div><div class="dm dim">\${e(p.domain)}</div></div></div>\`],
  ["Square thumbnails", "The centre square, at 120px and 64px: chat lists, small cards, search.", (p, img) => \`<div class="sqs">\${pic(img, "")}</div><div class="row">\${pic(img)}<div><b class="clamp1">\${e(p.title)}</b><div class="dim">\${e(p.domain)}</div></div></div>\`],
];

const ok = D.pages.filter((p) => !p.error);
const broken = D.pages.filter((p) => p.error);
const groups = D.images.map((img, i) => ({ img, i, pages: img.pages.map((n) => D.pages[n]) }));
const none = ok.filter((p) => p.image == null);
if (none.length) groups.push({ img: null, i: "none", pages: none });

const n = D.images.filter((i) => i.file).length;
document.getElementById("lede").innerHTML =
  \`<b>\${ok.length} page\${ok.length === 1 ? "" : "s"}</b> read as a link-preview crawler reads them, using <b>\${n} share image\${n === 1 ? "" : "s"}</b>\${none.length ? \`; <b class="warn">\${none.length} with none</b>\` : ""}. Each image is shown below in the shape each app gives it. Checked \${e(D.date)}.\`;
// An image used by several pages is named by its file; one made for a single
// page, by that page.
const label = (g) => !g.img ? "No share image" : g.pages.length > 1 ? g.img.name : path(g.pages[0].url);
const flags = (g) => {
  const img = g.img, f = [];
  if (!img) return ["Text-only cards"];
  if (!img.file) return ["Broken: " + img.error];
  const r = img.w / img.h;
  if (Math.abs(r - 1.91) > 0.15) f.push(r.toFixed(2) + ":1, cropped in wide cards");
  if (img.w < 600) f.push(img.w + "px wide");
  if (img.kb > 600) f.push("over 600 KB");
  if (img.relative) f.push("relative URL");
  if (!g.pages[0].alt) f.push("no alt text");
  return f;
};
const sheet = \`<nav class="sheet" aria-label="Every share image">\${groups.map((g) => \`<a href="#img-\${g.i}">\${pic(g.img)}<span class="lbl">\${e(label(g))}</span><span class="dim">\${g.pages.length} page\${g.pages.length === 1 ? "" : "s"}\${g.img && g.img.file ? \` · \${g.img.w}×\${g.img.h}, \${g.img.kb} KB\` : ""}</span>\${flags(g).map((x) => \`<span class="warn">\${e(x)}</span>\`).join("")}</a>\`).join("")}</nav>\`;

const section = (g) => {
  const p = g.pages[0];
  const img = g.img;
  const stats = img
    ? img.file
      ? \`<b>\${img.w}×\${img.h}</b> \${e(img.kind)}, \${img.kb} KB\${Math.abs(img.w / img.h - 1.91) > 0.15 ? \` · <span class="warn">\${(img.w / img.h).toFixed(2)}:1, so wide cards crop it</span>\` : ""}\${img.kb > 600 ? ' · <span class="warn">over 600 KB</span>' : ""}\${img.relative ? ' · <span class="warn">relative URL</span>' : ""}\`
      : \`<span class="warn">Broken: \${e(img.error)}</span>\`
    : '<span class="warn">These pages have no og:image. Most apps show a text-only card, or pick a picture from the page themselves.</span>';
  const alt = img ? (p.alt ? \`Alt text: “\${e(p.alt)}”\` : '<span class="warn">No og:image:alt</span>') : "";
  const list = g.pages.map((q) => \`<li><a href="\${e(q.url)}">\${e(path(q.url))}</a>\${q.redirectedTo ? \` <span class="dim">→ \${e(q.redirectedTo)}</span>\` : ""}<p>\${e(q.title) || '<span class="warn">No title</span>'}</p><p>\${e(q.desc) || '<span class="warn">No description</span>'}</p>\${q.card !== "summary_large_image" ? \`<p class="warn">twitter:card is \${q.card ? e(q.card) : "missing"}: X shows a small square</p>\` : ""}</li>\`).join("");
  const ctx = P.map(([name, note, draw]) => {
    const why = typeof note === "function" ? note(img, p) : note;
    return \`<figure><figcaption><b>\${name}</b>\${e(why)}</figcaption><div class="stage \${name === "WhatsApp" ? "wa" : ""}">\${draw(p, img && img.file ? img : null)}</div></figure>\`;
  }).join("");
  return \`<section id="img-\${g.i}">
    <h2>\${e(label(g))}</h2>
    <p class="meta">Used on <b>\${g.pages.length} page\${g.pages.length === 1 ? "" : "s"}</b>\${img ? " · " : ""}\${stats}\${alt ? " · " + alt : ""}</p>
    <div class="hero">
      <div>\${img && img.file ? \`<div class="full"><img src="\${e(img.file)}" alt=""><i class="sq"></i><i class="two"></i><i class="mg"></i></div><div class="legend"><span style="color:#e5007e">centre square</span><span style="color:#00a0a0">2:1 band</span><span style="color:#f08000">60px margin</span></div>\` : !img ? "" : \`<p class="warn">\${e(img.error)}</p>\`}</div>
      <ul class="pagelist">\${list}</ul>
    </div>
    \${g.pages.length > 1 ? \`<p class="meta">Cards use the first page's text: <b>\${e(path(p.url))}</b>.</p>\` : ""}
    <details \${g.pages.length > 1 || !img || groups.length <= 4 ? "open" : ""}><summary>In each app</summary><div class="ctx">\${ctx}</div></details>
  </section>\`;
};
const main = document.getElementById("main");
main.innerHTML = sheet + groups.map(section).join("");
main.classList.add("guides");
if (broken.length) main.insertAdjacentHTML("beforeend", \`<section><h2>Pages that couldn't be read</h2><ul class="pagelist">\${broken.map((p) => \`<li><a href="\${e(p.url)}">\${e(path(p.url))}</a><p class="warn">\${e(p.error)}</p></li>\`).join("")}</ul></section>\`);
document.getElementById("foot").textContent = "Cards follow each app's layout (what it shows, in what order, how it crops and cuts text off); they aren't copies of the apps, which change often. Square thumbnails are drawn at 120px and 64px.";

// The square thumbnail figure needs two sizes.
for (const s of document.querySelectorAll(".sqs")) { const a = s.firstElementChild; if (!a) continue; a.style.width = "120px"; const b = a.cloneNode(); b.style.width = "64px"; s.append(b); }

const stages = () => document.querySelectorAll(".stage");
const setApp = (dark) => {
  for (const s of stages()) { s.classList.toggle("dk", dark); s.classList.toggle("lt", !dark); }
  document.getElementById("lt").setAttribute("aria-pressed", String(!dark));
  document.getElementById("dk").setAttribute("aria-pressed", String(dark));
  try { localStorage.setItem("share-gallery-app", dark ? "dark" : "light"); } catch {}
};
let saved = null;
try { saved = localStorage.getItem("share-gallery-app"); } catch {}
const themeAttr = document.documentElement.dataset.theme;
setApp(saved ? saved === "dark" : themeAttr ? themeAttr === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
document.getElementById("lt").addEventListener("click", () => setApp(false));
document.getElementById("dk").addEventListener("click", () => setApp(true));
const gd = document.getElementById("gd");
gd.addEventListener("click", () => { const on = gd.getAttribute("aria-pressed") !== "true"; gd.setAttribute("aria-pressed", String(on)); main.classList.toggle("on", on); });
}
</script>
</body>
</html>
`;
}
