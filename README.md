<p align="center">
  <img src="public/assets/specri-mark.png" alt="SPECRI mark" width="104" height="104" />
</p>

<h1 align="center">SPECRI</h1>

<p align="center"><strong>Your collaboration environment, running locally.</strong></p>

<p align="center">
  A local-first collaboration workspace for classrooms, computer labs, workshops and office teams.
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: AGPL-3.0-only" src="https://img.shields.io/badge/license-AGPL--3.0--only-blue.svg"></a>
  <img alt="Node.js 22.21+" src="https://img.shields.io/badge/Node.js-22.21%2B-brightgreen.svg">
  <img alt="Status: early demo" src="https://img.shields.io/badge/status-early%20demo-orange.svg">
</p>

---

## Entry experience

The main SPECRI page starts with a role selector:

- **Administrator**: opens first-run host setup or administrator sign-in.
- **Participant**: accepts a six-character session code, display name and optional room password, then joins the room directly.

Direct room invitation links continue to open the participant join flow without showing administrator sign-in. Participant display names are remembered only in the current browser to make repeat joins faster.

## What is SPECRI?

SPECRI turns a computer on a local network into a temporary collaboration workspace. A host starts the application, creates a room and shares a local link or six-character join code. Other people on the same Wi-Fi or wired LAN join from a desktop, laptop, tablet or phone using a browser.

SPECRI is designed around a simple idea: people in the same physical space should be able to collaborate without requiring an external meeting provider or an internet connection for the core local-network workflow.

Typical environments include:

- **Classrooms and computer laboratories:** a teacher can share a screen to student devices and use chat, shared notes and markers.
- **Office meeting rooms:** colleagues can join a workspace hosted on a room computer.
- **Workshops and training sessions:** participants can join temporary rooms from their own devices.
- **Small project groups:** teams can use temporary chat, notes, reactions and supported peer-to-peer media.

> **Project status:** SPECRI is an early-stage, single-process demo. It is suitable for controlled local evaluation and small-group testing. It is not a production-ready 1,000-person audio/video system. The current release does not include PostgreSQL, Redis, a media SFU, file uploads, or built-in HTTPS certificate management. An internal code-assisted security review is documented, but SPECRI has **not** received independent penetration testing or production security certification. Physical-device Wi-Fi/LAN testing must still be completed on the target network.

## Current features

| Capability | Current status |
| --- | --- |
| Windows double-click launcher | Implemented (`Start.bat`) |
| First-run administrator username and password setup | Implemented |
| Authenticator-based administrator 2FA (TOTP) | Implemented |
| One-time recovery codes and authenticator-backed password reset | Implemented |
| Administrator sign-in (username + password) and logout | Implemented |
| Entry role selector (Administrator / Participant) | Implemented |
| Direct participant join using session code, display name and optional room password | Implemented |
| Local IPv4 address listing | Implemented; not automatic cross-host discovery |
| Temporary classroom and team rooms | Implemented |
| Six-character room code and local invite link | Implemented |
| Optional room password | Implemented |
| Participant directory and pagination | Implemented |
| Temporary room chat and emoji reactions | Implemented |
| Shared notes and screen markers | Implemented |
| Browser screen sharing and screen controls | Implemented where browser permissions allow |
| LAN preflight page (`/lan-check.html`) | Added for separate-device host reachability and browser capability checks; not a substitute for end-to-end testing |
| Small-room WebRTC mesh | Implemented, limited to 6 participants |
| Server-sent events (SSE) | Implemented for realtime room events |
| Light, Dark and System themes | Implemented |
| Mobile, tablet and desktop layouts | Responsive UI implemented; manual browser/device validation is still required |
| Multi-server discovery and distributed sessions | Planned |
| PostgreSQL persistence and Redis coordination | Planned |
| SFU-based large-room media | Planned |
| File uploads and file sharing | Planned |
| Built-in local HTTPS setup | Planned |

The product may display controls and concepts that are still being refined. Refer to [`ROADMAP.md`](ROADMAP.md) for the distinction between implemented, in-progress and planned work.

## Quick start

### Requirements

- **Node.js 22.21 or newer.** The project uses Node.js built-in modules and does not require third-party runtime dependencies at this stage.
- **Windows 10/11** for the supplied `Start.bat` launcher.
- A private Wi-Fi or wired LAN that allows client devices to reach the host computer.
- A current browser on participant devices (Chrome, Edge, Firefox or Safari).

### Start on Windows

