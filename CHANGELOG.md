# Changelog

## [2.20.0] - 2026-12-26

### Added
- Added Windows local HTTPS provisioning through `tools/setup-local-tls.ps1`. The launcher creates/reuses a host-local CA, installs trust for the host user, refreshes a LAN leaf certificate with current IP SANs, and stores the PFX under persistent host data.
- Added a restricted HTTP certificate-onboarding portal (default TCP 9394) that serves only the public root certificate and instructions. The portal displays a SHA-256 fingerprint that must be checked against the host terminal before a client trusts the CA.
- Added a two-stage LAN QR flow: first open the certificate setup portal, then open the secure numeric HTTPS application/join URL.
- Added optional self-hosted LiveKit SFU integration: server-side room JWT minting, WSS signaling proxy through SPECRI HTTPS, Docker Compose configuration, one-time browser SDK vendor installer and scoped local media firewall rules.
- Added automated test coverage for LiveKit token signature, room grant and identity scoping.

### Changed
- Windows `Start.bat` now prepares HTTPS before starting the app; plain HTTP remains an explicit development/test override only.
- Updated the default media description: peer-to-peer mesh remains limited to six participants unless the optional LiveKit SFU is installed and running. No 1,000-viewer capacity claim is made.
- Improved mobile SSE recovery with exponential reconnect backoff and state reconciliation on `visibilitychange`, `pageshow` and network `online` events.
- Expanded deployment, security, architecture, scaling, testing and real-device LAN documentation.

### Limitations
- Remote devices must manually install/trust the host root CA. Device menus/browser trust policy vary; physical Android/iOS tests remain pending.
- The certificate portal is HTTP-only for initial trust bootstrap and must be restricted to a trusted private LAN. Verify the fingerprint before installation.
- The optional LiveKit SFU integration has token-signing tests but has not undergone end-to-end physical-device media testing or capacity benchmarking. TURN is not configured in the local-LAN profile.
- A LiveKit room must fit on one SFU node. The Node control plane remains single-process and in-memory; Redis/PostgreSQL distribution is not included.


## [2.19.5] - 2026-12-25

### Added
- Added a role-selection screen at the root entry point so visitors choose **Administrator** or **Participant** before the administrator sign-in screen appears.
- Administrator selection opens first-run setup when the host has not been configured, otherwise it opens the administrator sign-in flow (or the already-authenticated dashboard).
- Participant selection opens a direct join form that accepts the six-character session code, display name and optional room password, then joins the room without visiting the administrator login.
- Participant display names are remembered locally in that browser to reduce repeated typing; they are not shared across devices.
- Direct invitation URLs (`/join/<code>`) and remembered room URLs continue to bypass the role picker and open the relevant participant flow.

### Changed
- Administrator logout now returns to the role selector rather than immediately showing the administrator login form.
- Updated responsive styling and dark/light theme support for the role selector and participant code-entry form.

### Notes
- The participant flow still requires a display name and the room password when a host has configured one. A session code alone is not an authentication credential for a password-protected room.

## [2.19.4] - 2026-12-25

- Disabled mDNS hostname advertisement by default; phone access now defaults to numeric LAN IPv4 instead of `specri.local`.
- Added local QR codes for the host dashboard and direct room-invitation IPv4 links.
- Improved IPv4 selection by filtering non-private addresses and preferring Wi-Fi/Ethernet over virtual/VPN adapters.
- Added optional Windows Firewall setup/removal helpers scoped to Private profiles and the local subnet (TCP 9393–9404).
- Updated launcher, network-link dialogs, troubleshooting documentation and mobile connection guidance.
- This does not prove physical-device reachability. If numeric IP access still fails, investigate firewall, guest/client isolation, VLAN routing and the actual selected adapter.


## [2.19.3] - 2026-12-25

