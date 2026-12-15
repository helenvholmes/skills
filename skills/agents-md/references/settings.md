# Claude Code settings for a project

Reference for the settings step of `agents-md`. Check the current Claude Code settings docs if a rule here doesn't behave as described: the syntax changes between releases.

## Where settings live

| File | Who it's for | In git |
|---|---|---|
| `.claude/settings.json` | Everyone on the project | Committed |
| `.claude/settings.local.json` | One person on this machine | Ignored (Claude Code adds it to `.gitignore`) |
| `~/.claude/settings.json` | One person, every project | Not in the repo |

More specific files win: local over shared over user. Put what the project needs in the shared file; put one person's taste (a model, an extra allowed tool) in their local or user file.

## Permissions

```json
{
  "permissions": {
    "allow": [
      "Bash(npm run test:*)",
      "Bash(npm run lint)",
      "Bash(npm run typecheck)",
      "Bash(npm run build)"
    ],
    "deny": [
      "Read(./.env)",
      "Read(./.env.local)",
      "Read(./.env.*.local)",
      "Read(./.env.production)",
      "Read(./secrets/**)",
      "Read(**/*.pem)"
    ]
  }
}
```

- `Bash(cmd)` matches that exact command; `Bash(cmd:*)` matches it followed by anything. Use the prefix form only where the extra arguments are harmless (a test filter), and the exact form otherwise.
- `deny` wins over `allow`. A deny on `Read` also covers the agent's other file-reading tools.
- `ask` takes the same rules and always prompts, for commands worth allowing but not silently (`git push`, a deploy script).
- Match the project's package manager (`pnpm`, `yarn`, `bun`, `uv run`, `cargo`, `make`) and its real script names from the scan.
- Deny the env files by name, as above, rather than `.env.*`: the pattern also catches `.env.example`, which the agent should be able to read, and an `allow` can't undo a deny. Add any other env files the scan found.

## Format-on-edit hook

Runs the formatter on each file the agent writes, so formatting needs no instruction in `AGENTS.md`.

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|MultiEdit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "jq -r '.tool_input.file_path' | xargs npx prettier --write --ignore-unknown"
          }
        ]
      }
    ]
  }
}
```

- The hook gets the tool call as JSON on stdin; `.tool_input.file_path` is the edited file.
- Swap in the project's formatter: `npx biome format --write`, `ruff format`, `gofmt -w`, `rustfmt`. Pass the flag that skips files it doesn't handle (`--ignore-unknown` for Prettier) so editing a Markdown or image file doesn't fail.
- It needs `jq`. Check `command -v jq`; if it's missing, say so rather than writing a hook that fails on every edit.
- `$CLAUDE_PROJECT_DIR` holds the project root, for hooks that call a script in the repo (`"$CLAUDE_PROJECT_DIR"/scripts/format.sh`).
- Keep hooks fast: this runs after every edit. Tests and full lint belong in "Before you commit" in `AGENTS.md`, not here.

## Merging into an existing file

Add to the arrays already there rather than replacing them, keep entries the person added by hand, and drop only ones they agree are stale.
