# GitHub repository setup and first push

Copyright (C) 2026 darshseraphic. SPECRI is licensed under GNU AGPL-3.0-only; see [`../LICENSE`](../LICENSE).

This guide assumes the official repository will be `darshseraphic/specri` and the default branch will be `main`.

## 1. Create the repository

1. Sign in to GitHub as `darshseraphic`.
2. Create a repository named `specri`.
3. Choose the intended visibility. AGPL-3.0-only is a software license; it does not require the GitHub repository itself to be public.
4. Do not ask GitHub to add a README, `.gitignore` or license during repository creation. This project already includes those files.

## 2. Review before the first push

From the project root, inspect the files to be committed:

```bash
git status --short
git check-ignore -v .env data/config.json
```

Confirm that `.env`, any custom `config.json`, certificates, private keys, local logs and personal test reports are not staged. The default host password file is outside the repository; the legacy `data/config.json` path remains ignored for upgrade safety. Do not commit real credentials, tokens, cookies, private certificates or real user data.

## 3. Initialize and push

Run these commands from the SPECRI project root after creating the empty GitHub repository:

```bash
git init -b main
git add .
git diff --cached --stat
git diff --cached --check
git commit -m "chore: prepare SPECRI v2.19.0 release"
git remote add origin https://github.com/darshseraphic/specri.git
git push -u origin main
```

Review the staged diff before committing. If the repository already exists locally or has a remote, inspect it first rather than repeating `git init` or `git remote add` blindly.

## 4. Confirm continuous integration

After the push, open the repository's **Actions** tab. The `CI` workflow should run on the push across Node.js 22, 24 and 26. It performs:

- locked dependency installation (`npm ci`);
- JavaScript syntax checks;
- backend/API integration smoke tests, including SSE;
- npm dependency audit.

The separate `CodeQL` workflow scans JavaScript/TypeScript on pushes and pull requests targeting `main`, on a weekly schedule, and on manual dispatch. The first successful run may take several minutes.

## 5. Enable GitHub security settings manually

Workflow files and `dependabot.yml` do not enable every repository setting. As repository administrator, open **Settings → Security** (or **Code security and analysis**, depending on the GitHub UI) and review the settings checklist in [`../.github/SECURITY_SETUP.md`](../.github/SECURITY_SETUP.md).

At minimum, enable the dependency graph, Dependabot alerts, Dependabot security updates, secret scanning and push protection where available. Confirm CodeQL/code scanning uploads results. Some controls depend on repository visibility and the GitHub plan.

## 6. Protect the main branch

After the first successful workflow run, configure a branch protection rule or ruleset for `main`:

- require pull requests before merging;
- require the `CI` status checks to pass;
- require the CodeQL check if it is available and consistently reported;
- block force pushes and branch deletion;
- consider requiring review for contributions from other people.

Do not require a status-check name until GitHub has reported the exact check name from a successful workflow run.

## 7. Create a release

After validation, create a GitHub release tag such as `v2.19.0`, using the `CHANGELOG.md` entry as the release notes. Attach a source archive only if it is generated from the same tagged commit. Do not describe the release as supporting 1,000-person media: the current demo uses peer-to-peer media capped at six participants. See [`TESTING.md`](TESTING.md) and [`SCALING.md`](SCALING.md).
