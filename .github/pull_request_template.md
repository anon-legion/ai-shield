## Summary

<!-- What does this change do, and why? -->

## Type of change

<!-- Delete what does not apply. -->

feat / fix / chore / docs / refactor / test / ci

## How was this tested?

<!-- Which browser, what you clicked, what you expected to happen. -->

## Checklist

- [ ] Local `dev` is current with `upstream/dev`, and this branch is rebased onto local `dev`
- [ ] Branch name follows `<type>/<name>` (or `agent/<type>/<name>` for AI-assisted work)
- [ ] This PR targets `dev` (promotion PRs: see below)
- [ ] `mise run lint` and `mise run typecheck` pass
- [ ] `mise run test` passes (new behaviour has tests)
- [ ] `mise run build` passes
- [ ] `mise run audit` and `mise run fallow` pass
- [ ] No generated files committed (`.wxt/`, `.output/`, `public/icon/`)

## Promotion PRs only

<!-- Maintainers. Delete this section for normal PRs. -->

- [ ] `dev` → `staging` / `staging` → `main` <!-- delete one -->
- [ ] `version` in `package.json` is higher than the one on `main`
- [ ] Will be merged with **"Create a merge commit"** (never squash or rebase)

`staging` → `main` only. Merging submits to the public stores. UAT was done with the `extension`
artifact of the staging Release run, in Chrome **and** Firefox:

- [ ] Paste a sensitive value: a highlighted placeholder arrives and the toast shows
- [ ] Copy a response with a placeholder: the clipboard has the original value and the toast shows
- [ ] The side panel shows the prompt with originals, and × restores a value
- [ ] Right-click → **Redact** and right-click → **Whitelist** work
- [ ] Filters and settings from the previous version are still there after updating

## AI attestation

<!-- Required if ANY part of this change was produced by an AI agent. -->

- [ ] No AI agent was used for this change — the section below does not apply.

If an AI agent **was** used:

- [ ] The work was done on an `agent/` branch
- [ ] **I opened this pull request manually. No agent opened it.**
- [ ] **I have personally reviewed and understand every AI-generated line in this change**, and
      I can explain and maintain it
- [ ] AI-authored commits carry a `Co-Authored-By` trailer

By submitting, I agree my contribution is licensed under GPL-3.0-or-later.