### Fixed
- Direct Wi-Fi/LAN IPv4 addresses are now listed before the optional `specri.local` mDNS hostname in network-link and room-invitation dialogs.
- Network-link dialogs now identify the interface for each LAN IP and explain that `DNS_PROBE_FINISHED_NXDOMAIN` should be resolved by using the direct IP address.
- Startup output and `Start.bat` now explicitly recommend direct LAN IP links for phones; `.local` is presented as an optional convenience only.
- Updated LAN setup and troubleshooting documentation for phone/browser mDNS resolver differences.

### Notes
- This release does not make `.local` hostname resolution universal. Phone/browser and Wi-Fi/router mDNS support varies; direct LAN IP access is the supported fallback and recommended path.

## [2.19.2] - 2026-12-25

### Added
- Added `/lan-check.html` for participant-device host reachability, latency and browser capability preflight checks.
- Added an internal production security review with explicit findings, limitations and independent-assessment gates.
- Added a real-device LAN test plan and results record.

### Fixed
- Updated the synthetic control-plane load test to authenticate with administrator username, password and current TOTP code.
- Added syntax validation for the LAN diagnostics script.

### Notes
- This release does not claim production security certification or completed physical-device LAN validation. Those require an independent assessor and the target deployment network/devices, respectively.

## [2.19.1] - 2026-12-25

### Documentation
- Added a host-data deletion and clean-reset procedure to `GUIDE.md`, including Windows, macOS and Linux default locations, the `SPECRI_DATA_DIR` override, legacy configuration migration, and optional browser site-data cleanup.
- Clarified which data is transient in server memory, which authentication data persists on the host, and which preferences/tokens are stored in browser-local storage.

## [2.19.0] - 2026-12-25

### Added
- TOTP-based two-factor authentication enrollment using standard `otpauth://` URIs compatible with common authenticator applications.
- Locally generated enrollment QR codes; QR generation does not require an external CDN or internet connection.
- Mandatory authenticator verification at administrator sign-in after enrollment.
- Password recovery using the administrator username plus a current authenticator code or an unused one-time recovery code.
- Ten one-time recovery codes, stored as SHA-256 hashes and usable for sign-in or password reset. Recovery codes are shown once immediately after enrollment.
- Authenticator enrollment continuation for existing installations that upgrade without TOTP configured.
- Protected, no-store QR and enrollment endpoints.

### Security
- Authenticator codes use HMAC-SHA1 TOTP with six digits and a 30-second period, accepting a one-step clock-drift window.
- Enrollment, login and password-reset attempts use the existing per-client rate limiter.
- Password reset revokes active administrator sessions.
- Accepted TOTP time steps cannot be reused; enrollment endpoints are restricted to the host computer using loopback access.
- Added a local QR Code generator with attribution and third-party MIT license notice.

### Notes
- TOTP secrets are stored in the SPECRI host data directory and are accessible to the operating-system account running the server. Protect the host account and data directory.
- If the authenticator device is lost, use an unused recovery code. If both the authenticator and all recovery codes are lost, SPECRI has no built-in self-service bypass; the host operator must use a separately arranged offline recovery procedure.
- TOTP codes are time-based; synchronize the host and authenticator device clocks.

## [2.18.0] - 2026-12-25

### Added
- First-run setup now collects a host administrator username, password and password confirmation.
- Administrator sign-in now requires both the configured username and password.
- Added an icon-only theme control to the setup and sign-in screens; the screen, logo, form controls and browser theme color follow Light, Dark and System preferences.
- Added validation for administrator usernames (3–32 characters; letters, numbers, dots, underscores and hyphens; starts with a letter or number).

### Changed
- New administrator usernames are stored in normalized lowercase form alongside the salted password hash in the host's persistent configuration.
- Existing password-only configurations are migrated without changing the password and receive the compatibility username `admin`.
- Updated static asset cache versions and package version to 2.18.0.

### Security
- Login responses use a generic username-or-password error to avoid disclosing which credential was incorrect.

## [2.17.0] - 2026-12-25

### Added
- Default host port is now TCP `9393`.
- mDNS host alias `specri.local` is advertised over UDP `5353` where the local network supports multicast.
- Administrator password configuration is stored in the host OS application-data directory, independently of the application folder.
- Automatic one-time migration of an existing repository-local `data/config.json` into the new persistent host data location when the default data directory is used.
- Restart integration coverage verifies that the administrator credentials remain configured and authenticate after a server process restart.

