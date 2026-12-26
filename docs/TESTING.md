# Testing and validation

Copyright (C) 2026 darshseraphic. Licensed under GNU AGPL-3.0-only; see [`../LICENSE`](../LICENSE).

## Automated commands

Run from the repository root with Node.js 22.22 or newer:

```bash
npm ci
npm run check
npm test
npm run audit
```

- `npm run check` performs Node.js syntax checks for the server, browser code (including `public/field-test.js`), load-test tool and test suite.
- `npm test` runs only the explicit test files under `tests/`; browser-only scripts and standalone utilities are not auto-discovered as test suites.
- The Windows integration tests override `LOCALAPPDATA` with a temporary test directory so they never read or write the developer's real `%LOCALAPPDATA%\\SPECRI\\data` configuration.
- The graceful-shutdown test uses a test-only IPC message to exercise the same shutdown routine on Windows and POSIX systems without relying on platform-specific signal exit codes.
- `npm run audit` runs `npm audit` against the committed lockfile. There are no installed third-party npm runtime dependencies; the QR Code source is bundled locally under `src/vendor/qrcode/` with its MIT notice, so authenticator setup works offline.

The integration tests cover basic startup and health checks, security response headers, static asset delivery, a path traversal probe, first-run setup, administrator authentication, cookie attributes, password-hash persistence, content-type validation, cross-origin write rejection, room creation/join, participant state, SSE delivery, host-only close authorization, expired room tokens and failed-login throttling. They are smoke tests, not an exhaustive security test suite. See [PRODUCTION_SECURITY_REVIEW.md](PRODUCTION_SECURITY_REVIEW.md) for the scoped internal review and open production blockers.

## Manual desktop and mobile checks

On supported browsers, test at least one desktop and one mobile viewport:

1. Open initial setup from the host computer using the loopback URL, choose an administrator username and password, and confirm the password.
2. Scan the locally rendered TOTP QR code, verify the six-digit authenticator code and save the ten one-time recovery codes.
3. Log out and back in using the username, password and a fresh TOTP code.
4. Create a classroom and a team room.
5. Join a room from a second browser/device on the same LAN.
6. Confirm room code, invite link, participant count and session dashboard.
7. Send chat messages, reactions and notes; add a marker.
8. Verify that non-host participants cannot end the room.
9. Test Light → Dark → System theme cycling and logo contrast.
10. Join a meeting and use the theme button immediately left of **Share invite**; confirm Light/Dark/System changes match Home and synchronize to another open tab.
11. Confirm the empty shared-canvas icon, label, ready heading, explanation and **Share your screen** action remain centered at desktop, tablet and mobile viewport sizes.
12. Check narrow mobile, tablet and wide desktop layouts, keyboard focus and scroll behavior.
13. Leave/end the room and confirm temporary room content is cleared.
14. Test password recovery from a disposable host using a TOTP code, then test an unused recovery code and verify that it cannot be reused.

For camera, microphone and display capture, use the Windows local HTTPS origin after installing and fingerprint-verifying the SPECRI root CA on each remote device. Use the certificate onboarding portal only on a trusted LAN. On non-Windows deployments provide a trusted certificate manually.

The automated suite includes a signed-LiveKit-token test using a test API secret. It does not start a LiveKit container or exercise actual WebRTC forwarding. Run `tools/install-livekit-sfu.ps1` and use the physical media test plan for that validation.

## Real LAN checks

A same-machine loopback test does not validate Wi-Fi. Open `/lan-check.html` from a separate physical device using the host's printed numeric LAN IPv4 address or the direct-IP QR code. Then use [REAL_DEVICE_LAN_TESTING.md](REAL_DEVICE_LAN_TESTING.md) to test room joining, bidirectional chat, notes, reactions, markers, room closure, HTTPS media, firewall behavior, client isolation, VLAN rules and mDNS fallback. Record the actual device/OS/browser/network and results; do not label this complete until the physical test has been run.

## Synthetic control-plane load test

The existing `tools/load-test.js` simulates participant joins and SSE chat fan-out. It can exercise many control-plane clients on a single test host, but it does not use real browsers or media streams.

The load test signs in through the normal username/password/TOTP flow. It supports HTTPS; set `NODE_EXTRA_CA_CERTS` to the host `root-ca.pem` file before starting Node so the client trusts the local CA. Run it only against a disposable test instance and a temporary test data directory. On Windows PowerShell, after enrolling a test TOTP authenticator, you can load the secret from the test host configuration file (never copy it into Git):

