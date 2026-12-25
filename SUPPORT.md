# Support

Copyright (C) 2026 darshseraphic. Licensed under AGPL-3.0-only; see [LICENSE](LICENSE).

SPECRI is an early-stage project maintained by [@darshseraphic](https://github.com/darshseraphic).

## Before asking for help

1. Read [README.md](README.md) and [GUIDE.md](GUIDE.md).
2. Check [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for LAN and firewall guidance.
3. Check [SECURITY.md](SECURITY.md) before sharing configuration or logs.
4. Confirm your Node.js version with `node --version`.
5. Run `npm run check` and `npm test` from the repository root.

## Where to ask

- **Bug reports:** open a GitHub issue using the bug report template.
- **Feature proposals:** open a GitHub issue using the feature request template.
- **Security vulnerabilities:** do not create a public issue. Follow [SECURITY.md](SECURITY.md) and email [darsh.seraphic@gmail.com](mailto:darsh.seraphic@gmail.com).
- **General questions:** use GitHub Discussions if enabled for the repository; otherwise open a clearly titled question issue.

## Include in a useful report

- SPECRI version or Git commit.
- Operating system and Node.js version.
- Browser and version for browser issues.
- Whether the issue affects the host or a participant device.
- Steps to reproduce and expected/actual behaviour.
- Relevant sanitized terminal output.

Never attach the persistent host configuration file (`config.json`, normally outside the application folder), `.env`, passwords, room tokens, cookies, private keys, participant personal data or private room content.

## Support expectations

SPECRI is currently maintained on a best-effort basis. There is no service-level agreement, guaranteed response time, commercial support contract or bug-bounty programme.


## Authenticator and password recovery

- If codes are rejected, enable automatic date/time on the phone and host. SPECRI accepts a narrow one-step TOTP clock-drift window.
- If the QR cannot be scanned, use the manual Base32 key displayed on the enrollment screen.
- If the password is forgotten, use **Forgot your password?** and provide a current TOTP code or an unused recovery code.
- Recovery codes are single-use and are displayed only once. If the authenticator and every recovery code are lost, there is no built-in self-service reset; contact the host operator for the separately arranged offline recovery process.
- Never include authenticator secrets, OTP codes, recovery codes, cookies or the host `config.json` in a support request.
