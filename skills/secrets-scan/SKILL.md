---
name: secrets-scan
description: "Search a website's repository and its git history for secrets — API keys, tokens and passwords, including known prefixes like sk-, ghp_ and AKIA — check .env files are ignored, and find anything secret bundled into code the browser downloads, then say which secrets need revoking, not just deleting. Use this whenever the user asks about leaked or exposed secrets, API keys or tokens in a repo, .env files, environment variables that reach the browser, a key committed by mistake, or before making a repository public."
---

# Secrets scan

A secret in a repository is exposed to everyone who can read it, and deleting it later doesn't take it back: git keeps every version. This check finds secrets in the files, the history and the browser bundle, and says what to revoke. Read `../audit/references/principles.md` first if it's there.

Never put a secret's value in a report, a chat message or a commit, even a dead one: name the file, the line and the commit instead.

## 1. The working tree and history

Search the working tree and the git history for keys, tokens and passwords (`git log -p` with patterns like `api[_-]?key`, `secret`, `token`, `password`, and known prefixes such as `sk-`, `ghp_`, `AKIA`). A dedicated scanner (`gitleaks`, `trufflehog`) finds more if it's installed; if not, say the search was by pattern.

## 2. What reaches the browser

Check `.env` files are ignored, and that nothing secret is in files bundled for the browser: anything prefixed for public use in the framework's env conventions (`NEXT_PUBLIC_`, `VITE_`, `PUBLIC_`) is visible to everyone. Build the site and search the output too, since a secret can be inlined by the build.

## 3. Revoke, don't just remove

A secret found in history is exposed even if it's since been deleted: it needs revoking at the service that issued it, not just removing. Rewriting history doesn't help a key someone has already copied. Tell the user which keys to revoke and where; revoking is theirs to do.

## 4. Report

Use the shape in `../audit/SKILL.md` when running inside an audit, under `Security`. A live secret in the repo, its history or the browser bundle is **serious**. An `.env` that isn't ignored but holds nothing secret yet is **moderate**. On its own, use the headings Serious, Moderate, Minor, Already good, Not checked.

Change nothing until the user picks, and never commit or push unless asked.
