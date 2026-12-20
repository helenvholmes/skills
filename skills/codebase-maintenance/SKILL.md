---
name: codebase-maintenance
description: "Walk through the files a repo should have on purpose, for one repo or every repo in a folder: a .gitignore that fits the stack (and files committed before they were ignored), a formatter such as Prettier with a check script, one package manager, a pinned runtime version, a .env.example, lint, typecheck and test scripts with a CI workflow that runs them, .editorconfig and .gitattributes, and README basics. Reads the repo first, asks only about what isn't already set the way they want, changes only what they approve, and saves the answers so the next run asks only about what's new or has drifted. Use when someone asks to tidy, set up or maintain a repo or codebase, add or fix a .gitignore, install or set up Prettier or a formatter, add CI, or bring all their repos up to the same baseline."
---

# Codebase maintenance

Take someone through the files every repo should have on purpose rather than by accident, then make the changes they pick. Every question shows what the repo has now and what you recommend, so the person decides; they don't have to look anything up.

This covers what lives in the checkout and works the same on any host. The GitHub settings around it (branch protection, Dependabot, Actions permissions, access) belong to [`github-maintenance`](../github-maintenance/SKILL.md). Run this one first: the CI workflow it adds is what `github-maintenance` can then require before a merge.

Before group 1, read [`references/gitignore.md`](references/gitignore.md). Before group 2, read [`references/formatter.md`](references/formatter.md).

## What it needs

- A local git checkout of each repo. The skill reads and writes files; it needs no network except to install packages.
- The repo's own package manager and runtime, to install a formatter and run its scripts.

## Steps

