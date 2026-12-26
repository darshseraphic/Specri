# SPECRI architecture

Copyright (C) 2026 darshseraphic. Licensed under AGPL-3.0-only; see [LICENSE](LICENSE).

This document describes the current implementation, including Windows local HTTPS and the optional self-hosted LiveKit SFU integration. Distributed control-plane components remain future work.

## 1. System overview

SPECRI is a local-first browser application served by a single Node.js process. On Windows, `Start.bat` prepares a host-local certificate authority, runs the app over HTTPS and serves a separate HTTP certificate-onboarding portal. Remote devices install and trust the public root certificate once before using browser media APIs.

```mermaid
flowchart TD
    H[Host computer] --> TLS[Node.js HTTPS server :9393]
    H --> BOOT[HTTP certificate portal :9394]
    TLS --> A[Static browser assets]
    TLS --> API[HTTPS JSON API]
    API --> AUTH[Administrator auth / TOTP]
    API --> ROOMS[In-memory room state]
    ROOMS --> SSE[Server-Sent Events]
    B1[Host browser] --> TLS
    B2[Participant browser] --> TLS
    B1 <-- WebRTC peer mesh fallback --> B2
    B1 <-->|WSS through HTTPS proxy| LK[Optional local LiveKit SFU]
    B2 <-->|WSS through HTTPS proxy| LK
    B2 <-->|LAN UDP / ICE media| LK
```

## 2. Runtime components

### Backend — `src/server.js`

The backend uses Node.js built-in modules only:

- `node:https` for the secure application server and streaming responses; `node:http` for the restricted certificate-onboarding portal and development/test mode.
- `node:net` for the optional LiveKit WebSocket signaling proxy.
- `node:fs` and `node:path` for static files and local administrator configuration.
- `node:os` for local IPv4 interface enumeration and OS-specific persistent data paths.
- `node:dgram` for the optional lightweight mDNS responder. Hostname advertising is disabled by default; numeric LAN IPv4 URLs and QR codes are the default phone connection path.
- `node:crypto` for scrypt password hashing, timing-safe comparisons, random IDs and tokens.

The main secure application listens on `0.0.0.0` by default over HTTPS on preferred TCP port `9393`; a minimal HTTP certificate portal normally listens on TCP `9394`. The server can optionally advertise `specri.local` over mDNS/UDP 5353 when explicitly enabled with `SPECRI_MDNS=1`; this is disabled by default. Numeric LAN IPv4 URLs and in-app QR codes are the default phone path. `PORT` selects a preferred port; automatic fallback tries subsequent ports when enabled. Set `PORT=0` to use an ephemeral OS-assigned port, primarily useful for automated tests.

### Frontend — `public/`

- `index.html` is the browser entry point.
- `app.js` renders the screens and handles API calls, room state, SSE consumption and small-room WebRTC mesh connections.
- `styles.css` contains the responsive layout, theme variables, dialogs and scrollbars.
- The room header reuses the Home theme preference (`specri_theme`) through the same browser-local Light/Dark/System cycle; its button sits to the left of Share invite. The shared-canvas empty state is absolutely positioned and centered within the stage.
- `assets/` holds the monochrome SPECRI mark.
- `AGPL-3.0.txt` provides a local browser-readable license copy.

The frontend is framework-free vanilla JavaScript. Dynamic text inserted into HTML templates must pass through `escapeHtml`; use `textContent` or DOM APIs for plain text whenever possible.

## 3. Request and room lifecycle

1. The browser loads the static application from the host.
2. `GET /api/bootstrap` returns setup state, capacity settings, the configured source URL and discovered host IPv4 addresses.
3. On first launch, the administrator chooses a username and password for this host; SPECRI then enrolls TOTP using a local QR code. Later sign-ins require username, password and a valid TOTP or unused recovery code. The account configuration is persistent across process restarts and application updates. Password-only configurations from older releases are migrated with the compatibility username `admin`, while preserving their existing password hash.
4. The backend normalizes the username to lowercase, derives a salted scrypt password hash, creates a Base32 TOTP secret and stores the username, password salt/hash, TOTP state and recovery-code hashes in the host OS application-data directory (or an explicitly configured `SPECRI_DATA_DIR`). On Windows, the default is `%LOCALAPPDATA%\SPECRI\data\config.json`. An earlier repository-local `data/config.json` is migrated on first run when the default host data directory is selected.
5. The administrator creates a room. The backend creates a room ID, six-character join code and random host participant token.
6. Participants submit the room code, display name and optional room password. The backend issues a random room token.
7. Clients use HTTPS JSON endpoints for commands and an SSE stream for server-to-client events.
8. When a room is closed, its participant tokens and event streams are removed. All room state is in-memory and is lost when the server stops.

