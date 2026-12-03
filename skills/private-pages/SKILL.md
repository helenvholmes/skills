---
name: private-pages
description: "Check that a website's private pages stay private — pages with personal information (references' contact details, private notes, unreleased work) kept out of search with noindex and out of the sitemap, and not openable without real, server-checked access rather than a password checked in browser JavaScript or content hidden with CSS. Use this whenever the user asks whether a private or unlisted page is safe, about noindex, robots.txt or the sitemap for a hidden page, password-protecting a page, or is about to publish a page with personal information on it."
---

# Private pages

A page that isn't linked from anywhere still gets found: by search engines, by a sitemap, by anyone who views the source. This check makes sure pages meant for a few people are neither indexed nor openable by everyone else. Read `../audit/references/principles.md` first if it's there.

Real client or customer data on *public* pages (in screenshots, recordings, PDFs or metadata) belongs to `anonymize-data`, which finds it and anonymizes it.

## 1. Find the private pages

List every page carrying personal information or anything not meant for everyone: references' contact details, private notes, drafts, unreleased work, client-only pages. Read the routes, the sitemap and `robots.txt`; a path listed in `robots.txt` is often one of them.

## 2. Each one needs both

- **Not indexed:** `noindex` in a robots meta tag or `X-Robots-Tag` header, left out of the sitemap, and not linked from public pages. `robots.txt` alone isn't enough; it's a request, and it advertises the path.
- **Not openable without access:** real authentication or at least a password checked on the server. A password checked only in browser JavaScript, or content hidden with CSS, is visible to anyone who views the source.

Test it as a stranger: request the page with `curl`, without cookies, and read what comes back, including the HTML and any data it loads.

## 3. Report

Use the shape in `../audit/SKILL.md` when running inside an audit, under `Security`. Personal information that a stranger can open is **serious**; a private page that's protected but indexable or in the sitemap is **moderate**. On its own, use the headings Serious, Moderate, Minor, Already good, Not checked.

Change nothing until the user picks, and never commit or push unless asked.
