# Reading and changing GitHub settings

Reference for `github-maintenance`. Every command uses `gh api`; `R` stands for `owner/repo`. GitHub's API changes: if a field below is missing from a response, check the current REST docs rather than assuming the setting is off.

Reads that need admin come back 404 without it. Treat a 404 as "can't read", never as "off".

## Repo settings (groups 1 and 6)

One read covers most of groups 1 and 6:

```bash
gh api repos/$R --jq '{delete_branch_on_merge, allow_squash_merge, allow_merge_commit,
  allow_rebase_merge, allow_auto_merge, allow_update_branch, squash_merge_commit_title,
  squash_merge_commit_message, has_wiki, has_projects, has_discussions, has_issues,
  description, homepage, topics, archived, fork, visibility, default_branch, pushed_at,
  security_and_analysis}'
```

Change any of them with a `PATCH` on the same path:

```bash
gh api -X PATCH repos/$R -F delete_branch_on_merge=true
gh api -X PATCH repos/$R -F allow_merge_commit=false -F allow_rebase_merge=false
gh api -X PATCH repos/$R -f squash_merge_commit_title=PR_TITLE -f squash_merge_commit_message=PR_BODY
gh api -X PATCH repos/$R -F has_wiki=false
gh api -X PUT repos/$R/topics -f 'names[]=design' -f 'names[]=tools'
```

`-F` sends booleans and numbers as their type; `-f` sends strings. Squash title values: `PR_TITLE`, `COMMIT_OR_PR_TITLE`. Squash message values: `PR_BODY`, `COMMIT_MESSAGES`, `BLANK`. GitHub refuses to turn off every merge method; keep at least one.

List repos for the every-repo scope:

```bash
gh repo list --limit 1000 --json nameWithOwner,isArchived,isFork,pushedAt,visibility
```

## Branches (group 1)

Remote branches, and which have an open pull request:

```bash
gh api repos/$R/branches --paginate --jq '.[].name'
gh pr list -R $R --state open --json headRefName --jq '.[].headRefName'
gh pr list -R $R --state all --head <branch> --json number,state,mergedAt
```

A squash-merged branch never shows in `git branch --merged`, so judge a remote branch by its pull request's state, not by git ancestry. Delete one with `gh api -X DELETE repos/$R/git/refs/heads/<branch>`.

Local branches whose upstream is gone (after `git fetch --prune`):

```bash
git for-each-ref --format '%(refname:short) %(upstream:track)' refs/heads | awk '$2 == "[gone]" {print $1}'
```

Delete each with `git branch -D`, which is needed for squash-merged branches; that's why each is named in the confirm list first.

## Protecting the default branch (group 2)

Read what's already there, both kinds, and what applies to the branch in effect:

```bash
gh api repos/$R/rulesets --jq '.[] | {id, name, target, enforcement}'
gh api repos/$R/rulesets/<id>
gh api repos/$R/branches/<default>/protection        # classic; 404 means none
gh api repos/$R/rules/branches/<default>             # every rule in effect
```

Checks that have actually run on the default branch, the only ones safe to require:

```bash
gh api repos/$R/commits/<default>/check-runs --jq '[.check_runs[].name] | unique'
```

Create a ruleset by sending JSON. Include only the rules the person said yes to:

```bash
gh api -X POST repos/$R/rulesets --input - <<'EOF'
{
  "name": "Protect default branch",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "bypass_actors": [
    { "actor_id": 5, "actor_type": "RepositoryRole", "bypass_mode": "always" }
  ],
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    { "type": "pull_request", "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": false,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": false } },
    { "type": "required_status_checks", "parameters": {
        "strict_required_status_checks_policy": false,
        "required_status_checks": [ { "context": "test" } ] } },
    { "type": "required_linear_history" },
    { "type": "required_signatures" }
  ]
}
EOF
```

`actor_id: 5` with `RepositoryRole` is the admin role, so the owner can bypass. `strict_required_status_checks_policy: true` means the branch must be up to date first. To change an existing ruleset, `PUT repos/$R/rulesets/<id>` with the whole object.

## Security (group 3)

| Setting | Read | Turn on |
|---|---|---|
| Dependabot alerts | `gh api -i repos/$R/vulnerability-alerts` (204 on, 404 off) | `gh api -X PUT repos/$R/vulnerability-alerts` |
| Dependabot security updates | `gh api repos/$R/automated-security-fixes` → `enabled` | `gh api -X PUT repos/$R/automated-security-fixes` |
| Private vulnerability reporting | `gh api repos/$R/private-vulnerability-reporting` → `enabled` | `gh api -X PUT repos/$R/private-vulnerability-reporting` |
| CodeQL default setup | `gh api repos/$R/code-scanning/default-setup` → `state` | `gh api -X PATCH repos/$R/code-scanning/default-setup -f state=configured` |
| Secret scanning, push protection | `security_and_analysis` in the repo read | see below |

