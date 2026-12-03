#!/usr/bin/env node
// Builds the audit report page from the audit's findings.
//
//   node build-report.mjs <report.json> <out.html> [--standalone]
//
// Checks the JSON against the format in references/report-format.md, then puts
// it into assets/report.html. The result is ready to publish as an Artifact,
// which supplies the <!doctype>, <head> and <body> itself. With --standalone it
// adds them, for opening the file directly in a browser instead.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const standalone = args.includes("--standalone");
const [input, output] = args.filter((a) => a !== "--standalone");
if (!input || !output) {
  console.error("Usage: node build-report.mjs <report.json> <out.html> [--standalone]");
  process.exit(1);
}

let data;
try {
  data = JSON.parse(readFileSync(input, "utf8"));
} catch (error) {
  console.error(`Couldn't read ${input} as JSON: ${error.message}`);
  process.exit(1);
}

const SEVERITIES = ["serious", "moderate", "minor"];
const WEIGHTS = ["heavy", "medium", "light"];
const AREAS = ["Layout", "Accessibility", "Motion", "Typesetting", "Prune", "Performance", "Security", "Client data", "Basics", "Copy", "Case studies", "Design", "Resume"];
// Areas whose findings are weighted suggestions rather than graded problems.
const SUGGESTION_AREAS = ["Copy", "Case studies", "Design", "Resume"];
const HEX = /^#(?:[0-9a-f]{3}){1,2}$/i;
const IMAGE = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/;
const MAX_IMAGE = 600 * 1024; // characters of data URI, about 450KB of image
const problems = [];
const need = (cond, message) => cond || problems.push(message);
const critique = data.kind === "critique";
const anon = data.kind === "anonymize";
const review = data.kind === "review";
const resume = data.kind === "resume";
// The parts of the story each goal's checklist scores (see the case-study-review skill).
const STORY = {
  hiring: ["context", "problem", "constraints", "exploration", "artifacts", "product", "outcomes", "learned", "credit"],
  contracting: ["client", "challenge", "scope", "approach", "work", "results", "proof", "relationship", "next"],
};
const STATES = ["shown", "thin", "missing"];
// The nine parts of the resume checklist (see the resume-review skill).
const RESUME = ["parse", "top", "summary", "scope", "impact", "order", "fit", "match", "form"];

