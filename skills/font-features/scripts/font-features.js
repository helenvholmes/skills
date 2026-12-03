// Checks what this page asks of its fonts, against the rules in ../SKILL.md:
// weights and styles the browser has to fake, numbers that should use
// tabular figures, and kerning or ligatures switched off (or left on in
// letter-spaced text).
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

  // Figures: tables and changing numbers without tabular figures.
  const figures = [];
  for (const table of document.querySelectorAll("table")) {
    if (!visible(table)) continue;
    const cells = [...table.querySelectorAll("td")].filter((td) => td.textContent.trim());
    const numeric = cells.filter((td) => /^[\s$€£¥+−-]*[\d.,]+\s*%?\s*$/.test(td.textContent));
    if (numeric.length && numeric.length / cells.length > 0.3) {
      const off = numeric.filter((td) => !getComputedStyle(td).fontVariantNumeric.includes("tabular-nums"));
      if (off.length) figures.push({ element: name(table), issue: "Numeric table cells without tabular figures", cells: off.length });
    }
  }
  for (const el of document.querySelectorAll("[class*='price' i], [class*='count' i], [class*='timer' i], [class*='score' i], [class*='stat' i], time, output, [role='timer']")) {
    if (!visible(el) || !/\d/.test(el.textContent)) continue;
    if (!getComputedStyle(el).fontVariantNumeric.includes("tabular-nums"))
      figures.push({ element: name(el), issue: "Changing or aligned number without tabular figures", text: el.textContent.trim().slice(0, 30) });
  }

  // Real styles: compare each weight and style in use with the font faces.
  // Every face the page declares, loaded or not: the browser loads a declared
  // face when text needs it, so only a face that's missing (or failed) is faked.
  const faces = [...document.fonts].filter((f) => f.status !== "error");
  const family = (cs) => cs.fontFamily.split(",")[0].trim().replace(/^["']|["']$/g, "");
  const weightRange = (w) => {
    const [a, b] = String(w).split(/\s+/).map((x) => (x === "normal" ? 400 : x === "bold" ? 700 : +x));
    return [a, b ?? a];
  };
  const used = {};
  for (const el of els) {
    const cs = getComputedStyle(el);
    const key = `${family(cs)}|${cs.fontWeight}|${cs.fontStyle}`;
    if (!used[key]) used[key] = { family: family(cs), weight: +cs.fontWeight, style: cs.fontStyle, synthesis: cs.fontSynthesis, element: name(el), count: 0 };
    used[key].count++;
  }
  const fauxStyles = [];
  for (const u of Object.values(used)) {
    const mine = faces.filter((f) => f.family.replace(/^["']|["']$/g, "") === u.family);
    if (!mine.length) continue; // A system font or one the page doesn't declare: nothing to compare.
    const italic = u.style !== "normal";
    const sameStyle = mine.filter((f) => (f.style !== "normal") === italic);
    if (italic && !sameStyle.length)
      fauxStyles.push({ ...u, issue: "Italic requested, no italic face declared: the browser slants the roman" });
    const pool = sameStyle.length ? sameStyle : mine;
    const maxWeight = Math.max(...pool.map((f) => weightRange(f.weight)[1]));
    if (u.weight >= 600 && maxWeight < 600)
      fauxStyles.push({ ...u, issue: `Weight ${u.weight} requested, heaviest declared face is ${maxWeight}: the browser fakes the bold` });
  }

  // Kerning and ligatures.
  const kerning = [];
  for (const el of els) {
    const cs = getComputedStyle(el);
    if (cs.fontKerning === "none") kerning.push({ element: name(el), issue: "Kerning turned off" });
    const ls = cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing);
    if (ls === 0 && cs.fontVariantLigatures === "none") kerning.push({ element: name(el), issue: "Ligatures turned off in text that isn't letter-spaced" });
    if (ls > 0 && cs.fontVariantLigatures !== "none" && /f[filt]/i.test(el.textContent))
      kerning.push({ element: name(el), issue: "Ligatures left on in letter-spaced text", text: el.textContent.trim().slice(0, 40) });
  }

  return {
    page: location.pathname,
    width: innerWidth,
    figures: capped(figures),
    fauxStyles,
    kerning: capped(kerning),
  };
})();
