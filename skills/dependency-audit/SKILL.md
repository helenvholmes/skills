---
name: dependency-audit
description: "Check a website's dependencies the way production actually installs them — a lockfile that's committed, in step with package.json and installable on the host (npm ci with the host's settings and Node version), the version that's really installed, and known advisories split between what reaches visitors and build-only tools, with framework advisories ranked by whether the site uses the affected feature. Use this whenever the user asks about npm audit, CVEs, Dependabot or Renovate alerts, vulnerable packages, a missing or out-of-sync lockfile, \"package.json and package-lock.json are not in sync\", or whether to upgrade a dependency for security."
---

# Dependency audit

Most of a site's code is other people's, and an advisory only matters if it reaches what production runs. This check works out what production actually installs, then which advisories reach visitors. Read `../audit/references/principles.md` first if it's there. Report only what you've verified; say plainly what you couldn't see (production's actual installed versions, for instance, depend on how the host installs).

## 1. The lockfile

- **Is there a lockfile at all?** Check it's committed, not just present: look in `.gitignore` too. Without one, every install resolves the version ranges fresh, so a deploy can ship dependency versions nobody tested, and the audit can't say what production runs. That's a finding on its own: commit the lockfile and install with `npm ci` (or the equivalent). To audit anyway, generate a lockfile in a scratch copy (`npm install --package-lock-only`) and say the result is an approximation.
- **Will the lockfile install where it's deployed?** Before recommending a lockfile, or when one was just added, prove the host can install from it. Copy the repo's tracked files to a scratch folder and run the host's install command there with your own npm config ignored: `npm_config_userconfig=/dev/null npm ci`, then the build. A global setting such as `legacy-peer-deps` changes what npm writes into the lockfile, so a lockfile that installs on your machine can fail `npm ci` on the host with "package.json and package-lock.json are not in sync". If that happens, pin the setting in a project `.npmrc` (for example `legacy-peer-deps=false`) and regenerate the lockfile. Also check the host's Node version meets every dependency's `engines` range, since a fixed release may need a newer Node than the one installed.
- **What's actually installed.** Compare `package.json` with the lockfile. Automated bumps sometimes change one without the other, so the installed version can be older than it looks. Then check how the host installs (`npm ci` follows the lockfile; `npm install` follows `package.json`) to know which one production uses.

## 2. Advisories

- **Advisories that reach visitors.** Run the package manager's audit (`npm audit --omit=dev`, or the equivalent), and separate production dependencies from build and development tools. A critical advisory in a test runner isn't the same as one in the framework that serves pages.
- **Advisories against features in use.** For each advisory in the framework, check whether the site uses the affected feature (rewrites, image optimisation, server actions, middleware). Those come first.
- The fix is usually an upgrade with a regenerated lockfile. Say which version, and prove it installs on the host as in step 1.

## 3. Report

Use the shape in `../audit/SKILL.md` when running inside an audit, under `Security`. An advisory that's exploitable and reaches production is **serious**, with the advisory's ID and why the site is exposed (the feature it uses). A lockfile that's missing, out of step or won't install on the host is **moderate**. Development-only advisories are **minor**, with a note that they never ship. On its own, use the headings Serious, Moderate, Minor, Already good, Not checked.

Change nothing until the user picks, make each upgrade on its own so it can be reverted, and never commit or push unless asked.
