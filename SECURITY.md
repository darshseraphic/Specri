# Security policy

Copyright (C) 2026 darshseraphic. SPECRI is licensed under GNU AGPL-3.0-only; see [`LICENSE`](LICENSE).

## Project status and supported versions

SPECRI is an experimental local-network application. The current release is intended for evaluation on trusted private LANs. It has not undergone an independent security audit and must not be treated as a production-secure institutional service or exposed directly to the public internet.

Security reports are welcome for the latest version on the default branch. Older demo ZIPs are not maintained release branches; upgrade to the latest source before reporting unless the issue demonstrates a regression introduced in an earlier supported release.

The supplied UI update is packaged as **v2.22.5**. Its meeting-header theme control reads and writes the existing browser-local `specri_theme` preference; it does not introduce a new server endpoint, transmit theme information to the backend, change room-token handling or alter authentication, authorization, TLS or media permissions. The centered shared-canvas state is a presentation-only layout change.

## Existing controls in the current code

The current implementation includes:

- Administrator usernames are normalized and stored with salted `scrypt` password hashes; passwords are never stored in plaintext. `crypto.timingSafeEqual` is used for hash comparison.
- Cryptographically random administrator session IDs, participant room tokens and room identifiers.
- Administrator cookies marked `HttpOnly`, `SameSite=Strict` and `Secure` when the request is served directly over HTTPS (or through an explicitly trusted TLS-terminating proxy).
- Origin/Fetch Metadata checks for state-changing HTTP requests.
- Basic per-client-IP, in-memory throttling for failed first-run setup, administrator login and password-protected room-join attempts. Password lengths are bounded before scrypt verification.
- JSON request-body bounds, content-type checks, peer-signaling payload limits and bounded chat/marker/signal histories.
- Static-file path containment checks to reduce path traversal risk.
- Browser response headers including CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Resource-Policy`.
- Host-only authorization for room closure; room APIs require a participant room token.
- Frontend escaping of dynamic HTML values in the current rendering paths.

These are code-level safeguards, not a certification or guarantee that every vulnerability class has been eliminated.

## Known security and operational limitations

- **Private root CA onboarding:** Windows `Start.bat` creates a host-local CA and serves its public certificate from a minimal HTTP onboarding portal. The CA private key is kept in the host user's Windows certificate store and is not downloadable. The fingerprint must be compared with the host terminal before installing the root on each client device. The TLS script restricts the host data directory to the current Windows user and LocalSystem; if custom storage does not support NTFS ACLs, deployment must stop and permissions must be secured manually. Because the certificate is downloaded over HTTP, a device on an untrusted network could attempt substitution; fingerprint verification is mandatory. This local CA is for a controlled LAN, not a public-trust certificate.
- **Leaf key storage:** the leaf certificate PFX and its application-readable password are stored in the host data `certs` directory. Windows ACLs are restricted to the current user and LocalSystem; do not copy that directory to shared drives or backups without encryption.
- **Manual trust on clients:** the Windows launcher cannot silently install a CA on remote phones. Each Android/iOS/desktop client must install and trust the public root certificate once. Device-management policy or browser trust settings may block user-installed roots.
- **Non-Windows/manual deployment:** the included automatic certificate generation helper is for Windows 10/11. Other deployments must supply a valid PFX, password file and root certificate using the documented TLS environment variables.
- **HTTPS bootstrap portal:** the application itself is HTTPS by default on Windows, but the separate certificate-onboarding portal is HTTP-only and must remain restricted to trusted private LANs. Do not expose it to the public internet.
- **Single-process state:** administrator sessions, participant tokens, rooms and SSE subscriptions live in memory. Restarting the process clears active sessions and temporary room content. There is no distributed session store.
- **In-memory throttling:** setup, login and room-join throttles are process-local and can be bypassed by distributed sources or a process restart. They are not a production abuse-control system.
- **No persistent database:** PostgreSQL and Redis are not included in this release.
- **SSE mobile behavior:** browsers may suspend SSE and timers when a phone sleeps or a tab is backgrounded. SPECRI reconciles state and reconnects on visibility/online events, but uninterrupted background delivery is not guaranteed and must be tested on target devices. The optional LiveKit signaling WebSocket is separately proxied through the HTTPS listener.
- **No file upload feature:** file-sharing security is therefore not implemented or validated in this version. Do not assume file transfer is supported.
- **Limited authorization model:** the host can end a room; admitted participants can use room collaboration endpoints. Fine-grained teacher/student roles, moderator privileges and publishing controls are not implemented.
- **Media is optional and unbenchmarked:** without the optional LiveKit integration, peer-to-peer WebRTC mesh is limited to six participants. The LiveKit SFU integration is self-hosted and uses backend-signed room tokens, but the project has not validated a 1,000-person room or real-device media throughput. TURN is not configured in the local-LAN profile; cross-subnet and restrictive-network connectivity may fail without TURN/network work.
- **Network discovery is limited:** the server enumerates local IPv4 addresses on the host; it does not discover other SPECRI servers across the network.
- **No independent audit:** the automated tests are smoke/integration tests and do not replace threat modelling, penetration testing or a professional review.

## Optional LiveKit SFU security

When `SPECRI_LIVEKIT_ENABLED=1`, the SPECRI backend signs room-scoped JWTs with the LiveKit API secret kept in the host's untracked `.env`. The secret is not sent to the browser. The HTTPS server proxies `/rtc` WebSocket upgrades to the host-local LiveKit signaling port. Keep TCP `7880` inaccessible from client subnets; only the proxy should reach it. Media uses UDP `50000–60000` and optional TCP `7881` on the private LAN. The included firewall helper scopes these rules to the Windows Private profile and `LocalSubnet`.

The LiveKit container uses host networking so it can advertise the host's LAN media interfaces. Review Docker Desktop host-networking settings and firewall behavior before use. The optional installer downloads a browser SDK and container image; the app serves the SDK locally after installation. Keep `deploy/livekit-server.yaml`, `.env` and all generated host secrets out of Git. This integration currently has token-signing and code-level tests, not an independent end-to-end SFU penetration test.

## Safe evaluation guidance

1. Run SPECRI only on a trusted private Wi-Fi or wired LAN.
2. Do not port-forward SPECRI or expose the HTTP certificate-onboarding portal to the public internet. Keep the app and host CA limited to trusted private networks.
3. Allow Node.js through the host firewall only on private networks when appropriate.
4. Choose a non-obvious administrator username and a unique password during first-run setup; use room passwords for sessions that need restricted entry.
5. Keep the persistent host configuration file (`config.json`, normally outside the application folder) and `.env` private; never attach them to issues or support requests.
6. Install the root certificate on each remote device only after fingerprint verification. Revoke/remove the root from devices when retiring the host. Use managed public-trust TLS rather than this local CA for internet-facing deployments.
7. Stop the server when a demo is finished.
8. Treat any leaked password, token, cookie, certificate or key as compromised and rotate/revoke it.

## Before production deployment

A production deployment needs, at minimum:

- Independent verification of the local certificate lifecycle and device trust instructions; use managed certificates for any domain reachable beyond a private LAN.
- A documented threat model, independent security review and penetration test.
- Persistent and distributed session/state management, authorization tests and audit logging that excludes secrets.
- Distributed rate limiting, abuse detection, moderation and operational monitoring.
- Robust graceful shutdown, observability, backups, patch/update process and incident response procedure.
- A secure file-transfer design before adding upload/download functionality.
- Review and test the optional LiveKit SFU integration, token grants, admission/publisher policy, firewall restrictions and single-node capacity. Add TURN for network environments that require it. Benchmark before large-room use.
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

Authenticator enrollment exposes the TOTP secret to the browser of the pending administrator session so it can display the QR code and manual key. Use the host computer itself for initial setup where practical. On Windows, the launcher now starts the main application over host-local HTTPS. The host browser trusts the host-local CA after setup; remote client devices must install the public root certificate via the separate HTTP onboarding portal and verify its SHA-256 fingerprint against the host terminal. The onboarding portal itself is not encrypted, so never use it over a guest/untrusted network and never skip fingerprint comparison. QR enrollment endpoints remain no-store and require the pending administrator enrollment session.
