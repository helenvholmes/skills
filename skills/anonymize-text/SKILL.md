---
name: anonymize-text
description: "Search every page and file a website serves for real client data in its text — client and customer names, emails, phone numbers, addresses, account numbers, internal hostnames and tool URLs, user-research quotes — in the built output (visible text, alt text, captions, meta tags, JSON-LD, feeds, inline JSON) and in filenames and paths, then replace what the author accepts with consistent fictional stand-ins or a description of the client. Use this whenever someone asks to anonymize, redact or scrub the text, copy or case studies on a site, asks whether a page names a client, customer or colleague, or finds an internal URL or real email on a public page."
---

# Anonymize text

Real client data hides in text more often than people expect: a customer's name in a case study, a colleague's email in a caption, a staging URL in a link, a quote from a support ticket with the company still in it. This check searches everything a visitor or crawler can read, and replaces what the author accepts with fictional data that keeps the writing readable. Read `../audit/references/principles.md` first if it's there: a client the author names with permission is theirs to name.

What counts as client data, how severe each kind is, and how stand-ins work are in `../anonymize-data/references/client-data.md`. Read it first.

## 1. Know the site and the clients

If `anonymize-data` has run, use its list of everything public, its client list and the author's past decisions. Otherwise do its steps 0 and 1 first (`../anonymize-data/SKILL.md`): read this site's learnings file, list every page and file the build serves, and learn who the clients are and which are under NDA.

## 2. Search the text

Search the built output, not only the source, so content from a CMS, MDX or data files is included. Look at visible text, alt text, captions, `title` attributes, meta tags, JSON-LD, feeds and inline JSON data:

- Every name on the client list, case-insensitively, including in filenames and paths (`find dist -iname '*acme*'`).
- Emails: `[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}`, ignoring the author's own address and `example.com`.
- Phone numbers, street addresses, and long digit runs that could be account or card numbers.
- Internal hosts: `\.(corp|internal|local|lan)\b`, `staging\.`, `atlassian\.net`, `slack\.com/archives`, `notion\.so`, `linear\.app`, `figma\.com/file`, private IP ranges.
- Quotes from user research or support tickets, which often carry the person's name or company.

SVGs are text too: search their `id`s and layer names exported from the design tool, or leave them to `anonymize-images`, which looks at them as pictures as well.

For each finding, note the source file and line where it lives, and every page that shows it.

## 3. Recommend, report, apply

Recommend, report and wait for the author's choices as `anonymize-data` steps 4 to 6 say. Inside `anonymize-data`, hand your findings to it; on your own, follow those steps yourself. Then, for what the author accepts:

- Change the text where it lives (the content file, the CMS entry, the data file), not in the rendered page.
- Use the stand-ins from the learnings file where a real value already has one, so the same customer keeps the same fake name in the text, the caption and the screenshot. Add any new ones there.
- A client's name the author can't use becomes a description of the client.
- Rename files whose names name the client, with redirects only if the old URL was linked from elsewhere (otherwise the redirect keeps the name public).
- One change per finding, so any one can be undone. Never commit or push unless asked.