## 4. Authentication and authorization boundaries

| Operation | Current authorization |
| --- | --- |
| First-time setup | Only while no administrator credentials exist; collects a username/password, then requires TOTP enrollment and recovery-code acknowledgement |
| Administrator sign-in | Password plus TOTP, or one unused recovery code |
| Password reset | Administrator username plus valid TOTP or unused recovery code; resets password and revokes sessions |
| Authenticator enrollment secret / QR | Short-lived enrollment-only session; QR and secret endpoints are unavailable after activation |
| Dashboard and participant directory | Administrator session cookie |
| Create room | Administrator session cookie |
| Join room | Room code, display name and optional room password |
| Room state, chat, reactions, notes, markers and peer signaling | Participant room token |
| End room | Host participant token |
| SSE stream | Participant room token in `X-Room-Token` header |

The current model has no granular teacher/student capabilities. Any admitted participant can use the room collaboration APIs. Only the host can close the room. When SFU mode is enabled, the backend mints a room-scoped LiveKit JWT for an admitted participant; the LiveKit API secret remains in the server environment.

## 5. Realtime transport

The control-plane transport is Server-Sent Events (SSE). Clients open a streaming `fetch()` request and provide their room token in `X-Room-Token`. The server sends named events and heartbeat comments. Slow connections are disconnected rather than allowed to accumulate an unbounded response buffer. The frontend retries with backoff, refreshes room state when visibility returns and reconnects on `online` / `pageshow`; mobile OS background suspension can still interrupt delivery. All room/event maps are process-local, so the current implementation supports one server process only. LiveKit signaling uses a WebSocket upgrade proxied through the same HTTPS origin.

## 6. Media plane

When the optional LiveKit mode is disabled, rooms use browser WebRTC peer-to-peer mesh and are limited to six participants. When enabled, the backend mints a signed, room-scoped JWT and the browser joins the self-hosted LiveKit SFU. The local profile uses UDP 50000–60000 and TCP 7881 for ICE media, while signaling is proxied over WSS through SPECRI HTTPS. The local profile does not configure TURN. The SDK is downloaded once by the installer and served as a local asset; it is not fetched from a CDN at runtime.

The optional SFU is an integration, not a 1,000-viewer guarantee. LiveKit rooms must fit on one media node; capacity depends on CPU, packet throughput, bitrate, publisher/subscriber mix, access points and client hardware. See [docs/SCALING.md](docs/SCALING.md).

## 7. Data and persistence

| Data | Storage | Lifetime |
| --- | --- | --- |
| Administrator username, password salt/hash, TOTP secret and recovery-code hashes | Host OS application-data `config.json` (or `SPECRI_DATA_DIR`) | Persistent across restarts/updates until intentionally reset |
| Administrator login sessions | In-memory `Map` | Process lifetime / expiry |
| Rooms, participants and tokens | In-memory `Map` | Room lifetime / process lifetime |
| Chat, reactions, notes and markers | In-memory room fields | Room lifetime |
| SSE response streams | In-memory `Map` | Connection lifetime |

There is no PostgreSQL database or Redis service in this release. PostgreSQL is a future option for durable institution/user metadata; Redis is a future option for shared ephemeral state, pub/sub and rate-limit coordination.

## 8. Security controls

The current implementation includes a normalized host administrator username, salted scrypt password hashing, timing-safe hash comparison, cryptographically random tokens, HttpOnly/SameSite Strict admin cookies, origin checks for state-changing requests, basic in-memory throttling for administrator setup/login and protected room joins, password length bounds, request-body limits, signal payload limits, static path containment checks and browser security headers.

Important remaining limitations include manual trust installation on each phone, an HTTP-only public-certificate onboarding portal (fingerprint verification is required), non-Windows manual TLS provisioning, in-memory-only authentication sessions, single-process state, no production abuse detection, no granular room roles, no file upload route, no configured TURN and no distributed security controls. Read [SECURITY.md](SECURITY.md).

## 9. Operational boundaries

