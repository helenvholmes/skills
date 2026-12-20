# Setting up a formatter

Reference for group 2 of `codebase-maintenance`. `agents-md` also reads it when a project has no formatter for its format-on-edit hook to run.

## Choose

- **Already has one** (a `.prettierrc*`, `prettier` key in `package.json`, `biome.json`, `[tool.ruff]`, a Go or Rust project): keep it. Only fill in what's missing below.
- **JavaScript or TypeScript with none:** Prettier.
- **Python with none:** `ruff format`, configured in `pyproject.toml`.
- **Go, Rust:** `gofmt` and `rustfmt` ship with the toolchain; add only the check step.

Never add a second formatter beside an existing one.

## Infer the settings from the code

The smallest reformat is the one that matches how the code already looks. Sample a dozen source files across the repo and count:

- quotes: single or double in JS/TS strings
- semicolons at line ends: present or not
- trailing commas in multi-line lists: present or not
- indent: two spaces, four, or tabs
- line width: the length most long lines stop under (80, 100, 120)

Where the code is mixed, take the majority and say it was mixed. Show the result as the config you'd write and let the person change it. Once they've answered, it's a saved answer: later repos get the same config, and the question becomes how far each repo is from it.

## Prettier

```bash
<pm> add -D -E prettier          # -E pins the exact version, so an upgrade is a deliberate change
```

`.prettierrc.json`, with every inferred setting written out even when it matches Prettier's default, so a future default change doesn't reformat the repo:

```json
{
  "singleQuote": true,
  "semi": false,
  "trailingComma": "all",
  "tabWidth": 2,
  "useTabs": false,
  "printWidth": 100
}
```

`.prettierignore`: Prettier already skips what `.gitignore` lists. Add only what's tracked but shouldn't be reformatted:

```gitignore
pnpm-lock.yaml
package-lock.json
src/generated/
vendor/
CHANGELOG.md
```

Scripts in `package.json`:

```json
"format": "prettier --write .",
"format:check": "prettier --check ."
```

Plugins only when the stack needs them: `prettier-plugin-astro` for Astro, `prettier-plugin-svelte` for Svelte, `prettier-plugin-tailwindcss` only if the person wants class sorting (it changes class order in every file, so ask).

With ESLint in the project: `<pm> add -D eslint-config-prettier` and add it last in the ESLint config (`prettier` in an `extends` list, or the imported config at the end of a flat config array) so it turns off ESLint's style rules.

## The reformat commit

1. Start from a clean working tree (step 2 of the skill already checked).
2. Commit the config, ignore file, scripts and dependency on their own: "Add Prettier".
3. Run `format`, check `git diff --stat`, run the build or tests if they exist, and commit only the formatting: "Format the codebase with Prettier". Nothing else goes in this commit.
4. Add that commit's full hash to `.git-blame-ignore-revs`, with a comment line above it naming the commit, and commit that: "Ignore the Prettier reformat in git blame". GitHub reads this file automatically; locally, `git config blame.ignoreRevsFile .git-blame-ignore-revs`.

If the repo has open pull requests or branches other people are working on, say that the reformat will conflict with each of them, and ask whether to do it now or after they land.

## Format on edit

Once a formatter exists, `agents-md` can add a Claude Code hook that runs it on every file the agent writes. Its shape is in [`../../agents-md/references/settings.md`](../../agents-md/references/settings.md).
