---
name: security-audit
description: "Check a whole website or web app for the security problems that actually ship — risky framework features switched on but unused, forms and user input, inline HTML from content and third-party scripts itself, then the focused checks in turn: dependency-audit (advisories that reach production, a lockfile that installs on the host), security-headers (CSP and the rest, read live), secrets-scan (keys in the repo, its history or the browser bundle) and private-pages (personal pages indexed or open to anyone). Use this whenever the user asks for a full security audit or review, or whether a site is safe or secure. For one area (just headers, just secrets), use that skill directly."
---

# Security audit

Read `../audit/references/principles.md` first if it's there. Report only what you've verified; say plainly what you couldn't see (production's actual installed versions, for instance, depend on how the host installs).

This skill checks what visitors can touch and what the framework leaves switched on, then runs four focused checks, one at a time.

## 1. Features switched on but unused

Frameworks often enable things by default that carry their own risks: an image optimisation service, server-side rendering paths, API routes. If the site doesn't need one, turning it off removes a whole class of problems. Leftovers count too: allowed remote image hosts, CORS origins or redirects nothing uses any more.

## 2. Everything else visitors can touch

- Forms and any user input: validated on the server, protected against cross-site request forgery where it changes anything.
- `target="_blank"` links: `rel="noopener"` (modern browsers imply it, but older ones don't).
- Inline HTML from content (`dangerouslySetInnerHTML`, `set:html`, `v-html`): escaped, or from a source the author controls.
- Third-party scripts: each one can do anything on the page. List them.

## 3. The focused checks

Run each in turn, following its own instructions. Finish one before starting the next:

1. `dependency-audit`: a lockfile that's committed and installs on the host, what production really installs, and advisories that reach visitors.
2. `security-headers`: what the live site sends, and a Content-Security-Policy every page still works with.
3. `secrets-scan`: keys and tokens in the working tree, the git history and the browser bundle, and which to revoke.
4. `private-pages`: pages with personal information kept out of search and closed to strangers.

Collect their findings into this report rather than reporting per skill.

## 4. Report

Use the shape in `../audit/SKILL.md` when running inside an audit. Put anything exploitable that reaches production under Serious, with the specific advisory or evidence. Development-only advisories go under Minor with a note that they never ship. The focused checks say how they rank their own findings. Never put a secret's value in the report: name the file and commit instead.