1. Download or clone this repository.
2. Extract it, if downloaded as an archive.
3. Install Node.js 22.21 or newer.
4. Optional: copy `.env.example` to `.env` and adjust the settings.
5. Double-click `Start.bat`.
6. Keep the terminal window open while the workspace is in use.
7. On the host, SPECRI opens automatically. For phones and other devices, scan the QR code from Dashboard → View network links, or use the numeric **Direct Wi-Fi / LAN IPv4** URL printed in the terminal (for example, `http://192.168.1.20:9393`). `.local` mDNS is disabled by default.
8. On first launch, complete setup from the host computer using the `This computer` loopback URL. Choose an administrator username and password, scan the generated TOTP QR code, verify a six-digit authenticator code, and save the ten one-time recovery codes.
9. On later launches, sign in with username, password and authenticator code (or an unused recovery code). Older password-only installations keep their existing password and are prompted to enroll an authenticator on the host computer the next time they sign in.
10. Create a classroom or team room and share its local invitation link or room code.

### Start from a terminal

```bash
npm start
```

Or run the server directly:

```bash
node --env-file-if-exists=.env src/server.js
```

The server uses Node.js built-in modules. There is no current runtime dependency installation step. `npm ci` is included in the standard workflow so the project can safely add pinned dependencies later without changing the development setup. The package is marked private in npm metadata to prevent accidental publication to the npm registry; this does not make the GitHub repository private.

### Join from another device

1. Connect the phone, tablet or laptop to the same Wi-Fi or wired LAN as the host.
2. Use one of the LAN URLs printed by SPECRI, for example `http://192.168.1.20:9393`.
3. Open the invitation link or enter the room code.
4. Choose a display name and enter the room password if the host configured one.

Use the numeric Direct Wi-Fi / LAN IPv4 address printed by the host, or scan the QR code in Dashboard → View network links. SPECRI disables `.local` mDNS advertisement by default because mobile browser and network resolver behavior varies. Do not use `specri.local` as the default phone address. If the numeric IP opens but times out, check the host firewall and Wi-Fi client isolation. A loopback address such as `127.0.0.1` refers to the device making the request, not the host. The host computer must remain powered on and SPECRI must remain running. Guest Wi-Fi isolation, VLAN rules or firewall policies can prevent local connections. For a device-side reachability and browser-capability preflight, open `/lan-check.html` from the participant device. Follow [`docs/REAL_DEVICE_LAN_TESTING.md`](docs/REAL_DEVICE_LAN_TESTING.md) for the full two-device test.

## Development setup

Clone the repository and work from its root directory:

```bash
git clone https://github.com/darshseraphic/specri.git
cd specri
npm ci
npm run check
npm test
npm start
```

There are no third-party dependencies in the current package manifest. The lockfile is still committed so CI and future dependency additions have a reproducible baseline.

### Useful commands

| Command | Purpose |
| --- | --- |
| `npm start` | Start the local server and load `.env` when present |
| `npm run dev` | Start with Node's file watcher |
| `npm run check` | Run syntax checks on server, frontend, load test and test files |
| `npm test` | Run automated Node.js integration tests |
| `npm run audit` | Run npm dependency vulnerability audit |
| `npm run load-test` | Run the optional synthetic control-plane load test |

For load testing, see [docs/TESTING.md](docs/TESTING.md). Never run a synthetic load test against a live session.

## Configuration

Copy `.env.example` to `.env`. The server reads `.env` through Node's `--env-file-if-exists` option.

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `9393` | Preferred HTTP port. If busy, automatic fallback tries subsequent ports. Use `0` to let the OS choose an available port. |
| `AUTO_PORT_FALLBACK` | Enabled if `PORT` is not set | Set to `1` to try subsequent ports if the preferred port is occupied. |
| `MAX_PARTICIPANTS_PER_ROOM` | `2000` | Admission limit, not a measured performance guarantee. Values are bounded by the server. |
| `SPECRI_HOST` | `0.0.0.0` | Interface to bind. `0.0.0.0` allows other LAN devices to connect. |
| `SPECRI_DATA_DIR` | OS application-data directory | Optional override for persistent host configuration. On Windows the default is `%LOCALAPPDATA%\SPECRI\data`. |
| `NO_OPEN` | Unset | Set to `1` to prevent automatic browser opening on the host. |
| `SPECRI_MDNS` | `0` | Opt in to advertising `specri.local` over mDNS. Disabled by default; use the numeric LAN IPv4 address or in-app QR code for phones. |
| `SPECRI_MDNS_HOST` | `specri` | Single-label optional mDNS hostname; available as `http://specri.local:<port>` where clients and networks support mDNS. Direct LAN IP URLs are recommended. |
| `SPECRI_SOURCE_URL` | `https://github.com/darshseraphic/specri` | Source-code link displayed in the application. |
| `SPECRI_TRUST_PROXY` | `0` | Set to `1` only behind a trusted HTTPS reverse proxy that sets `X-Forwarded-Proto`. |
| `SPECRI_COOKIE_SECURE` | `0` | Set to `1` when HTTPS is terminated by a trusted reverse proxy so the admin cookie receives `Secure`. |

