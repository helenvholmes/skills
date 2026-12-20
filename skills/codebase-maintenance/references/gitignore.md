# Ignore rules

Reference for group 1 of `codebase-maintenance`. Add only the lines a repo is missing, under a comment naming the tool, so the person can see why each line is there.

## Patterns by tool

Pick the sections for tools the repo actually uses; don't paste them all.

```gitignore
# Dependencies
node_modules/
.pnpm-store/
.yarn/*
!.yarn/patches
!.yarn/releases

# Build output
dist/
build/
out/

# Next.js
.next/
next-env.d.ts

# Astro
.astro/

# SvelteKit
.svelte-kit/

# Nuxt
.nuxt/
.output/

# Vite and other caches
.vite/
.cache/
.parcel-cache/
.turbo/
*.tsbuildinfo

# Hosts
.vercel/
.netlify/
.wrangler/

# Tests and coverage
coverage/
.nyc_output/
playwright-report/
test-results/

# Logs
*.log
npm-debug.log*
yarn-debug.log*
pnpm-debug.log*

# Local env files (keep the example)
.env
.env.*
!.env.example

# Python
__pycache__/
*.py[cod]
.venv/
.pytest_cache/
.ruff_cache/
.mypy_cache/

# Rust
target/
```

Notes:

- `next-env.d.ts`: Next.js regenerates it and recommends ignoring it. Leave it tracked if the repo deliberately commits it.
- `.yarn/*` with the `!` lines is for Yarn Berry. Under Yarn 1, `node_modules/` is enough.
- `out/` is Next.js static export output, but some repos use `out/` for something they commit. Check before adding it.
- `.env.*` with `!.env.example` keeps the example tracked. If the repo uses `.env.development` or `.env.production` for non-secret defaults that it commits on purpose (a Vite and Next.js habit), ask before ignoring them, and re-include them by name.
- Lockfiles are never ignored in an app.

## Finding what's tracked but should be ignored

After adding the patterns (or before, by testing them):

```bash
# Tracked files that the current ignore rules match
git ls-files -ci --exclude-standard

# Why a given path is or isn't ignored
git check-ignore -v path/to/file

# Everything ignored right now, to confirm a rule works
git status --ignored --short
```

To stop tracking without deleting the local copy:

```bash
git rm -r --cached node_modules .DS_Store   # name each path
```

Untracking reaches other people: on their next pull, git deletes those files from their working tree (an ignored build folder regenerates; a local config they relied on does not). Say so in the confirm step, and for anything that isn't regenerated, suggest they copy it aside first.

Untracking removes a file from future commits only. It stays in history. For a secret, that's a leak: hand off to `secrets-scan`.

## Global excludes

OS and editor files belong in the person's own excludes file, not every repo:

```bash
git config --global core.excludesFile           # where it is, if set
# Default location when unset: ~/.config/git/ignore
```

```gitignore
.DS_Store
Thumbs.db
.idea/
*.swp
*~
```

Only suggest adding `.vscode/` here if they don't commit shared editor settings; some repos commit `.vscode/settings.json` and `extensions.json` on purpose.
