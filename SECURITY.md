# Security policy

Copyright (C) 2026 darshseraphic. SPECRI is licensed under GNU AGPL-3.0-only; see [`LICENSE`](LICENSE).

## Project status and supported versions

SPECRI is an experimental local-network application. The current release is intended for evaluation on trusted private LANs. It has not undergone an independent security audit and must not be treated as a production-secure institutional service or exposed directly to the public internet.

Security reports are welcome for the latest version on the default branch. Older demo ZIPs are not maintained release branches; upgrade to the latest source before reporting unless the issue demonstrates a regression introduced in an earlier supported release.

## Existing controls in the current code

The current implementation includes:

- Administrator usernames are normalized and stored with salted `scrypt` password hashes; passwords are never stored in plaintext. `crypto.timingSafeEqual` is used for hash comparison.
- Cryptographically random administrator session IDs, participant room tokens and room identifiers.
- Administrator cookies marked `HttpOnly` and `SameSite=Strict`; `Secure` is added for direct TLS or when explicitly configured behind a trusted HTTPS proxy.
- Origin/Fetch Metadata checks for state-changing HTTP requests.
- Basic per-client-IP, in-memory throttling for failed first-run setup, administrator login and password-protected room-join attempts. Password lengths are bounded before scrypt verification.
- JSON request-body bounds, content-type checks, peer-signaling payload limits and bounded chat/marker/signal histories.
- Static-file path containment checks to reduce path traversal risk.
- Browser response headers including CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Resource-Policy`.
- Host-only authorization for room closure; room APIs require a participant room token.
- Frontend escaping of dynamic HTML values in the current rendering paths.

These are code-level safeguards, not a certification or guarantee that every vulnerability class has been eliminated.

## Known security and operational limitations

- **Plain HTTP by default:** traffic, credentials and room tokens can be observed or modified by an attacker with access to the same untrusted network. The built-in server does not provision TLS certificates.
- **Remote media context:** browser camera, microphone and screen-capture features generally require a trusted HTTPS origin on remote client devices.
- **Single-process state:** administrator sessions, participant tokens, rooms and SSE subscriptions live in memory. Restarting the process clears active sessions and temporary room content. There is no distributed session store.
- **In-memory throttling:** setup, login and room-join throttles are process-local and can be bypassed by distributed sources or a process restart. They are not a production abuse-control system.
- **No persistent database:** PostgreSQL and Redis are not included in this release.
- **No WebSocket implementation:** room realtime updates use Server-Sent Events (SSE); WebRTC signaling is carried through HTTP endpoints.
- **No file upload feature:** file-sharing security is therefore not implemented or validated in this version. Do not assume file transfer is supported.
- **Limited authorization model:** the host can end a room; admitted participants can use room collaboration endpoints. Fine-grained teacher/student roles, moderator privileges and publishing controls are not implemented.
- **Small-room media only:** peer-to-peer WebRTC mesh is limited to six participants. There is no integrated SFU, STUN/TURN deployment or 1,000-person media path.
- **Network discovery is limited:** the server enumerates local IPv4 addresses on the host; it does not discover other SPECRI servers across the network.
- **No independent audit:** the automated tests are smoke/integration tests and do not replace threat modelling, penetration testing or a professional review.

## Safe evaluation guidance

1. Run SPECRI only on a trusted private Wi-Fi or wired LAN.
2. Do not port-forward the SPECRI port or expose the plain HTTP listener to the public internet.
3. Allow Node.js through the host firewall only on private networks when appropriate.
4. Choose a non-obvious administrator username and a unique password during first-run setup; use room passwords for sessions that need restricted entry.
5. Keep the persistent host configuration file (`config.json`, normally outside the application folder) and `.env` private; never attach them to issues or support requests.
6. Use trusted HTTPS for remote-device media and for any environment where transport confidentiality is required.
7. Stop the server when a demo is finished.
8. Treat any leaked password, token, cookie, certificate or key as compromised and rotate/revoke it.

## Before production deployment

A production deployment needs, at minimum:

- HTTPS/WSS with managed certificates and correctly configured `Secure`, `HttpOnly` and `SameSite` cookies.
- A documented threat model, independent security review and penetration test.
- Persistent and distributed session/state management, authorization tests and audit logging that excludes secrets.
- Distributed rate limiting, abuse detection, moderation and operational monitoring.
- Robust graceful shutdown, observability, backups, patch/update process and incident response procedure.
- A secure file-transfer design before adding upload/download functionality.
- SFU-based media, short-lived server-issued media tokens, strict publisher permissions and capacity benchmarks before large-room use.
- Verification of trusted reverse-proxy behavior, firewall rules and browser isolation assumptions.

See [`ARCHITECTURE.md`](ARCHITECTURE.md), [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md), [`docs/SCALING.md`](docs/SCALING.md), and [`docs/PRODUCTION_SECURITY_REVIEW.md`](docs/PRODUCTION_SECURITY_REVIEW.md).

## Reporting a vulnerability

Please report suspected vulnerabilities privately. Do not publish exploit code, sensitive room data, credentials or detailed reproduction steps in a public issue.

- Email: [darsh.seraphic@gmail.com](mailto:darsh.seraphic@gmail.com)
- GitHub: use the repository's **Report a vulnerability** / private vulnerability reporting option if it has been enabled.

Include the affected commit or version, impact, prerequisites, a concise reproduction outline and any safe proof-of-concept that does not expose real user data. You may request coordinated disclosure. Do not include live passwords, cookies, room tokens, IPs of unrelated users or private communications.

There is currently no published response-time guarantee or bug-bounty programme. The maintainer will make a reasonable effort to acknowledge valid reports.


### Administrator two-factor authentication

SPECRI uses TOTP (HMAC-SHA1, six digits, 30-second period) for administrator second-factor verification. Verification accepts a one-period drift window on either side of the host time and persists the last accepted time-step counter to reject replay of the same time-step code. The host and authenticator device must have reasonably synchronized clocks. Login, enrollment and password-reset attempts are rate-limited per client address.

The TOTP secret is stored in the host data directory because the server needs the secret to verify authenticator codes. The directory and configuration file are created with restrictive permissions where supported. This is not equivalent to hardware-backed secret storage: a person who can read the host data directory or control the server's operating-system account may be able to obtain the TOTP secret. Restrict host access and protect backups.

Ten random recovery codes are generated after successful enrollment. Only SHA-256 hashes are stored; the plaintext codes are shown once. Each recovery code is consumed on use for sign-in or password reset. Treat them like passwords and store them separately from the host. Password reset requires the configured administrator username and either a valid TOTP code or an unused recovery code. Resetting the password revokes in-memory administrator sessions.

The application does not currently provide administrator self-service TOTP re-enrollment or a supported automatic recovery flow when both the authenticator and all recovery codes are lost. In that situation, do not expect password-only login to work. Keep a protected backup of the SPECRI host data directory and arrange a separate, trusted host-operator recovery procedure before production use. Do not casually delete or manually edit the TOTP fields in `config.json`; doing so disables a security factor and is not a supported self-service workflow.

### Enrollment and transport considerations

Authenticator enrollment exposes the TOTP secret to the browser of the pending administrator session so it can display the QR code and manual key. Use the host computer itself for initial setup where practical. The demo server defaults to HTTP; HTTP does not encrypt traffic on the LAN. Do not perform enrollment over an untrusted or shared network. Before production deployment across untrusted networks, configure trusted HTTPS and verify browser/client behavior. QR endpoints use no-store cache directives and require the pending administrator enrollment session.