The server binds to all interfaces by default to support same-network access. Numeric LAN IPv4 URLs and QR codes are the default discovery path. mDNS is an optional opt-in feature using UDP `5353`; it is disabled by default because support varies across mobile browsers and networks. The HTTP service defaults to TCP `9393` (or the next port if the preferred one is occupied). Do not expose the demo's plain HTTP port to the public internet.

## How it works

```text
Host computer
  └── Node.js HTTP server
       ├── Serves public/ (HTML, CSS, browser JavaScript and logo)
       ├── Handles setup, login and administrator session
       ├── Creates temporary rooms and participant tokens
       ├── Stores active room state in process memory
       └── Publishes room events over Server-Sent Events
              ▲
              │ HTTP APIs + SSE
              │
    Desktop / laptop / tablet / phone browsers
       ├── Room chat, notes, reactions and markers
       └── Peer-to-peer WebRTC for tiny rooms (up to 6 participants)
```

The current application is intentionally a small Node.js server with a static browser frontend and a locally bundled QR Code generator for offline authenticator enrollment. The live room state is process-local. See [`ARCHITECTURE.md`](ARCHITECTURE.md) for the implementation breakdown and [`docs/SCALING.md`](docs/SCALING.md) for a future distributed design.

## Capacity and media: read before making claims

SPECRI has separate control-plane and media-plane workloads.

- **Control plane:** room admission, participant presence, chat, shared notes, reactions and signaling. The current implementation uses a single Node.js process, in-memory maps and SSE streams.
- **Media plane:** camera, microphone and screen tracks. The current demo uses browser WebRTC peer-to-peer mesh and limits rooms to six participants.

An earlier demo snapshot reported a synthetic test of 1,001 connected control-plane clients with test-event fan-out on its test host. That historical result has not been independently reproduced against this repository-preparation snapshot. In any case, such a test is not a general capacity guarantee and does not prove that 1,000 real devices can render a page, use Wi-Fi reliably, or receive live audio/video or screen sharing.

A 1,000-viewer classroom requires an SFU-based broadcast architecture, a tested media node, sufficient network throughput, admission controls, reliable HTTPS/WSS and representative hardware/network benchmarks. Redis and PostgreSQL are also needed before horizontal API scaling or durable institutional data is introduced. See [`docs/SCALING.md`](docs/SCALING.md).

## Administrator two-factor authentication and password recovery

Complete first-time administrator setup from the host computer using the `This computer` loopback URL printed in the terminal; the setup and enrollment endpoints reject remote LAN clients. SPECRI generates a TOTP secret and displays a QR code. Scan it with an authenticator application that supports standard TOTP (`otpauth://`), then enter the current six-digit code to enable two-factor authentication. The QR code is generated locally by the host; enrollment does not call an external QR service.

After enrollment, administrator sign-in requires the username, password and current authenticator code. SPECRI accepts six-digit SHA-1 TOTP codes with a 30-second period and a one-step time-drift window. A time-step code cannot be reused after it has been accepted. Keep the host and authenticator clocks synchronized.

Immediately after enrollment, SPECRI displays ten one-time recovery codes. Save them somewhere separate from the host computer. Each code can be used once in place of an authenticator code to sign in or reset the administrator password. The plaintext recovery codes are shown only once; SPECRI stores only their SHA-256 hashes.

To reset a forgotten password, choose **Forgot your password?** on the administrator sign-in screen, enter the administrator username, a current authenticator code (or unused recovery code), and the new password twice. A successful reset revokes active administrator sessions. If both the authenticator and all recovery codes are lost, there is no built-in self-service bypass. The host operator must use a separately arranged offline recovery procedure; do not rely on password-only login.

The TOTP secret must remain available to the host so it can verify codes. It is stored in the persistent host configuration directory, which is created with restrictive permissions where supported by the operating system. Anyone who can read the host configuration or control the operating-system account running SPECRI may be able to obtain the authenticator secret. Protect the host account and make encrypted backups of the host data directory.

## Security and privacy notes