need(data.kind === undefined || ["audit", "critique", "anonymize", "review", "resume"].includes(data.kind), 'kind must be "audit", "critique", "anonymize", "review" or "resume"');
if (resume) {
  need(typeof data.role === "string" && data.role, "role: the job the resume is for is required in a resume review");
  need(data.posting === undefined || (typeof data.posting === "string" && /^https?:\/\//.test(data.posting)), "posting must be a link to the job posting");
  need(data.story && typeof data.story === "object", "story: a resume review needs the scorecard");
  for (const [part, s] of Object.entries(data.story || {})) {
    need(RESUME.includes(part), `story.${part} isn't a part of the resume checklist (${RESUME.join(", ")})`);
    need(STATES.includes(s?.state), `story.${part}.state must be one of ${STATES.join(", ")}`);
  }
  (data.sections || []).forEach((sec, i) => {
    need(typeof sec.id === "string" && sec.id, `sections[${i}].id is required: a short key the findings point to`);
    need(typeof sec.name === "string" && sec.name, `sections[${i}].name is required`);
  });
}
const sectionIds = (data.sections || []).map((sec) => sec.id);
if (review) {
  need(Object.keys(STORY).includes(data.goal), 'goal must be "hiring" or "contracting" in a case study review');
  need(Array.isArray(data.caseStudies) && data.caseStudies.length, "caseStudies: a review needs at least one case study");
  (data.caseStudies || []).forEach((cs, i) => {
    const at = `caseStudies[${i}]`;
    need(typeof cs.id === "string" && cs.id, `${at}.id is required: a short key the findings point to`);
    need(typeof cs.name === "string" && cs.name, `${at}.name is required`);
    for (const [part, s] of Object.entries(cs.story || {})) {
      need((STORY[data.goal] || []).includes(part), `${at}.story.${part} isn't a part of the ${data.goal} checklist (${(STORY[data.goal] || []).join(", ")})`);
      need(STATES.includes(s?.state), `${at}.story.${part}.state must be one of ${STATES.join(", ")}`);
    }
  });
}
const caseIds = (data.caseStudies || []).map((cs) => cs.id);
need(typeof data.site === "string" && data.site, "site: the site's name or address is required");
need(typeof data.date === "string" && data.date, "date: required, e.g. 2026-11-13");
need(typeof data.summary === "string" && data.summary, "summary: one or two sentences are required");
need(Array.isArray(data.findings), "findings: must be a list (it can be empty)");
(data.findings || []).forEach((f, i) => {
  const at = `findings[${i}]`;
  need(f.title, `${at}.title is required`);
  need(AREAS.includes(f.area), `${at}.area must be one of ${AREAS.join(", ")}`);
  if (anon) {
    need(f.area === "Client data", `${at}.area must be Client data in an anonymize-data report`);
    need(typeof f.fix === "string" && f.fix, `${at}.fix is required in an anonymize-data report: the recommendation`);
    need(typeof f.why === "string" && f.why, `${at}.why is required in an anonymize-data report: why the recommendation is the right one`);
  }
  if (review) {
    need(f.area === "Case studies", `${at}.area must be Case studies in a case study review`);
    need(f.caseStudy === undefined || caseIds.includes(f.caseStudy), `${at}.caseStudy must be one of the caseStudies ids (${caseIds.join(", ")}), or left out for a site-wide suggestion`);
    for (const k of ["quote", "question"]) need(f[k] === undefined || (typeof f[k] === "string" && f[k]), `${at}.${k} must be text`);
  }
  if (resume) {
    need(f.area === "Resume", `${at}.area must be Resume in a resume review`);
    need(f.section === undefined || sectionIds.includes(f.section), `${at}.section must be one of the sections ids (${sectionIds.join(", ")}), or left out for a suggestion about the whole resume`);
    for (const k of ["quote", "question"]) need(f[k] === undefined || (typeof f[k] === "string" && f[k]), `${at}.${k} must be text`);
  }
  need(resume || f.area !== "Resume", `${at}.area Resume is only for a resume review`);
  if (SUGGESTION_AREAS.includes(f.area)) {
    need(!critique || f.area === "Design", `${at}.area must be Design or Typesetting in a critique`);
    need(WEIGHTS.includes(f.weight), `${at}.weight must be one of ${WEIGHTS.join(", ")} (${f.area} findings are weighted suggestions)`);
  } else {
    need(!critique || f.area === "Typesetting", `${at}.area must be Design or Typesetting in a critique`);
    need(SEVERITIES.includes(f.severity), `${at}.severity must be one of ${SEVERITIES.join(", ")}`);
    const c = f.concept || {};
    need(
      typeof c.name === "string" && c.name && typeof c.rule === "string" && c.rule,
      `${at}.concept needs a name and a rule, e.g. { "name": "Concentric radii", "rule": "Inner radius equals outer radius minus the padding" }`,
    );
  }
  for (const key of ["image", "after"]) {
    if (f[key] === undefined) continue;
    const img = f[key] || {};
    need(typeof img.src === "string" && IMAGE.test(img.src), `${at}.${key}.src must be a base64 data URI (png, jpeg or webp)`);
    need(typeof img.src !== "string" || img.src.length <= MAX_IMAGE, `${at}.${key}.src is too large: crop it tighter or save it as jpeg`);
    need(typeof img.alt === "string" && img.alt, `${at}.${key}.alt is required: describe what the crop shows`);
  }
  if (f.after !== undefined) need(f.image, `${at}.after needs an image to compare against: the screenshot from before the fix`);
  if (f.wontFix !== undefined) {
    need(f.wontFix === true || (typeof f.wontFix === "string" && f.wontFix), `${at}.wontFix must be true or the reason, as text`);
    need(f.after === undefined, `${at} can't be both fixed (after) and wontFix`);
  }
  if (f.table) {
    need(Array.isArray(f.table.columns) && Array.isArray(f.table.rows), `${at}.table needs columns and rows`);
    (f.table.rows || []).forEach((r, j) =>
      need(r.length === f.table.columns.length, `${at}.table.rows[${j}] has ${r.length} cells for ${f.table.columns.length} columns`),
    );
  }
  (f.swatches || []).forEach((s, j) => {
    for (const k of ["fg", "bg", "suggest", "suggestOn"]) {
      if (s[k] !== undefined) need(HEX.test(s[k]), `${at}.swatches[${j}].${k} must be a hex colour`);
    }
    need(s.fg && s.bg, `${at}.swatches[${j}] needs fg and bg`);
  });
});
for (const area of Object.keys(data.checks || {})) {
  need(AREAS.includes(area), `checks.${area}: not one of ${AREAS.join(", ")}`);
}
for (const k of ["good", "notChecked"]) {
  if (data[k] !== undefined) need(Array.isArray(data[k]), `${k} must be a list`);
}
if (problems.length) {
  console.error(`The report data has ${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const template = readFileSync(join(here, "..", "assets", "report.html"), "utf8");
const escHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Inside <script>, "</" could end the block early; "<\/" means the same in JSON.
const json = JSON.stringify(data).replace(/<\//g, "<\\/").replace(/<!--/g, "<\\!--");

let page = template
  .replace("{{TITLE}}", escHtml(`${data.site} ${resume ? "resume review" : review ? "case study review" : anon ? "anonymize-data report" : critique ? "design critique" : "audit"}`))
  .replace("{{DATA}}", () => json);
if (standalone) {
  // No explicit <head>/<body>: the browser puts the title, links and styles
  // in the head and starts the body at the first element that belongs there.
  page = `<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n${page}\n</html>\n`;
}
writeFileSync(output, page);

// Fixed findings (those with an after screenshot) and won't-fix ones are
// counted on their own.
const open = data.findings.filter((f) => !f.after && !f.wontFix);
const fixedCount = data.findings.filter((f) => f.after).length;
const wontFixCount = data.findings.filter((f) => f.wontFix).length;
const tally = (list, key) =>
  list.map((v) => [v, open.filter((f) => f[key] === v).length]).filter(([, n]) => n).map(([v, n]) => `${n} ${v}`);
const findings = open.filter((f) => !SUGGESTION_AREAS.includes(f.area)).length;
const suggestions = open.length - findings;
const parts = [];
if (findings || !suggestions) parts.push(`${findings} open findings${findings ? ` (${tally(SEVERITIES, "severity").join(", ")})` : ""}`);
if (suggestions) parts.push(`${suggestions} open suggestions (${tally(WEIGHTS, "weight").join(", ")})`);
if (fixedCount) parts.push(`${fixedCount} fixed`);
if (wontFixCount) parts.push(`${wontFixCount} won't fix`);
console.log(`Wrote ${output}: ${parts.join(", ")}.`);