- When explicitly enabled, the mDNS responder maps `specri.local` to eligible LAN IPv4 addresses. By default, the server advertises no mDNS host name; it enumerates private LAN IPv4 addresses, prefers Wi-Fi/Ethernet over recognized virtual adapters, prints direct URLs and serves local QR codes. This is host-name resolution, not discovery or federation of other SPECRI servers.
- Client isolation, VLANs, firewall rules and host firewall profiles can prevent participants from connecting.
- Browser camera, microphone and screen-capture APIs on remote devices require a trusted secure context; install the host root CA and verify its fingerprint before media use.
- The separate onboarding portal uses HTTP only to deliver the public root certificate; it must remain on a trusted private LAN.
- The process and optional SFU must stay running for the room/media session to remain available.
- Mobile browsers may suspend SSE while backgrounded; the client reconnects and reconciles on resume, but this needs physical-device verification.
- The synthetic load test exercises the control plane only. It is not a media benchmark.


### Administrator authentication and TOTP

Administrator setup stores a scrypt password hash and a newly generated Base32 TOTP secret in the persistent host configuration. Setup creates a short-lived enrollment-only administrator session. Only that session can retrieve the enrollment secret or protected QR SVG. The QR is generated locally using the bundled QR Code implementation; no third-party network service is called.

After the administrator enters a valid six-digit code, TOTP is enabled and ten random recovery codes are generated. Only SHA-256 recovery-code hashes are persisted; the plaintext codes are returned once for display. Normal administrator sessions require password plus TOTP or one unused recovery code. The last accepted TOTP time-step counter is persisted to reject reuse of an already-accepted time-step code. Recovery codes are removed from persistent configuration after use.

Password recovery is a public API route protected by username matching, TOTP/recovery-code verification, request-origin protections and per-client rate limiting. A successful reset creates a new salted scrypt password hash and clears all in-memory administrator sessions. TOTP secrets remain in the protected host data directory because verification requires access to the original secret.


## Release assurance and LAN diagnostics

The browser-served `/lan-check.html` page provides a host reachability and capability preflight for a separate device. It does not prove full room collaboration or media quality. See [`docs/REAL_DEVICE_LAN_TESTING.md`](docs/REAL_DEVICE_LAN_TESTING.md) for the physical-device procedure and [`docs/PRODUCTION_SECURITY_REVIEW.md`](docs/PRODUCTION_SECURITY_REVIEW.md) for the scoped internal review and open security gates.

## Gallery-first meeting layout (v2.21.1)

When no participant is presenting, the meeting opens in a gallery-first layout: the empty shared-workspace stage is collapsed and the responsive participant grid becomes the primary view. When a screen share starts, the stage is shown and the gallery remains below it. A presenter who is sharing a screen with their camera off is omitted from the lower gallery so the same presentation is not duplicated as a large empty presenter tile. If the presenter has also enabled their camera, their camera feed remains visible as a normal participant tile. When sharing stops, the stage contracts to a presentation-ended banner and the presenter's name/avatar returns to the gallery.

The gallery uses one, two, three-column or four-column layouts according to the visible participant count, with a two-column layout on narrow screens. The People roster remains complete even when a screen-only presenter is omitted from the video gallery.

## Participant video, media presence and reactions (v2.21.0)

The meeting UI renders a responsive participant gallery alongside the shared-screen stage. Each room participant retains a gallery tile containing their display name and initials; a camera track replaces the avatar while the camera is active, and the tile remains when the camera stops. The side People panel is a compact grid roster.

Participant media presence is synchronized through the authenticated `POST /api/room/media-state` endpoint and the room SSE `media-state` event. Only the participant's own media flags can be updated. Supported sources are `microphone`, `camera` and `screen`. The server includes current media-state flags in bounded room-state responses. Media-state events describe UI presence only; actual media authorization and transport are enforced separately by WebRTC or LiveKit.

In LiveKit classroom rooms, participant tokens permit microphone and camera publication through `canPublishSources: ["microphone", "camera"]`; screen-share publication remains host-only. Team rooms with up to 12 participants retain all media sources. The UI starts microphone capture only after a direct participant action on the microphone control so mobile browsers can display their permission prompt.

Room reactions are ephemeral SSE events (`reaction`) rather than chat messages. The browser animates the emoji over the shared stage and does not append it to chat history. The server validates reactions against a short allowlist and does not persist them.

When a camera stops, its gallery tile falls back to the participant's name and avatar. When screen sharing stops, the stage displays a presentation-ended message (including `Host stopped screen sharing.` for the host) while participant tiles remain visible.

P2P mesh supports one outgoing video source per peer in this release; simultaneous camera and screen-share publishing requires LiveKit.

