# Contributing to SPECRI

Copyright (C) 2026 darshseraphic. SPECRI is licensed under GNU AGPL-3.0-only; see [`LICENSE`](LICENSE).

Thank you for considering a contribution. SPECRI is an early-stage, local-first collaboration application. Contributions should preserve its LAN-first workflow, minimize external service dependencies and keep current functionality clearly separate from planned architecture.

## Before you start

- Use Node.js 22.21 or newer.
- Read [`README.md`](README.md), [`GUIDE.md`](GUIDE.md), [`ARCHITECTURE.md`](ARCHITECTURE.md), [`SECURITY.md`](SECURITY.md) and [`docs/SCALING.md`](docs/SCALING.md).
- For networking or deployment changes, also read [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).
- For test expectations, read [`docs/TESTING.md`](docs/TESTING.md).
- For first-push and repository configuration, read [`docs/GITHUB_RELEASE.md`](docs/GITHUB_RELEASE.md).
- Search existing issues before opening a new report.

## Project structure

- `src/server.js` — Node.js HTTP server, API routes, authentication, room lifecycle and static-file serving.
- `public/index.html` — browser entry point.
- `public/app.js` — client UI, API calls, SSE consumption and small-room WebRTC mesh.
- `public/styles.css` — responsive layouts, components, themes and scrollbar styling.
- `public/assets/` — static artwork and the SPECRI logo.
- `tests/` — automated Node.js integration tests.
- `tools/` — synthetic control-plane load test and development utilities.
- `docs/` — deployment, testing, scaling and GitHub release documentation.
- `data/` — legacy migration location and runtime placeholder; the default host configuration is stored in the OS application-data directory.
- `.github/` — CI, CodeQL, Dependabot and issue templates.

## Development workflow

```bash
npm ci
npm run check
npm test
npm start
```

The current release uses Node.js built-ins and has no third-party runtime dependencies. Keep `package-lock.json` committed. If you add a dependency:

1. Explain why the built-in platform APIs are insufficient.
2. Prefer a maintained package with a compatible license.
3. Update `package.json` and `package-lock.json` together.
4. Run `npm audit` and review the package's transitive dependencies and lifecycle scripts.
5. Document whether the package must be bundled locally for offline/LAN use.
6. Confirm the combined distribution remains compatible with AGPL-3.0-only and all included licenses.

## Code conventions

- Server code uses CommonJS and `'use strict'`.
- Use Node.js built-ins unless a dependency has a clear, documented benefit.
- Validate all untrusted input on the server, not only in the browser.
- Escape untrusted values inserted into HTML; prefer DOM `textContent` and node APIs for plain text.
- Never log passwords, room tokens, cookies, private room content or secret configuration values.
- Keep participant previews, event history, signals and chat output bounded.
- Close event streams and media tracks when participants leave or rooms end.
- Preserve accessible labels, visible keyboard focus and touch-friendly hit areas.
- Test Light, Dark and System themes and the logo's automatic contrast behaviour.
- Keep user-facing claims consistent with the current implementation; do not describe the planned SFU, Redis, PostgreSQL, file transfer or multi-server discovery as shipped.

## Tests and validation

Run all automated checks:

```bash
npm run check
npm test
npm run audit
```

For UI or network changes, also follow [`docs/TESTING.md`](docs/TESTING.md). Test `Start.bat` on Windows when changing the launcher. For LAN changes, test with at least two real devices on the intended Wi-Fi or wired network. Browser media capture on remote LAN devices should be tested over a trusted HTTPS origin.

The synthetic load tool tests control-plane joins and SSE fan-out only. It does not benchmark WebRTC media, Wi-Fi access points or production capacity. Do not run it against a live session.

## Pull request expectations

A pull request should include:

- A clear summary of the change and its motivation.
- Before/after screenshots or steps to reproduce for UI changes.
- Commands run and actual results (include failures rather than hiding them).
- Documentation updates for changed behavior, configuration or limitations.
- Compatibility or migration notes where persistent configuration changes.
- Security implications and authorization assumptions for API or networking changes.

Keep changes focused. For architecture changes, update `ARCHITECTURE.md`, `ROADMAP.md`, `SECURITY.md` and/or `docs/SCALING.md` as applicable.

## Licensing of contributions

By submitting a contribution, you agree that it is provided under the repository's GNU Affero General Public License version 3 only (`AGPL-3.0-only`), unless you and the maintainer make a separate written agreement. You retain copyright in your contribution. You must have the right to submit it and identify any third-party material or licensing obligations it introduces. Do not submit code, images, fonts or other assets copied from sources that do not permit the intended use.

This project does not currently require a separate CLA. The maintainer may ask for clarification about authorship or licensing before accepting a contribution.

## Secrets and generated files

Never commit:

- `.env` or other local environment files (except `.env.example`).
- the persistent host configuration file (`config.json`) or any real password hash/configuration from an installation.
- API tokens, passwords, room tokens, cookies or private keys.
- TLS certificates, local logs, load-test reports or personal data.
- `node_modules/`, generated archives or operating-system metadata.

If a secret is committed, treat it as compromised: revoke or rotate it. Removing it from the latest commit alone does not remove it from Git history.

## Contact

Maintainer: [@darshseraphic](https://github.com/darshseraphic) · [darsh.seraphic@gmail.com](mailto:darsh.seraphic@gmail.com).

For security vulnerabilities, do not open a public issue. Follow [`SECURITY.md`](SECURITY.md).

## Testing transport and media changes

- Run the standard checks with Node.js 22.21+ or 24 LTS: `npm ci`, `npm run check`, `npm test`, `npm run audit`.
- Do not commit `.env`, host data, certificates, private keys, password files, LiveKit server config, generated SDK bundles or test participant exports.
- Changes to local HTTPS provisioning must be exercised by the Windows `windows-local-tls` CI job and then checked on supported client devices using [`docs/REAL_DEVICE_LAN_TESTING.md`](docs/REAL_DEVICE_LAN_TESTING.md).
- Changes to the optional LiveKit integration must include token/grant tests and signaling-proxy tests. End-to-end media changes also require running the self-hosted SFU and recording the host/network/media profile; synthetic tests are not a media-capacity benchmark.
- Keep optional third-party SDK versions pinned in `tools/livekit-sdk/package.json`. Run the installer dependency audit before deployment.
