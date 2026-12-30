# Contributing to AI Shield

Thanks for your interest in contributing. This project uses the **fork-and-branch** workflow.
Read this document in full before opening your first pull request.

## License agreement

AI Shield is licensed under the **GNU General Public License v3.0 or later**. By submitting a
contribution you agree that your work is licensed under the same terms. Do not submit code you
do not have the right to relicense, and do not add dependencies under GPL-incompatible terms.

## One-time setup

1. Fork `anon-legion/ai-shield` on GitHub.
2. Clone **your fork** and add the original repository as `upstream`:

   ```bash
   git clone git@github.com:<your-username>/ai-shield.git
   cd ai-shield
   git remote add upstream git@github.com:anon-legion/ai-shield.git
   ```

3. Install [mise](https://mise.jdx.dev/getting-started.html), then the toolchain and
   dependencies. mise provides the Bun and Node versions pinned in `mise.toml`:

   ```bash
   mise install
   mise run install
   ```

   This uses **Bun**, not npm. The `postinstall` script runs `wxt prepare`, which generates
   `.wxt/`. Nothing typechecks without it.

## Branch model

| Branch | Purpose |
| --- | --- |
| `dev` | Integration branch. **The only branch contributors open PRs against.** |
| `staging` | Release candidate under user acceptance testing (UAT). Maintainers only. |
| `main` | Released code. A merge here submits to the stores. Maintainers only. |
| `<type>/<name>` | Your work. |

These branches in your fork are **mirrors of upstream**. Never commit to them directly, and never
open a PR against `staging` or `main` — those are updated only by promotion (see
[Releases and promotion](#releases-and-promotion)).

## Staying in sync

Before starting any work, fast-forward your local `dev` to match upstream exactly:

```bash
git fetch upstream
git switch dev
git merge --ff-only upstream/dev
git push origin dev
```

Use `--ff-only`. It is what keeps "identical to upstream" true: if your branch has diverged,
the merge **fails loudly** instead of silently creating a merge commit. If it does fail, you
have local commits that do not belong on `dev` — move them to a feature branch, then reset:

```bash
git switch -c fix/my-stray-work        # rescue the commits first
git switch dev
git reset --hard upstream/dev
```

## Branch naming

Branches are named `<type>/<short-kebab-name>`:

| Type | Use for |
| --- | --- |
| `feat` | New functionality |
| `fix` | Bug fixes |
| `chore` | Tooling, dependencies, maintenance |
| `docs` | Documentation only |
| `refactor` | Behaviour-preserving restructuring |
| `test` | Tests only |
| `ci` | GitHub Actions and other CI configuration |

Examples: `feat/filter-whitelist`, `fix/redaction-collision`, `chore/update-deps`.

Work produced with an AI agent takes an additional `agent/` prefix — see
[AI-assisted contributions](#ai-assisted-contributions):

```
agent/feat/redact-pdf
agent/test/update-unit-tests
```

## Workflow

1. **Branch from an up-to-date `dev`:**

   ```bash
   git switch dev
   git switch -c feat/my-change
   ```

2. **Do the work.** `bun run dev` (Chrome) or `bun run dev:firefox` opens a browser with the
   extension loaded and reloads it as you edit. Commit in logical units with clear messages.

3. **Update your local `dev`, then rebase onto it.** Always rebase onto your local `dev`, not
   onto `upstream/dev` directly — which is why `dev` must be kept identical to upstream. If it
   has fallen behind, fast-forward it first ([Staying in sync](#staying-in-sync)):

   ```bash
   git fetch upstream
   git switch dev
   git merge --ff-only upstream/dev     # skip if already current
   git push origin dev                  # keep your fork's dev in step too
   ```

   Then rebase your feature branch onto it. Rebase — never merge `dev` into your branch:

   ```bash
   git switch feat/my-change
   git rebase dev
   ```

4. **Run the checks** (see below). Fix anything that fails.

5. **Push to your fork:**

   ```bash
   git push -u origin feat/my-change
   ```

   Rebasing rewrites history, so a branch you have already pushed will be rejected on the next
   push. Force it — with the lease:

   ```bash
   git push --force-with-lease origin feat/my-change
   ```

   Use `--force-with-lease`, never a bare `--force`. The lease aborts the push if the remote
   moved since you last fetched, so you cannot silently destroy someone else's work.

6. **Open a pull request** from your fork's branch to the **`dev`** branch of
   `anon-legion/ai-shield`. Fill in the PR template honestly.

## Before you push

Run these in order, from the repository root:

```bash
mise run fmt         # auto-fix lint issues, format, organize imports
mise run lint        # what CI enforces: lint, format, import order
mise run typecheck   # svelte-check, NOT tsc
mise run test        # unit tests
mise run build       # Chrome and Firefox builds, Mozilla's add-on linter
mise run audit       # known vulnerabilities in dependencies
mise run fallow      # dead code, complexity, duplication
```

CI runs the same tasks on every PR and will block a merge if any of them fail. If you changed
entrypoints or `wxt.config.ts`, run `bunx wxt prepare` first.

Do not hand-edit the generated `.wxt/` and `.output/` directories.

## Code style

[Biome](https://biomejs.dev) enforces the style in `biome.json`: its recommended rules plus the
conventions of this codebase. `mise run lint` fails on any violation. The ones to know:

- Tabs, single quotes, sorted imports.
- Interfaces start with `I` (`IRedaction`); type aliases do not.
- Files are `camelCase.ts`, Svelte components `PascalCase.svelte`.
- Named exports only. WXT entrypoints and config files are the exception.
- `as const` objects, not `enum`. No `!` assertions, nested ternaries or barrel files.
- `console.error` is allowed, other `console` calls are not.

Set up Biome in your editor and format on save, see
[Recommended IDE Setup](README.md#recommended-ide-setup) for VS Code and Neovim.

## Dependencies

- `bun install` ignores npm versions younger than 7 days (`bunfig.toml`) and runs no dependency
  install scripts (`trustedDependencies` in `package.json`). Do not loosen either without saying
  why in the PR.
- If `mise run audit` fails, try `bun audit fix`. If no compatible fix exists and the problem does
  not affect us, ignore that one advisory in `mise.toml` with the reason next to it.
- Pin GitHub Actions to a full commit SHA with the version in a comment.

## AI-assisted contributions

**Using AI agents to write code for this project is permitted and welcome.** The rules exist so
that every line merged has been understood by a human who can maintain it.

1. **All agent work happens on an `agent/` branch.** Prefix the normal convention with
   `agent/`, e.g. `agent/feat/redact-pdf`. The prefix stays on the branch through the PR so
   that reviewers can see how the code was produced.

2. **An agent must never open a pull request.** No `gh pr create`, no API call, no automation.
   A human opens every PR, manually.

3. **Open the PR only after you have reviewed and understood every AI-generated line.** Not
   skimmed, not "the tests pass" — understood, well enough to explain and to maintain it.
   Anything you cannot explain does not go in the PR.

4. **You are fully accountable for the code you submit**, regardless of what wrote it. "The
   agent did it" is not a defence in review.

5. **Credit the agent** with a trailer on AI-authored commits:

   ```
   Co-Authored-By: <agent name> <noreply@example.com>
   ```

A note on how this is enforced: it is not, technically. Your PR originates from your own fork,
and GitHub cannot tell who clicked the button. This policy rests on the attestation in the pull
request template, on the visible `agent/` branch prefix, and on maintainer review. It is an
honour-system rule, and we are stating that plainly rather than pretending otherwise. Submitting
unreviewed agent output is a straightforward way to have your future PRs treated with suspicion.

Project-specific rules that agents themselves must follow are in [AGENTS.md](AGENTS.md).

## Review and merge

- A maintainer reviews and merges every PR. GitHub does not require a formal approval, because the
  project has one maintainer and nobody can approve their own PR.
- CI must be green, and CodeQL must report no new high-severity security alert or error.
- All review conversations must be resolved.
- Feature branches are squash-merged into `dev`.

Be patient and be civil. Reviewers are volunteers.

## Releases and promotion

```text
dev ──PR──▶ staging (UAT) ──PR──▶ main (submitted to the stores)
```

Maintainers only:

1. **Bump `version` in `package.json`** through a normal PR to `dev`. The stores reject a version
   they have already seen, so CI blocks a promotion whose version is not higher than `main`'s.
2. **`dev` → `staging`.** On merge, CI builds the store zips and checks the store credentials with
   a dry run. Download the `extension` artifact from the Release workflow run and go through the
   UAT checklist in the PR template, in both browsers.
3. **`staging` → `main`,** once UAT passes. On merge, CI **submits to the Chrome Web Store and
   Firefox Add-ons for public review**, then tags `v<version>` and creates a GitHub release.

Rules:

- Merge promotion PRs with **"Create a merge commit"**, never squash or rebase, so later
  promotions do not conflict.
- `staging` accepts PRs only from `dev`, and `main` only from `staging`. Fixes found in UAT go
  through `dev` like any other change.
- If one store fails, fix the cause (often an earlier version still in review) and use **Re-run
  failed jobs**. "Re-run all jobs" would submit again to the store that succeeded.

### Promotion PR title and merge commit

GitHub fills in the merge commit message from the PR title and adds the PR number:

| Promotion | PR title | Merge commit message |
| --- | --- | --- |
| `dev` → `staging` | `release: v<version> to staging` | `release: v<version> to staging (#<PR>)` |
| `staging` → `main` | `release: v<version>` | `release: v<version> (#<PR>)` |

GitHub leaves the extended description empty. Write one sentence on what the release is, then list
the PRs in it:

```text
Build, release and docs update. No user-facing behaviour changes intended.

- ci: add checks, staging promotion and automatic store release (#11)
- docs: audit fixes (#16)
```

### Store credentials

The Release workflow reads these secrets from the `stores` environment (Settings → Environments),
which only the `staging` and `main` branches can use:

| Secret | Where it comes from |
| --- | --- |
| `CHROME_EXTENSION_ID` | The 32 letters in the Chrome Web Store listing URL |
| `CHROME_PUBLISHER_ID` | [Developer Dashboard](https://chrome.google.com/webstore/devconsole) URL or settings |
| `CHROME_SERVICE_ACCOUNT_CLIENT_EMAIL` | `client_email` in the service account's JSON key |
| `CHROME_SERVICE_ACCOUNT_PRIVATE_KEY` | `private_key` in the same file |
| `FIREFOX_JWT_ISSUER`, `FIREFOX_JWT_SECRET` | [Add-ons API key page](https://addons.mozilla.org/en-US/developers/addon/api/key/) |

The Chrome service account lives in Google Cloud. Its email must also be added in the Developer
Dashboard, which accepts one service account per publisher.

To replace the Chrome key, create a new JSON key for the same service account, save it outside the
repository, and run:

```bash
KEY=/path/to/key.json   # in fish: set KEY /path/to/key.json
jq -r .private_key "$KEY" | gh secret set CHROME_SERVICE_ACCOUNT_PRIVATE_KEY --env stores -R anon-legion/ai-shield
rm "$KEY"
```

Use `jq -r` rather than copying the value: the key needs real line breaks, and the file has `\n`.

For Firefox, generate new credentials and set both secrets. `gh` asks for each value:

```bash
gh secret set FIREFOX_JWT_ISSUER --env stores -R anon-legion/ai-shield
gh secret set FIREFOX_JWT_SECRET --env stores -R anon-legion/ai-shield
```

The dry run on the next promotion to `staging` tests the new credentials. Delete the old Google
key once it passes. **If a key may have leaked, revoke it first** and replace it afterwards.
