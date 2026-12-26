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

## LAN / HTTPS connection troubleshooting

Use the numeric LAN IPv4 address printed by the host; do not depend on `specri.local` DNS. If a phone has not used this SPECRI host before, open the HTTP certificate portal (normally TCP 9394), compare the root certificate's SHA-256 fingerprint with the host terminal, install/trust the root CA in device settings, and then open the HTTPS app address (normally TCP 9393). See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

- `DNS_PROBE_FINISHED_NXDOMAIN`: use the numeric LAN IPv4 address rather than a hostname.
- Certificate/privacy warning: check the CA installation and full-trust settings; make sure the IP is part of the server certificate SAN.
- Timeout: check Windows Private-profile firewall rules, same-subnet routing, guest Wi-Fi and AP/client isolation.
- Page loads but camera/microphone controls fail: confirm the page is HTTPS and `window.isSecureContext` is `true`, then check browser permissions and device support.
- Meeting theme does not match Home: use the theme button immediately left of **Share invite**; confirm both tabs are on the same browser origin and that site storage is enabled for the saved `specri_theme` preference.
- Shared-canvas empty state is not centered: hard-refresh the page with `Ctrl+Shift+R` so the browser loads the current versioned CSS asset.
- No media in a room with more than six participants: peer-to-peer fallback is intentionally limited to six; install and start the optional LiveKit SFU.
- LiveKit cannot connect: verify Docker Desktop host networking, `specri-livekit` container health, TCP 7881 and UDP 50000–60000 reachability, and that the local SDK bundle is installed.
- Phone updates stop after sleep: return to SPECRI; it refreshes room state and reconnects SSE on resume. Uninterrupted mobile background delivery is not guaranteed.

When requesting help, include SPECRI version, host OS/Node version, client device and browser versions, exact URL scheme/host/port (redact sensitive details), Wi-Fi/AP topology and redacted logs. Never share passwords, TOTP secrets, recovery codes, `.env`, TLS PFX files, CA private keys or LiveKit API secrets.
