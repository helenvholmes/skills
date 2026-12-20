---
name: github-maintenance
description: "Walk through a GitHub repo's maintenance and due-diligence settings, for one repo or every repo someone owns: deleting branches after merge, merge methods, protecting main, Dependabot, secret and code scanning, Actions permissions, who and what has access, repo hygiene and local git defaults. Reads the current state first, asks only about what isn't already set the way they want, changes only what they approve, and saves the answers so the next run asks only about what's new or has drifted. Use when someone asks to tidy, maintain, harden or set up a GitHub repo, asks whether to delete merged branches, protect main or turn on Dependabot, or wants to review who and what can reach their repos."
---

# GitHub maintenance

Take someone through the settings a GitHub repo should have on purpose rather than by default, then make the changes they pick. Every question shows what the repo is set to now and what you recommend, so the person decides; they don't have to look anything up.

The commands to read and change each setting are in [`references/github-api.md`](references/github-api.md). Read it before step 2.

## What it needs

- `gh`, signed in (`gh auth status`). Changing settings needs admin on the repo; a few reads (security settings, secrets, webhooks) also need admin and come back 404 without it. Record those as "can't read" rather than "off".
- A git checkout for the local-branch and local-git questions. The rest works from the API alone.

## Steps

1. **Scope.** Ask: this repo only, or every repo they own? For every repo, list them with `gh repo list` and leave out archived repos and forks unless they say otherwise. Then look for saved answers in `~/.claude/github-maintenance/answers.json` (see [Saved answers](#saved-answers)). Done when you have the list of repos and know whether saved answers exist.
2. **Read.** For each repo, read every setting in the [question bank](#question-bank) using the reference file. Read; change nothing yet. Done when every question has a current value per repo, or "can't read" with the reason.
3. **Ask.** Go through the question bank one group at a time, in order. In each group:
   - Skip a question when every repo is already set the way the saved answer (or your recommendation, on a first run with no answers) says, and say in one line that it's already done.
   - Ask the rest together, numbered, each with the current value (per repo when they differ), your recommendation, and the one-line reason. The person can answer "yes to all", answer some, or skip.
   - Skip a whole group when the person says to.

   Done when every group has been asked or skipped.
4. **Confirm.** List every change you'll make, per repo, in plain words ("turn on automatic deletion of head branches", "create a ruleset protecting `main`: no force-pushes, no deletion, pull request required, admins can bypass"). Mark the ones that can't be undone (removing a deploy key, webhook, collaborator or secret; deleting branches; archiving). Make nothing until they say yes. They may drop items.
5. **Apply.** Make the approved changes one at a time, so one failure doesn't stop the rest. Done when each change has succeeded or failed with its error.
6. **Verify.** Read every changed setting back and compare it with what was asked. A write that returned success but reads back unchanged is a failure (some settings silently need a paid plan or a public repo).
7. **Save** the answers (see below), then **report** per repo: changed, already fine, failed (and why), skipped. For many repos, a table with one row per repo.

## Question bank

The recommendation is the default for a personal or small-team repo. Change it when the repo's situation says otherwise (an organisation's rules, a public library with outside contributors), and say why.

### 1. Branches and merging

- **Delete head branches automatically after a pull request merges?** Recommend yes. The branch can be restored from the closed pull request.
- **Clean up branches already left behind?** Remote branches whose pull request merged or closed, and local branches whose upstream is gone. List them first; this is a deletion, so it goes in the confirm list with each branch named. Skip any branch with an open pull request.
- **Which merge methods?** Squash, merge commit, rebase, or a mix. Recommend squash only, unless the recent history shows they use another (`git log --oneline -30 main`). Ask what they use rather than guessing when the history is mixed.
- **If squash is allowed: default the commit message to the pull request's title and description?** Recommend yes; the default ("commit or PR title" plus the list of commits) produces messages like "Fix typo (#12)" with a pile of WIP lines.
- **Allow auto-merge?** Recommend yes when the repo has required checks; it's useless without them.
- **Always suggest updating pull request branches?** Recommend yes.

### 2. Protecting the default branch

Check both rulesets and classic branch protection before asking: a repo may already have either. Prefer a ruleset for anything new, and don't create one that duplicates existing protection.

- **Block force-pushes to and deletion of the default branch?** Recommend yes, always.
- **Require a pull request to change it?** Recommend yes for a shared repo. For a solo repo, ask: it stops direct pushes, which some people want and some don't. If yes, add the repository admin role as a bypass actor so they can still push in an emergency.
- **Require approving reviews?** Recommend no for a solo maintainer and say why: GitHub won't let you approve your own pull request, so this blocks every merge unless you bypass it. For a team, recommend one.
- **Require status checks to pass?** Only offer checks that have actually run on recent commits to the default branch (read them from the check runs), and name them. A required check that never reports blocks every merge. If no checks run at all, say so and offer [`codebase-maintenance`](../codebase-maintenance/SKILL.md), which adds a CI workflow; ask this question again once it has run on the default branch. Ask too whether the branch must be up to date with the default branch first; recommend no unless they've been bitten by a merge that broke main.
- **Require linear history? Signed commits?** Recommend linear history only if they squash or rebase exclusively. Signed commits only if they already sign (see group 7); otherwise it blocks their own pushes.

### 3. Security

- **Dependabot alerts on?** Recommend yes.
- **Dependabot security updates (automatic pull requests for vulnerable dependencies)?** Recommend yes.
- **Dependabot version updates?** This writes `.github/dependabot.yml` and commits it, so it goes in the confirm list as a file change. Ask which ecosystems (detect them from the lockfiles and manifests, plus `github-actions` if there are workflows), how often (recommend weekly), and whether to group minor and patch updates into one pull request (recommend yes, to keep the noise down). If the file exists, show what it covers and what it misses instead.
- **Secret scanning and push protection on?** Recommend yes for both. Free on public repos; on private repos they may need a paid plan, and the read-back will show it.
- **Code scanning with CodeQL default setup?** Recommend yes for public repos with code in a supported language. For private repos it needs a paid plan; say so instead of trying.
- **Private vulnerability reporting, and a `SECURITY.md`?** Recommend both for public repos: reporting gives people a private route, and `SECURITY.md` tells them it exists. Draft a short `SECURITY.md` for them to edit if it's missing.

### 4. GitHub Actions

Skip this group when the repo has no workflows (`.github/workflows/` is empty or missing), but still recommend the read-only default token, since it protects workflows added later.

- **Default `GITHUB_TOKEN` permissions read-only?** Recommend yes. Workflows that need more can ask in their own `permissions:` block. Check the workflows first: any that write (push, comment, release) without a `permissions:` block will break, so name them and offer to add the block.
- **Let Actions create or approve pull requests?** Recommend no, unless a workflow they rely on opens pull requests (a release bot, for example).
- **Approval before workflows run on pull requests from forks?** For public repos, recommend requiring approval for all outside contributors, or at least first-time contributors.
- **Which actions may run, and pin to commit SHAs?** Recommend pinning third-party actions to a full commit SHA with the version in a comment; offer to rewrite the workflows to do it. Restricting to GitHub-owned and selected actions suits stricter repos; ask.
- **Artifact and log retention:** keep the 90-day default, or shorten? Recommend shorter (30 days or less) for private repos where storage counts against the plan.

### 5. Access

Every item here is a list, not a switch. Show each entry with what you can tell about it (last used, created, permissions), recommend keep or remove, and let the person decide one by one. Removals are irreversible and go in the confirm list by name.

- **Collaborators and pending invitations:** is each still needed, at that permission level?
- **Deploy keys:** each one's title, read-only or write, last used. Recommend removing any never used or unused for a year.
- **Webhooks:** each one's URL host, events and last delivery status. A webhook failing every delivery is usually dead.
- **GitHub Apps installed with access to the repo:** which ones, and whether they have all repos or selected ones. Recommend selected repos over all.
- **Actions secrets and variables:** names and last update. Search the workflows for each name; a secret no workflow mentions is a candidate for removal. Never read or print a secret's value (the API doesn't return it anyway).

### 6. Repo hygiene

- **Description, topics and homepage set?** Offer a description drafted from the README for them to edit.
- **License, README and `.gitignore` present?** Use the community profile. For a missing license, ask which one; never pick a license for them. This only checks the files exist: what goes in `.gitignore` and the README belongs to [`codebase-maintenance`](../codebase-maintenance/SKILL.md), so when either is missing or thin, offer to run it.
- **Features they don't use turned off?** Wiki, Projects and Discussions, when the repo shows no use of them (an empty wiki, no projects, no discussions). Issues stay on unless they say otherwise.
- **`CODEOWNERS`, and issue and pull request templates?** Recommend `CODEOWNERS` only for team repos. Templates only if the repo gets issues or pull requests from other people.
- **Stale issues and pull requests:** list open ones with no activity in six months. Ask, per item or as a batch, whether to close, label or leave them. Closing posts nothing unless they ask for a comment, and the comment's text is theirs to approve.
- **Labels:** if the repo still has GitHub's default set and uses none of them, offer to remove the unused ones. Otherwise leave labels alone.

### 7. Local git defaults

These are set once per machine in the global git config, not per repo. Ask them once, even across many repos, and show the current values first.

- **`fetch.prune = true`?** Recommend yes: deleted remote branches disappear locally on the next fetch.
- **`pull.rebase`:** true, false, or unset? Ask what they want; there's no right answer, but unset means git warns on every divergent pull.
- **`init.defaultBranch = main`?** Recommend yes.
- **Sign commits with an SSH key?** If they want to: `gpg.format ssh`, `user.signingkey` pointing at their public key, `commit.gpgsign true`, and the key added to GitHub as a signing key. Only the last step touches GitHub.

### 8. Lifecycle

- **Tag releases?** If the repo has tags but no GitHub releases, or releases without notes, offer GitHub's generated release notes. A hand-kept changelog only if they want one.
- **Archive repos no longer maintained?** Only when the scope is every repo. List repos with no push in over a year, newest first. Archiving makes the repo read-only and can be undone in settings; say so. Never change a repo's visibility or delete one as part of this skill.

## Saved answers

Save to `~/.claude/github-maintenance/answers.json` so the next run can skip what's settled. Keep it outside any repo, since it covers all of them. Store, for each question, the answer and the date, plus any per-repo exceptions the person gave ("no ruleset on `scratch`"). Store answers only, never tokens, secret names or key fingerprints.

On a later run, a question with a saved answer is asked again only when:

- a repo has **drifted** from the answer (someone turned something back off): show the drift and ask whether to re-apply or change the answer, or
- the repo is new since the last run, in which case apply the saved answers in the confirm step rather than asking each question again.

Questions with no saved answer (new ones added to this skill since the last run) are asked as normal.

## Finish

Report as in step 7, then name anything you couldn't check or change and why (no admin rights, a paid plan needed, an API that refused). Leave committing any files you wrote (`dependabot.yml`, `SECURITY.md`, workflow pins) to the person, and say which files they are.