Dependabot alerts must be on before security updates can be.

```bash
gh api -X PATCH repos/$R --input - <<'EOF'
{ "security_and_analysis": {
    "secret_scanning": { "status": "enabled" },
    "secret_scanning_push_protection": { "status": "enabled" } } }
EOF
```

A `dependabot.yml` for version updates, grouped and weekly, with one entry per ecosystem found:

```yaml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
    groups:
      minor-and-patch:
        update-types: [minor, patch]
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
    groups:
      actions:
        patterns: ["*"]
```

## GitHub Actions (group 4)

| Setting | Read | Change |
|---|---|---|
| Default token, PR approval | `gh api repos/$R/actions/permissions/workflow` | `gh api -X PUT repos/$R/actions/permissions/workflow -f default_workflow_permissions=read -F can_approve_pull_request_reviews=false` |
| Allowed actions, SHA pinning | `gh api repos/$R/actions/permissions` → `allowed_actions`, `sha_pinning_required` | `gh api -X PUT repos/$R/actions/permissions -F enabled=true -f allowed_actions=all -F sha_pinning_required=true` |
| Fork pull request approval | `gh api repos/$R/actions/permissions/fork-pr-contributor-approval` | `gh api -X PUT repos/$R/actions/permissions/fork-pr-contributor-approval -f approval_policy=all_external_contributors` |
| Artifact and log retention | `gh api repos/$R/actions/permissions/artifact-and-log-retention` → `days` | `gh api -X PUT repos/$R/actions/permissions/artifact-and-log-retention -F days=30` |

`approval_policy` values: `first_time_contributors_new_to_github`, `first_time_contributors`, `all_external_contributors`. Turning on `sha_pinning_required` fails every workflow that still uses a tag, so pin the workflows first.

To pin an action, resolve its tag to a commit and keep the tag in a comment:

```bash
gh api repos/actions/checkout/commits/v4 --jq .sha
# uses: actions/checkout@<sha> # v4
```

A tag can point at an annotated tag object; `commits/<tag>` resolves it to the commit either way.

## Access (group 5)

```bash
gh api repos/$R/collaborators --jq '.[] | {login, role_name}'
gh api repos/$R/invitations --jq '.[] | {id, invitee: .invitee.login, created_at}'
gh api repos/$R/keys --jq '.[] | {id, title, read_only, created_at, last_used}'
gh api repos/$R/hooks --jq '.[] | {id, events, url: .config.url, active}'
gh api repos/$R/hooks/<id>/deliveries --jq '.[0:5][] | {status_code, delivered_at}'
gh api repos/$R/actions/secrets --jq '.secrets[] | {name, updated_at}'
gh api repos/$R/actions/variables --jq '.variables[] | {name, updated_at}'
gh api repos/$R/environments --jq '.environments[].name'
gh api user/installations --jq '.installations[] | {id, app: .app_slug, repository_selection}'
```

Show only the host of a webhook URL: the path or query can carry a token. Environments have their own secrets (`repos/$R/environments/<name>/secrets`); check them too.

Removing: `DELETE repos/$R/collaborators/<login>`, `DELETE repos/$R/invitations/<id>`, `DELETE repos/$R/keys/<id>`, `DELETE repos/$R/hooks/<id>`, `DELETE repos/$R/actions/secrets/<name>`. An app's repository access is changed by the person in the app's settings on GitHub; give them the link (`https://github.com/settings/installations/<id>`) rather than changing it.

## Hygiene (group 6)

```bash
gh api repos/$R/community/profile --jq '{health_percentage, files: (.files | map_values(. != null))}'
gh issue list -R $R --state open --search "updated:<$(date -v-6m +%Y-%m-%d)" --json number,title,updatedAt
gh pr list -R $R --state open --search "updated:<$(date -v-6m +%Y-%m-%d)" --json number,title,updatedAt
gh label list -R $R --json name,description
gh search issues --repo $R --label "<label>" --json number --jq length
```

`date -v-6m` is macOS; on Linux use `date -d '6 months ago' +%Y-%m-%d`.

## Local git (group 7)

```bash
git config --global --get fetch.prune
git config --global --get pull.rebase
git config --global --get init.defaultBranch
git config --global --get gpg.format; git config --global --get commit.gpgsign
git config --global fetch.prune true
```

SSH signing, once they've chosen a key:

```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
gh ssh-key add ~/.ssh/id_ed25519.pub --type signing --title "<machine> signing"
```

`gh ssh-key add --type signing` needs the `admin:ssh_signing_key` scope; if it's missing, have them run `gh auth refresh -s admin:ssh_signing_key` themselves, since it opens a browser sign-in.

## Lifecycle (group 8)

```bash
gh release list -R $R --limit 5
git ls-remote --tags origin | tail -5
gh release create <tag> -R $R --generate-notes
gh api -X PATCH repos/$R -F archived=true
```