```powershell
$configPath = Join-Path $env:LOCALAPPDATA 'SPECRI\data\config.json'
$config = Get-Content $configPath -Raw | ConvertFrom-Json
$securePassword = Read-Host 'Test administrator password' -AsSecureString
$env:SPECRI_ADMIN_USERNAME = $config.adminUsername
$env:SPECRI_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $securePassword).Password
$env:SPECRI_ADMIN_TOTP_SECRET = $config.totpSecret
$env:SPECRI_TEST_USERS = '1000'
$env:SPECRI_URL = 'https://127.0.0.1:9393'
$env:NODE_EXTRA_CA_CERTS = Join-Path $env:LOCALAPPDATA 'SPECRI\data\certs\root-ca.pem'
node .\tools\load-test.js
Remove-Item Env:SPECRI_ADMIN_USERNAME, Env:SPECRI_ADMIN_PASSWORD, Env:SPECRI_ADMIN_TOTP_SECRET, Env:SPECRI_TEST_USERS, Env:SPECRI_URL, Env:NODE_EXTRA_CA_CERTS -ErrorAction SilentlyContinue
```

If you have just used the authenticator code to sign in, wait for the next 30-second TOTP period before running the script because SPECRI rejects replayed time-step codes.

Use a temporary data directory and a dedicated port. Do not run the tool against a live room or production service. Record host CPU, memory, Node.js version and test settings with any results.

The v2.19.2 validation run joined 1,000 synthetic participants (1,001 total including the host), opened 1,001 SSE streams and delivered the test chat event to all 1,001 streams. It ran on Node.js 22.16.0 inside a Linux container with the SPECRI process and synthetic clients on the same test host. This runtime is below the declared Node.js 22.21+ minimum. The result is repeatable control-plane evidence for that test environment, not a capacity guarantee; it does not test 1,001 physical devices, Wi-Fi clients, independent host hardware, browser rendering or media tracks.

A synthetic result such as 1,001 SSE clients is not evidence of 1,001 concurrent media users, Wi-Fi clients or classroom screens. A real 1,000-viewer media benchmark requires an SFU, physical/network load, representative devices and end-to-end quality metrics. See [`SCALING.md`](SCALING.md). The physical-device test kit and instructions are in [`REAL_DEVICE_LAN_TESTING.md`](REAL_DEVICE_LAN_TESTING.md).

## Real device and media evidence

See [`REAL_DEVICE_LAN_TESTING.md`](REAL_DEVICE_LAN_TESTING.md). Its checklist is intentionally marked pending until Android/iOS devices are tested on the actual target Wi-Fi. Synthetic streams and local TLS integration tests cannot verify AP isolation, mobile OS sleep/wake behavior, camera permissions, Wi-Fi jitter or physical media throughput.

## CI

`.github/workflows/ci.yml` runs static syntax checks, integration tests and dependency audit on pushes and pull requests. The CodeQL workflow analyzes JavaScript/TypeScript source where GitHub code scanning is available. Repository owners must still enable GitHub security settings in repository settings; workflow files alone cannot turn those account/repository features on.


## Authenticator and password-recovery coverage

The automated smoke suite verifies that first-run account creation requires authenticator enrollment, the QR endpoint is not public, the generated QR SVG encodes the same `otpauth://` URI returned to the pending administrator, an enrollment-only session cannot access the dashboard, and a valid TOTP code enables 2FA. It also checks that TOTP state persists across server restarts, password-only login is rejected after enrollment, password recovery accepts a one-time recovery code, recovery codes are consumed on use, and the new password works with the authenticator factor.

The QR enrollment graphic is additionally decoded in the development validation workflow against the returned `otpauth://` URI. This verifies that the QR payload is readable and not merely a syntactically valid SVG. Manual validation is still required with actual authenticator applications on supported mobile devices.

## LAN URL and hostname-resolution regression coverage

SPECRI 2.19.4 disables mDNS advertisement by default, prefers private LAN IPv4 addresses from Wi-Fi/Ethernet adapters, and generates numeric-IP QR codes for the dashboard and room invitations. Automated tests cover the QR endpoint and default bootstrap behavior. Actual phone/browser network reachability still requires testing on the target Wi-Fi network.


