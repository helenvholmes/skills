// Shared by check-preview.mjs and gallery.mjs: read a page's preview tags the
// way a link-preview crawler does (from the served HTML, no JavaScript run),
// and read an image's real size from its file header.

export function readTags(html) {
  const head = (html.match(/<head[\s>][\s\S]*?<\/head>/i) || [html])[0];
  const meta = {};
  for (const [tag] of head.matchAll(/<meta\b[^>]*>/gi)) {
    const a = attrs(tag);
    const key = (a.property || a.name || "").toLowerCase();
    if (key && a.content !== undefined && !(key in meta)) meta[key] = a.content;
  }
  const canonical = [...head.matchAll(/<link\b[^>]*>/gi)]
    .map(([t]) => attrs(t))
    .find((a) => (a.rel || "").toLowerCase().split(/\s+/).includes("canonical"))?.href;
  const title = decode((head.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]?.trim() || "");
  return { meta, canonical, title };
}

// What a preview would show, and which tag each value came from: Open Graph
// first, then the twitter: tags, then <title> and the meta description.
export function previewOf({ meta, canonical, title }) {
  const pick = (...keys) => {
    for (const k of keys) if (meta[k]) return [meta[k], k];
    return [null, null];
  };
  const [pTitle, tFrom] = meta["og:title"] ? [meta["og:title"], "og:title"] : meta["twitter:title"] ? [meta["twitter:title"], "twitter:title"] : [title || null, title ? "<title>" : null];
  const [pDesc, dFrom] = pick("og:description", "twitter:description", "description");
  const [pUrl, uFrom] = meta["og:url"] ? [meta["og:url"], "og:url"] : [canonical || null, canonical ? "canonical" : null];
  const [pImage, iFrom] = pick("og:image", "og:image:url", "og:image:secure_url", "twitter:image");
  return {
    title: pTitle, titleFrom: tFrom,
    desc: pDesc, descFrom: dFrom,
    url: pUrl, urlFrom: uFrom,
    image: pImage, imageFrom: iFrom,
    alt: meta["og:image:alt"] || meta["twitter:image:alt"] || null,
    siteName: meta["og:site_name"] || null,
    type: meta["og:type"] || null,
    card: meta["twitter:card"] || null,
    themeColor: meta["theme-color"] || null,
  };
}

function attrs(tag) {
  return Object.fromEntries(
    [...tag.matchAll(/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)].map((m) => [
      m[1].toLowerCase(),
      decode(m[3] ?? m[4]),
    ]),
  );
}

export function decode(s) {
  return s
    .replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

// Width and height from the file's own header, so a mislabelled or
// wrongly-declared image is caught.
export function imageSize(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47)
    return { kind: "PNG", w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b.length > 10 && b.toString("ascii", 0, 3) === "GIF")
    return { kind: "GIF", w: b.readUInt16LE(6), h: b.readUInt16LE(8) };
  if (b.length > 30 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const chunk = b.toString("ascii", 12, 16);
    if (chunk === "VP8X") return { kind: "WebP", w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
    if (chunk === "VP8L") {
      const bits = b.readUInt32LE(21);
      return { kind: "WebP", w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (chunk === "VP8 ") return { kind: "WebP", w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc)
        return { kind: "JPEG", w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}
