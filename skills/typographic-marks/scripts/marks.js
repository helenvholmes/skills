// Finds the small marks set wrong in this page's visible text, against the
// rules in ../SKILL.md: straight quotes, backwards apostrophes, spaced or
// stand-in dashes, x for ×, hyphen for minus, three full stops, and a
// breakable space between a number and its unit. Skips code and decoration.
// Paste into the page's console, or run it with the browser tool's
// JavaScript runner. Run it once per page and theme, at a phone and a
// laptop width.
//
// It reports candidates, not verdicts: what's a finding is still the
// author's call. Empty lists mean nothing was found.
(() => {
  const LIMIT = 25;
  const SKIP = "code, pre, kbd, samp, script, style, textarea, svg, [aria-hidden='true']";
  const TEXT = "h1, h2, h3, h4, h5, h6, p, li, dt, dd, blockquote, figcaption, td, th, a, button, label, span";

  const name = (el) =>
    `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${
      el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/)[0] : ""
    }`;
  // Visible to sighted readers: laid out, not hidden, and not shrunk to a
  // screen-reader-only box (1px, clipped).
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return el.getClientRects().length > 0 && cs.visibility !== "hidden" && r.width > 1 && r.height > 1 &&
      cs.clip !== "rect(0px, 0px, 0px, 0px)" && !/inset\(50%\)/.test(cs.clipPath);
  };
  const snippet = (s, i, len) => s.slice(Math.max(0, i - 20), i + len + 20).replace(/\s+/g, " ").trim();
  const capped = (list) => ({ count: list.length, items: list.slice(0, LIMIT) });

  // A page with no width (a hidden or minimised browser pane) wraps every line
  // after a word or two, which makes the measure meaningless.
  if (innerWidth < 300)
    return { error: `The window is ${innerWidth}px wide. Show the browser, or set a real viewport width, and run this again.` };

  // Every visible text node outside code and decoration.
  const nodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const el = n.parentElement;
    if (!el || !n.data.trim() || el.closest(SKIP) || !visible(el)) continue;
    nodes.push(n);
  }

  // Marks.
  const MARKS = [
    ["Straight double quote", /"/g],
    ["Straight apostrophe or single quote", /'/g],
    ["Backwards apostrophe", /‘(?=\d\ds\b|til\b|em\b|cause\b|n’)/gi],
    ["Spaced em dash", / — | — /g],
    ["Hyphen or double hyphen as a dash", /\w ?-- ?\w| - /g],
    ["Hyphen in a year range", /\b(1[0-9]|20)\d\d-(1[0-9]|20)?\d\d\b/g],
    ["Letter x as a multiplication sign", /\d ?x ?\d|\b\d+(\.\d+)?x\b/g],
    ["Hyphen as a minus sign", /(^|[\s(])-\d/g],
    ["Three full stops for an ellipsis", /\.\.\./g],
    ["Breakable space between a number and its unit", /\d (km|kg|mi|cm|mm|m|g|lbs?|oz|kB|KB|MB|GB|TB|px|ms|min|hrs?|h|s|%|°[CF]?)(?![\w])/g],
  ];
  const marks = Object.fromEntries(MARKS.map(([label]) => [label, []]));
  for (const node of nodes) {
    for (const [label, re] of MARKS) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(node.data))) {
        marks[label].push({ element: name(node.parentElement), text: snippet(node.data, m.index, m[0].length) });
        if (m[0].length === 0) re.lastIndex++;
      }
    }
  }

  return {
    page: location.pathname,
    width: innerWidth,
    lang: document.documentElement.lang || null,
    marks: Object.fromEntries(Object.entries(marks).filter(([, v]) => v.length).map(([k, v]) => [k, capped(v)])),
  };
})();