## SPECRI 2.19.4 networking changes

- mDNS advertisement is opt-in (`SPECRI_MDNS=1`) and disabled by default.
- Private LAN IPv4 selection excludes link-local/public addresses and prefers Wi-Fi/Ethernet over named virtual/VPN adapters where possible.
- `/api/lan-qr.svg` generates a QR for a currently detected LAN IPv4 URL and a restricted application path (`/` or a six-character room join path).
- `Setup-Firewall.bat` creates an optional Windows firewall rule scoped to Private profiles, `LocalSubnet`, and TCP `9393–9404`; `Remove-Firewall.bat` removes it.
- Automated tests verify that default bootstrap does not advertise an mDNS hostname and that the QR endpoint only accepts a currently detected LAN address and an allowed path.
- Physical phone-to-host LAN verification remains pending until run on the target devices and Wi-Fi network.


## Role selection and participant entry (2.19.5)

Automated smoke tests check that the root UI renders a role chooser before administrator login, that Administrator opens setup/sign-in, and that Participant can enter a six-character room code, display name and optional room password. Direct `/join/<code>` invitations and `/room/<code>` remembered-token routes remain direct participant paths. Physical browser interaction across desktop and mobile should still be checked on the target devices.

## Mobile layout refinement (2.19.6)

The responsive stylesheet now uses a compact brand header on role selection, administrator authentication, participant joining, TOTP enrollment and recovery screens. On phones, dashboard navigation is fixed to a safe-area-aware bottom bar. Meeting rooms stack the shared-screen stage, touch-friendly controls and the People/Chat/Notes panel vertically. Dialogs use scrollable bottom-sheet layouts.

Manual phone validation is still required at minimum widths of 320px, 360px, 390px and 430px, in both Light and Dark themes. Verify safe-area spacing, browser address/status bars, virtual keyboard focus, no horizontal overflow, all touch targets, bottom navigation visibility, table horizontal scrolling, chat composer visibility and modal scrolling. Test at least one iOS Safari and one Android Chrome device when available.

## v2.20 transport and media additions

- Windows `Start.bat` runs a PowerShell local-CA/leaf-certificate provisioner and serves the main app over HTTPS by default.
- A minimal HTTP certificate portal (default TCP 9394) serves the public CA certificate only; the SHA-256 fingerprint must be compared against the host terminal before installing the CA on a client.
- Optional self-hosted LiveKit setup is available through `tools/install-livekit-sfu.ps1`; tests verify backend JWT signing but do not start the SFU or prove media capacity.
- The frontend reconnects SSE and refreshes room state when mobile tabs resume or network connectivity returns. Physical mobile validation remains pending.

## v2.21.0 meeting media UX checks

Automated coverage now verifies:
- Classroom LiveKit JWTs allow microphone and camera sources but not screen-share sources for non-host participants.
- The authenticated media-state API validates source names and broadcasts room state over SSE.
- Reactions are emitted as transient `reaction` events and are not inserted into chat history.
- The UI renders persistent participant gallery tiles, host presentation-ended messaging and floating reaction animations.

Physical-device checks remain required: tap the microphone control on Android Chrome and iOS Safari and confirm each browser displays its native permission prompt when permission is not yet granted; verify microphone audio reaches another participant; turn cameras on/off and confirm the video grid falls back to each user's name/avatar; stop host screen sharing and confirm `Host stopped screen sharing.` appears; send each reaction and verify it floats over the stage without appearing in chat.

## v2.21.1 gallery layout checks

Automated UI regressions verify that: the default meeting view collapses the unused shared-workspace stage; the participant gallery is the primary view before presentation; an active screen-only presenter is omitted from the lower gallery to avoid duplicating the shared screen; a presenter's camera tile remains visible when camera and screen sharing are both active; and a compact presentation-ended banner appears after sharing stops.

Manual checks: join a room with one, two, three, six and nine participants; confirm the gallery uses a balanced responsive grid; start screen sharing with the host camera off and verify the host's screen appears only in the stage, not as a second gallery tile; enable the host camera while sharing and verify only the camera feed appears in the host tile; stop sharing and verify the host's name/avatar returns to the gallery and the presentation-ended banner appears. Repeat at desktop width and on 320px, 390px and tablet-width viewports, in Light and Dark themes.