### Changed
- Startup opens `http://127.0.0.1:<port>` on the host and prints the branded `specri.local` address plus LAN IP fallbacks; it no longer displays a `localhost` URL.
- Configuration loading now fails closed on malformed or incomplete credential files instead of silently re-enabling first-time setup.
- Host data files are written atomically with restrictive POSIX permissions where supported.

### Notes
- `specri.local` depends on mDNS support and multicast being allowed on the network. Direct LAN IPv4 URLs remain the fallback.
- The server password persists, but administrator login cookies and temporary rooms remain process/session scoped as documented.

Notable changes to SPECRI are documented here. Version numbers track the delivered application snapshots and repository releases; they do not imply production readiness.

## [2.16.0] - 2026-12-25

### Added
- Prepared the repository for a GitHub release under GNU AGPL-3.0-only.
- Added `package.json`, a reproducible npm lockfile and standard development scripts.
- Added `.gitignore`, `.env.example`, `.editorconfig` and `.gitattributes`.
- Added automated server integration smoke tests covering startup, authentication, rooms, participants, SSE delivery, role checks, path traversal and login throttling.
- Added GitHub Actions CI and CodeQL configuration, Dependabot updates and issue/PR templates.
- Added architecture, roadmap, support, code-of-conduct, deployment, testing and first-push/release documentation.
- Added frontend stylesheet smoke checks for dark-theme and responsive navigation assets.

### Security and maintenance
- Added request-origin checks, request and signaling size limits, basic setup/login throttling, defensive static path resolution and security response headers.
- Moved the Node.js server into `src/server.js` while retaining the browser app under `public/`.
- Documented current security limitations and the distinction between synthetic control-plane tests and actual media capacity.

### Notes
- The current build remains a single-process local-network demo.
- The SFU, Redis, PostgreSQL, built-in HTTPS, file sharing and 1,000-person media path remain planned work.

## [2.15.0] - 2026-12-25

### Documentation and ownership details
- Added the project maintainer GitHub profile and contact email to the README.
- Updated maintainer contact details in the project documentation.

## [2.14] — 2026-12-25

### Documentation
- Reworked the README into a clearer project introduction, quick-start guide, feature overview, architecture summary, capacity caveats and reference section.
- Constrained the README logo to a fixed display size.
- Added detailed licensing and security documentation.

## [2.13] — 2026-12-25

### Fixed
- Reworked mobile workspace navigation for stronger contrast and better focus visibility in Light and Dark themes.

## [2.12] — 2026-12-25

### Fixed
- Improved contrast for the Live sessions and Participants navigation labels and icons in Dark mode.

## [2.11] — 2026-12-25

### Added
- Added the supplied SPECRI symbol to the application and documentation.
- Added automatic logo contrast adaptation for Light, Dark and System themes.

## Earlier demo snapshots

Earlier v2.x ZIP snapshots introduced the initial local server, temporary rooms, participant directory, chat, reactions, notes, markers, screen sharing, theme selection and visual refinements. Those snapshots are retained as development history in the conversation but are not separate maintained branches in this repository.

## [2.19.6] - 2026-12-26

### Improved
- Reworked phone layouts for role selection, administrator sign-in/setup, participant joining, authenticator enrollment and recovery.
- Replaced the oversized mobile welcome panel with a compact, theme-aware brand header.
- Added safe-area-aware spacing, larger touch targets and mobile-friendly form sizing to reduce unwanted browser zoom.
- Moved dashboard navigation to a floating bottom bar on phones.
- Redesigned the meeting room for narrow screens with a stacked shared-screen stage, clearer controls and compact People/Chat/Notes tabs.
- Converted dialogs into scrollable mobile bottom sheets.
- Improved small-screen table overflow and control wrapping.

### Compatibility
- Desktop layouts remain unchanged outside the existing responsive breakpoints.
- Light, Dark and System theme preferences remain supported.
