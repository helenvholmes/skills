# skills

A Claude Code plugin (`helenvholmes`). Each skill is a folder in `skills/` with a `SKILL.md`, plus any `references/`, `assets/` and `scripts/` it reads.

## Conventions

- **Adding, renaming or splitting a skill:** in the same change, list it in the README's tables and in `.claude-plugin/plugin.json` (description and keywords). Update the description in `.claude-plugin/marketplace.json` when the plugin's scope changes.
- **Adding a skill:** bump the minor `version` in `.claude-plugin/plugin.json` (0.6.0 → 0.7.0) in the same change.
- **A skill that checks a site:** before adding one, read the README's Install section. It says how to register the skill in `skills/audit/SKILL.md` (table, run order, picker) or under its parent skill.
- **Shared opinions** live once in `skills/audit/references/principles.md`, and the check skills read it from `../audit/references/principles.md`. To change a rule that several skills share, edit it there and have the skills point to it.
- **Adapted from someone else's skill:** add their license notice to `THIRD_PARTY_NOTICES.md`.
- **Commits:** the subject is a plain imperative sentence ("Add a typesetting check"), and the body says why. Pushing straight to `main` is fine; a branch and PR isn't required.

## Gotchas

- Wrap a `SKILL.md` `description` in double quotes if it contains `: `. Unquoted, YAML reads it as a nested mapping and the installer skips the skill.
