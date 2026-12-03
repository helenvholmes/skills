---
name: security-headers
description: "Check the security headers a website actually sends, live — a Content-Security-Policy that allows only the site's own scripts (with hashes for inline ones), frame-ancestors to stop other sites embedding it, X-Content-Type-Options, Referrer-Policy and HSTS — and propose a policy that every page still works with. Use this whenever the user asks about security headers, Content-Security-Policy or CSP, clickjacking or framing, HSTS, nosniff, Referrer-Policy, securityheaders.com or Mozilla Observatory grades, or why a script or embed is blocked by a policy."
---

# Security headers

A few response headers close whole classes of attack: injected scripts, the site framed by someone else, files sniffed as the wrong type. This check reads what the site really sends and proposes what's missing, without breaking a page. Read `../audit/references/principles.md` first if it's there. Report only what you've verified.

## 1. Read what's sent

Check what the live site actually sends (`curl -sI`), not just what config files say, and check `<meta http-equiv>` tags in the HTML too. Many hosts add headers of their own, so the live response is the truth either way. Read every page type: a static page, an article, anything served by a function or API route, and the 404 page.

## 2. What a site needs

- **Content-Security-Policy:** a policy that allows only the site's own scripts, with hashes for any inline scripts, blocks most injected code. Static site frameworks can often generate one with the hashes at build time. A policy in a `<meta>` tag only covers what comes after it, so it should be the first thing in `<head>`, before any inline script.
- **`frame-ancestors 'none'`** (in the CSP header, since it doesn't work in a `<meta>` tag), to stop other sites embedding the page.
- **`X-Content-Type-Options: nosniff`**, **`Referrer-Policy`**, and **HSTS**. Many hosts add HSTS themselves, so confirm it in the live response rather than assuming either way.

## 3. Propose a policy that works

When proposing a CSP, check every page still works with it: inline scripts and styles, third-party embeds and analytics are what usually break. Try it as `Content-Security-Policy-Report-Only` first, or on a local production build, walk every page, and read the console for violations before it goes live.

## 4. Report

Use the shape in `../audit/SKILL.md` when running inside an audit, under `Security`. A missing header isn't exploitable on its own, so it's **moderate** when the site takes input or runs third-party scripts, and **minor** otherwise; give the live response as evidence. On its own, use the headings Serious, Moderate, Minor, Already good, Not checked.

Change nothing until the user picks, make each header its own change, and never commit or push unless asked.
