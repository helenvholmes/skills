// Measures how the text on this page is set, against references/rules.md:
// line length (measure), leading, letter-spacing, justification without
// hyphenation, and paragraph signals. Marks and font features have their
// own scripts in typographic-marks and font-features. Measure and leading
// change with width.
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
  const capped = (list) => ({ count: list.length, items: list.slice(0, LIMIT) });

  // A page with no width (a hidden or minimised browser pane) wraps every line
  // after a word or two, which makes the measure meaningless.
  if (innerWidth < 300)
    return { error: `The window is ${innerWidth}px wide. Show the browser, or set a real viewport width, and run this again.` };

  // Text elements, for the computed-style checks.
  const els = [...document.querySelectorAll(TEXT)].filter(
    (el) => visible(el) && !el.closest(SKIP) && [...el.childNodes].some((c) => c.nodeType === 3 && c.data.trim()),
  );

  // Lines: measure (average characters per line) and leading.
  const lineCount = (el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top / 4)));
    return tops.size;
  };
  const measure = [];
  for (const el of document.querySelectorAll("p")) {
    if (!visible(el) || el.closest(SKIP)) continue;
    const text = el.textContent.replace(/\s+/g, " ").trim();
    const lines = lineCount(el);
    if (lines < 3) continue;
    const perLine = Math.round(text.length / lines);
    if (perLine > 80 || perLine < 40)
      measure.push({ element: name(el), charactersPerLine: perLine, lines, text: text.slice(0, 60) });
  }
  const leading = {};
  for (const el of els) {
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize);
    const lh = cs.lineHeight === "normal" ? null : parseFloat(cs.lineHeight) / size;
    const key = `${el.tagName.toLowerCase()} ${size}px`;
    if (!leading[key]) leading[key] = { element: key, lineHeight: lh === null ? "normal" : +lh.toFixed(2), count: 0 };
    leading[key].count++;
  }

  // Letter-spacing on capitals and lowercase.
  const letterSpacing = [];
  for (const el of els) {
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize);
    const ls = cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing) / size;
    const text = el.textContent.trim();
    const caps = cs.textTransform === "uppercase" || (text.length > 3 && text === text.toUpperCase() && /[A-Z]/.test(text));
    if (caps && ls <= 0) letterSpacing.push({ element: name(el), issue: "Capitals with no added letter-spacing", letterSpacingEm: +ls.toFixed(3), text: text.slice(0, 40) });
    else if (!caps && ls > 0.05 && size < 32) letterSpacing.push({ element: name(el), issue: "Lowercase text tracked out", letterSpacingEm: +ls.toFixed(3), text: text.slice(0, 40) });
  }

  // Justification and hyphenation.
  const lang = document.documentElement.lang || null;
  const justification = [];
  for (const el of els) {
    const cs = getComputedStyle(el);
    if (cs.textAlign !== "justify") continue;
    justification.push({ element: name(el), hyphens: cs.hyphens, lang, issue: cs.hyphens !== "auto" ? "Justified without hyphenation" : !lang ? "Hyphenation set but no lang attribute" : null });
  }

  // Paragraph signals: indent and space together, or an indent after a heading.
  const paragraphs = [];
  for (const p of document.querySelectorAll("p + p")) {
    if (!visible(p)) continue;
    const cs = getComputedStyle(p);
    if (parseFloat(cs.textIndent) > 0 && parseFloat(cs.marginTop) > parseFloat(cs.fontSize) * 0.3)
      paragraphs.push({ element: name(p), issue: "Indent and space between paragraphs together", textIndent: cs.textIndent, marginTop: cs.marginTop });
  }
  for (const p of document.querySelectorAll("h1 + p, h2 + p, h3 + p, h4 + p")) {
    if (visible(p) && parseFloat(getComputedStyle(p).textIndent) > 0)
      paragraphs.push({ element: name(p), issue: "First paragraph after a heading is indented", textIndent: getComputedStyle(p).textIndent });
  }

  return {
    page: location.pathname,
    width: innerWidth,
    lang,
    lines: { measure: capped(measure), leading: Object.values(leading), letterSpacing: capped(letterSpacing) },
    justification: justification.filter((j) => j.issue),
    paragraphs: capped(paragraphs),
  };
})();
