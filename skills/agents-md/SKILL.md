---
name: agents-md
description: "Set up or review a project's AGENTS.md and the Claude Code settings beside it: reads the repo first, asks only what the repo can't tell, then writes AGENTS.md (with CLAUDE.md importing it) and a shared .claude/settings.json with a permission allowlist for the project's own commands, deny rules for secrets and a format-on-edit hook. Use when someone asks to set up, write or add an AGENTS.md or CLAUDE.md, make a repo agent-ready, cut down permission prompts for a project, or review, audit or prune an AGENTS.md or CLAUDE.md that already exists."
---

# AGENTS.md

Give a project the two things an agent working in it needs: an `AGENTS.md` that says what the repo can't say for itself, and a `.claude/settings.json` that lets the agent run the project's own commands without asking and keeps it out of secrets.

Two branches. If the project has no `AGENTS.md` or `CLAUDE.md`, **set up**. If it has one, **review** it, then carry on to settings. Say which branch you're on.

## What earns a line

Every line of `AGENTS.md` loads into every session in the repo, so each one has to change what the agent does. Use this test on every line, in both branches:

- **Keep** what the agent can't find by looking: the unwritten convention, the reason behind a choice, the gotcha no config confesses ("the dev server needs `.env.local` copied from `.env.example` first", "never edit `src/generated/`, run `npm run codegen`"), the command that differs from the obvious one, what counts as done (which checks must pass before a commit).
- **Cut** what the repo already says: the directory tree, the dependency list, scripts that `package.json` spells out with their obvious meaning, the framework's own docs. A copy goes stale; the source doesn't.
- **Cut** no-ops, lines the agent already follows by default: "write clean code", "be careful", "follow best practices".
- **Phrase rules positively**: "use `pnpm`" rather than "don't use npm". Keep a prohibition only as a hard guardrail, paired with what to do instead.
- **Point, don't paste**: for material only some tasks need (the release process, the design system's rules), write one line naming the file and when to read it ("Before changing tokens, read `docs/tokens.md`"). The wording of that line decides whether the agent ever opens the file, so name the situation, not just the topic.

Aim for something a person can read in a minute. Longer is a sign that reference should move behind a pointer.

## Set up

1. **Scan.** Read what the repo says about itself before asking anything: `package.json` (or `pyproject.toml`, `Cargo.toml`, `Makefile`, `justfile`), lint, format and test config, CI workflows, `.env.example`, the README, any `CONTRIBUTING.md`, `.cursorrules` or `.github/copilot-instructions.md`, and the last 30 commits (`git log --oneline -30`) for message style and branch habits. Note the commands to build, test, lint, format and run, and which ones CI runs. Done when you can name each of those commands or know it doesn't exist.
2. **Ask.** Ask only what the scan couldn't answer, one question per message, and stop once the answers run dry. Draw from:
   - What does a new person get wrong in their first week here?
   - What must pass before a commit or pull request? Anything you check by hand?
   - Any files or folders the agent should leave alone (generated code, vendored code, migrations already run)?
   - Conventions you hold that the linter doesn't: naming, where new components go, commit messages, branch names?
   - Anything the agent should always ask before doing (deploys, database changes, publishing)?

   Skip any question the scan already answered, and say what you found instead so it can be corrected.
3. **Draft `AGENTS.md`** at the repo root, using the test above. A shape that usually fits, with empty sections left out:
   - one line on what the project is
   - **Commands**: only the ones that need saying
   - **Conventions**: the unwritten ones
   - **Gotchas**
   - **Before you commit**: what done means
   - **Ask first**: actions that need the person's yes

   Show the draft and change what they ask before writing it.
4. **Point `CLAUDE.md` at it.** Claude Code reads `CLAUDE.md`, other agents read `AGENTS.md`, so keep one source: a `CLAUDE.md` containing `@AGENTS.md` on its own line, plus anything only Claude needs below it. If a `CLAUDE.md` already exists with content, move that content into `AGENTS.md` (it's the same advice for any agent) unless it's Claude-specific.
5. **Settings.** Go to [Settings](#settings).

## Review

1. **Read** `AGENTS.md`, `CLAUDE.md` and anything they import or point to, then do the scan from set-up step 1 so you can check each line against the repo.
2. **Check every line** against the test above and against the repo, and sort what you find:
   - **Stale**: a command, path or script that no longer exists or has changed. Check each one by looking, not by guessing.
   - **Already said**: restates config, the README or the directory layout.
   - **No-op**: something the agent does anyway.
   - **Buried**: a long passage only some tasks need, better behind a one-line pointer.
   - **Duplicated**: the same rule in `AGENTS.md` and `CLAUDE.md`, or in two places in one file.
   - **Negative**: a "don't" with no "do".
   - **Missing**: a gotcha or check the scan turned up that the file doesn't mention (a CI step, a required env file, a generated folder).
   Done when every line has a verdict (keep, or one of the above), not just the ones that stood out.
3. **Report** the findings grouped by kind, each with the line, why, and the proposed change. Missing items become questions to the person, one at a time, as in set-up step 2.
4. **Change only what they pick.** If `CLAUDE.md` and `AGENTS.md` both carry real content, offer to merge into `AGENTS.md` with `@AGENTS.md` in `CLAUDE.md`.
5. **Settings.** Go to [Settings](#settings), reviewing any existing `.claude/settings.json` the same way: stale commands, rules broader than they need to be, secrets not denied.

## Settings

Read [`references/settings.md`](references/settings.md) for the file locations, rule syntax and hook shapes, then:

1. **Allow** the project's own commands the scan found (test, lint, format, typecheck, build, a dev server), so the agent runs them without a prompt. Allow each by name; keep anything that deploys, publishes, deletes data or pushes out of the allowlist.
2. **Deny** reading secrets: `.env` and its variants (but not `.env.example`), key files, credentials folders, whatever the scan found.
3. **Hook** a format-on-edit, if the project has a formatter, so edits come out formatted without a step in `AGENTS.md`. Use the project's own formatter and its config. If it has none, offer to set one up first with [`codebase-maintenance`](../codebase-maintenance/references/formatter.md), then hook it.
4. **Show** the whole `settings.json` and say what each entry does in a line, then write it once they agree. Shared settings go in `.claude/settings.json`, committed; anything personal to one person goes in `.claude/settings.local.json`, which stays out of git.
5. **Check** it: the JSON parses, and the formatter command in the hook runs on one file from the shell.

## Finish

Summarise what was written or changed, file by file. For set-up, end with the two or three lines in `AGENTS.md` that the repo couldn't have told an agent: they're the reason the file exists. Leave committing to the person.