- The administrator username and salted scrypt password hash are stored on the host; the password is never stored in plaintext. Administrator sign-in also requires TOTP after enrollment, with one-time recovery codes available for emergencies. These credentials survive server restarts and application updates. On Windows, the default location is `%LOCALAPPDATA%\SPECRI\data\config.json`; the host OS account running SPECRI owns this configuration.
- Administrator cookies are HttpOnly and SameSite Strict; Secure is enabled for direct TLS or when explicitly configured behind a trusted proxy.
- State-changing requests with an Origin header are checked against the request host and protocol. Cross-site Fetch Metadata is also rejected.
- Repeated failed administrator login/setup attempts are throttled in process memory.
- Room tokens and active collaboration content are held in process memory and are cleared when the server stops.
- SPECRI defaults to TCP port `9393` and prints numeric private LAN IPv4 links. The dashboard provides QR codes that encode those numeric URLs. Optional mDNS can be enabled with `SPECRI_MDNS=1` but is not the default phone path. The server uses plain HTTP by default. This is suitable only for a trusted private LAN during evaluation. HTTPS is necessary for strong transport security and for browser media capture from remote LAN devices.

These controls do not make the demo production-secure. Review [`SECURITY.md`](SECURITY.md) before deployment and [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) before exposing the server to a network beyond a trusted lab or office LAN.

## Repository layout

```text
specri/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   ├── workflows/             # CI and CodeQL
│   ├── dependabot.yml
│   └── SECURITY_SETUP.md
├── docs/                      # Deployment, testing, scaling and GitHub release docs
├── public/
│   ├── assets/                # SPECRI symbol and asset notes
│   ├── AGPL-3.0.txt            # Browser-readable license copy
│   ├── app.js                  # Browser UI, SSE client and WebRTC mesh
│   ├── index.html              # Browser entry point
│   ├── lan-check.html          # Separate-device LAN preflight page
│   ├── lan-check.js            # Device-side LAN/browser diagnostics
│   ├── lan-check.css           # Diagnostics page styling
│   └── styles.css              # Responsive layout and themes
├── src/
│   └── server.js               # HTTP API, auth, room lifecycle and static server
├── tests/
│   └── smoke.test.js           # End-to-end integration smoke test
├── tools/
│   └── load-test.js            # Synthetic control-plane load test
├── data/                       # Local runtime configuration (not committed)
├── .editorconfig
├── .nvmrc
├── .env.example
├── .gitattributes
├── .gitignore
├── ARCHITECTURE.md
├── CHANGELOG.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── GUIDE.md
├── LICENSE
├── LICENSE.md
├── package.json
├── package-lock.json
├── README.md
├── ROADMAP.md
├── SECURITY.md
├── SUPPORT.md
└── Start.bat
```

## License and project ownership

Copyright (C) 2026 **darshseraphic**.

SPECRI is free software licensed under the **GNU Affero General Public License v3.0 only** (`AGPL-3.0-only`). See [`LICENSE`](LICENSE) for the complete license text and [`LICENSE.md`](LICENSE.md) for a plain-language project licensing summary.

AGPL allows commercial use, copying, modification and redistribution when its conditions are followed. It is not a no-sale or no-fork license. It requires source availability and the same license for covered modified versions, including the network-use requirements in section 13. The AGPL does not grant trademark rights in the SPECRI name or logo.

Maintainer: [@darshseraphic](https://github.com/darshseraphic) · [darsh.seraphic@gmail.com](mailto:darsh.seraphic@gmail.com)

## Documentation

- [GUIDE.md](GUIDE.md) — host, participant and room usage guide.
- [ARCHITECTURE.md](ARCHITECTURE.md) — current technical architecture.
- [ROADMAP.md](ROADMAP.md) — planned and in-progress work.
- [CONTRIBUTING.md](CONTRIBUTING.md) — development and pull-request workflow.
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community expectations.
- [SECURITY.md](SECURITY.md) — security model, known limitations and reporting.
- [SUPPORT.md](SUPPORT.md) — where to ask questions and report problems.
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — LAN and reverse-proxy deployment notes.
- [docs/TESTING.md](docs/TESTING.md) — automated and manual test plan.
- [docs/PRODUCTION_SECURITY_REVIEW.md](docs/PRODUCTION_SECURITY_REVIEW.md) — scoped internal security review and outstanding production gates.
- [docs/REAL_DEVICE_LAN_TESTING.md](docs/REAL_DEVICE_LAN_TESTING.md) — instructions for testing from physical devices on the target Wi-Fi/LAN.
- [docs/SCALING.md](docs/SCALING.md) — proposed 1,000+ viewer architecture.
- [docs/GITHUB_RELEASE.md](docs/GITHUB_RELEASE.md) — initial GitHub push, branch protection and release checklist.
- [CHANGELOG.md](CHANGELOG.md) — notable changes.