1. **Scope.** Ask: this repo only, or every repo in a folder? For a folder, ask which one (suggest `~/code`), then list the git repos one level down (`find <folder> -mindepth 2 -maxdepth 2 -name .git`). Leave out forks of other people's projects and anything they name. Then look for saved answers in `~/.claude/codebase-maintenance/answers.json` (see [Saved answers](#saved-answers)). Done when you have the list of repos and know whether saved answers exist.
2. **Check each repo is safe to touch.** Run `git status --porcelain` and note the current branch. A repo with uncommitted changes or mid-merge is left out of this run and named in the report; never stash or commit someone's work in progress. Read the repo's `AGENTS.md` or `CLAUDE.md` if it has one, since it may say how commits and branches work there.
3. **Read.** For each repo, find the stack (`package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, `Gemfile`, a framework config such as `next.config.*` or `astro.config.*`), the host if any (`vercel.json`, `netlify.toml`, a `.vercel/` folder, a `Dockerfile`), the CI workflows, and every file in the [question bank](#question-bank). Read; change nothing yet. Done when every question has a current value per repo.
4. **Ask.** Go through the question bank one group at a time, in order. In each group:
   - Skip a question when every repo already matches the saved answer (or your recommendation, on a first run with no answers), and say in one line that it's already done.
   - Ask the rest together, numbered, each with the current value (per repo when they differ), your recommendation, and the one-line reason. The person can answer "yes to all", answer some, or skip.
   - Skip a question that doesn't fit the stack (no `packageManager` field for a Go repo), and a whole group when the person says to.

   Done when every group has been asked or skipped.
5. **Confirm.** List every change per repo in plain words ("add `.next/` and `.vercel/` to `.gitignore`", "stop tracking `.DS_Store` in 14 folders", "install Prettier 3 with the settings below and reformat 212 files"). Mark the ones that reach other people: untracking a file deletes it from every other clone on their next pull, and a reformat touches every file anyone else has open. Make nothing until they say yes. They may drop items.
6. **Apply.** One repo at a time, one group at a time, so a failure stops only that change. Ask once whether to work on a new branch per repo (suggest `codebase-maintenance`) or on the current branch; follow the repo's `AGENTS.md` if it says. Done when each change has succeeded or failed with its error.
7. **Verify.** Run what you set up: `format:check` passes, every new script exits 0 (or fails for a real reason you then report, not a setup mistake), the install still works from the lockfile, `git status --ignored` shows the files you meant to ignore as ignored, and the CI workflow passes `actionlint` if it's installed (otherwise say it's checked on its first run). A check that fails because of the code, not the setup, is a finding to report, not something to fix silently.
8. **Save** the answers (see below), then **report** per repo: changed, already fine, failed (and why), skipped, left out (uncommitted changes). For many repos, a table with one row per repo.

## Question bank

The recommendation is the default for a personal or small-team web project. Change it when the repo's situation says otherwise (a library published to npm, a team with its own conventions), and say why.

### 1. Ignored files

- **Does `.gitignore` cover the stack?** Compare it with the patterns in the reference for each tool the repo uses: dependencies, build output, framework caches, host folders, test and coverage output, logs, local env files. Propose only the lines it's missing, grouped under a comment per tool, rather than replacing the file with a template.
- **Are files tracked that the ignore rules now cover?** List them (`git ls-files -ci --exclude-standard`). Offer to stop tracking them with `git rm --cached`, which keeps the local copy. This goes in the confirm list with each path or folder named, and with the warning that the next pull deletes them from other clones.
- **Is anything tracked that looks like a secret?** A real `.env`, a `*.pem`, a key file. Don't just untrack it: it's still in history and must be treated as leaked. Stop here for that file and hand off to `secrets-scan` (see [Hand-offs](#hand-offs)).
- **OS and editor files (`.DS_Store`, `Thumbs.db`, `.idea/`, `*.swp`) in a global excludes file?** Asked once per machine, not per repo. Recommend a `~/.config/git/ignore` holding them, so no repo needs them; still add `.DS_Store` to a repo that has ever committed one, since other contributors may not have the global file. Show `git config --global core.excludesFile` first.

### 2. Formatting

- **Which formatter?** Keep one the repo already uses (Prettier, Biome, `ruff format`, `gofmt`, `rustfmt`). For a JavaScript or TypeScript repo with none, recommend Prettier. Never add a second formatter beside an existing one.
- **Which settings?** Infer them from the code as it is (quote style, semicolons, trailing commas, indent, line width) so the reformat diff stays small, show the inferred config, and ask. With a saved answer, use that instead and say how far the repo is from it. Write the settings explicitly in the config file, so a Prettier upgrade that changes a default doesn't reformat the repo.
- **What to leave alone?** A `.prettierignore` (or the formatter's equivalent) for generated code, vendored code, lockfiles and anything the repo's `AGENTS.md` says not to edit.
- **`format` and `format:check` scripts?** Recommend both: `format` to write, `format:check` for CI and for the agent to run before a commit.
- **Reformat the whole repo now?** Recommend yes, as its own commit with nothing else in it, then that commit's hash added to `.git-blame-ignore-revs` in a second commit so `git blame` skips it. This is the one place the skill offers to commit, because mixing the reformat into any other change makes that change unreadable.
- **ESLint present?** Add `eslint-config-prettier` so the two don't fight over style. Leave the rest of the ESLint config alone.

### 3. Package manager and runtime

- **One package manager?** If there's more than one lockfile, ask which the person uses (check which one CI and the host install with), and offer to delete the others. Recommend setting `packageManager` in `package.json` to the exact version in use, so Corepack and hosts pick the same one.
- **Runtime version pinned?** For Node, an `.nvmrc` (or `.node-version`) and an `engines.node` range. Pick the version from what CI and the host already run, not the newest: read `setup-node` in the workflows and the host's setting (`vercel.json`, the project's Node setting, `netlify.toml`), and ask when they disagree or nothing says. For Python, `.python-version` and `requires-python`.
- **Lockfile committed?** Recommend yes for an app; for a published library, ask.

### 4. Scripts and CI

- **Lint, typecheck and test scripts?** Add a script only when its tool is already in the project or the stack clearly calls for it: `typecheck` (`tsc --noEmit`) for a TypeScript project without one; `lint` when a linter config exists but no script runs it. When there are no tests, say so; don't install a test framework or invent tests unless asked.
- **A CI workflow that runs them?** Only when the repo is on GitHub (or say which host's CI you'd write for and ask). Offer `.github/workflows/ci.yml` running on pull requests and pushes to the default branch: install from the lockfile, then `format:check`, `lint`, `typecheck`, `test` and `build`, whichever exist. Use the pinned runtime version, `permissions: contents: read`, and third-party actions pinned to a full commit SHA with the version in a comment (the same rule `github-maintenance` applies). If a workflow already exists, show which of the scripts it misses instead of writing a second one. Tell the person that once it has run on the default branch, `github-maintenance` can make it a required check.

### 5. Environment

- **A `.env.example`?** When the code reads environment variables and there's no example file, list them by searching the code (`process.env.`, `import.meta.env.`, `os.environ`, `env::var`, framework config) and write each name with an empty value and a one-line comment on what it's for and where to get it. Never copy a value from a real `.env`, even one that looks harmless.
- **Ignore rules for env files?** `.env*` ignored with `!.env.example` re-included, checked with `git check-ignore -v`.

### 6. Editor and git attributes

- **`.editorconfig`?** Recommend one that matches the formatter's settings (indent, final newline, trimmed whitespace, charset), so editors without the formatter still agree.
- **`.gitattributes`?** Recommend `* text=auto eol=lf` so line endings don't flip between machines, plus `linguist-generated` for generated folders so GitHub collapses them in diffs. Leave an existing file's rules in place and only add.

### 7. README basics

- **Does the README say what the project is and how to run it?** Check for: one line on what it is, how to install, how to run it locally (including copying `.env.example`), how to run the checks, and how it deploys if it does. Offer to add only the missing parts, drafted from the scan, for the person to edit. Never overwrite what's there, and never state something the scan didn't confirm.

The license, `SECURITY.md`, description and topics are GitHub questions; `github-maintenance` asks them.

## Hand-offs

Some things this skill finds belong to another skill. Name them in the report and offer to run that skill next; don't do their job here.

- **A secret in the repo or its history** → `secrets-scan`. It's leaked whether or not it's untracked now: rotate it first.
- **Dependencies nothing imports, files nothing uses** → `prune`.
- **Known vulnerabilities in dependencies** → `dependency-audit`.
- **No `AGENTS.md`, or Claude Code settings without a format-on-edit hook** → `agents-md`. Once a formatter exists, `agents-md` can hook it.
- **GitHub settings, Dependabot, required checks, the license** → `github-maintenance`.

## Saved answers

Save to `~/.claude/codebase-maintenance/answers.json` so the next run can skip what's settled. Keep it outside any repo, since it covers all of them. Store, for each question, the answer and the date (the formatter and its settings, the package manager, how runtime versions are chosen, whether to work on a branch), plus any per-repo exceptions the person gave ("no CI in `scratch`", "`letters` uses tabs"). Never store env values or file contents.

On a later run, a question with a saved answer is asked again only when:

- a repo has **drifted** from the answer (a second lockfile appeared, the formatter config changed): show the drift and ask whether to fix it or change the answer, or
- the repo is new since the last run, in which case apply the saved answers in the confirm step rather than asking each question again.

Questions with no saved answer (new ones added to this skill since the last run) are asked as normal.

## Finish

Report as in step 8, then name anything you couldn't check or change and why (a dirty working tree, an install that failed, a check that fails on the code itself). List the files you wrote per repo. Apart from the reformat commits, leave committing to the person, and never push. If any repo is on GitHub, suggest running `github-maintenance` next.
