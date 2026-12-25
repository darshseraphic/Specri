# SPECRI architecture

Copyright (C) 2026 darshseraphic. Licensed under AGPL-3.0-only; see [LICENSE](LICENSE).

This document describes the current implementation. Future/distributed components are identified as planned rather than implemented.

## 1. System overview

SPECRI is a local-first browser application served by a single Node.js process. One computer hosts the server; devices on the same reachable LAN open the host's local URL in a browser.

```mermaid
flowchart TD
    H[Host computer] --> S[Node.js HTTP server]
    S --> A[Static browser assets]
    S --> API[HTTP JSON API]
    API --> AUTH[Administrator auth]
    API --> ROOMS[In-memory room state]
    ROOMS --> SSE[Server-Sent Events]
    B1[Host browser] <-- HTTP / SSE --> S
    B2[Participant browser] <-- HTTP / SSE --> S
    B1 <-- WebRTC peer media --> B2
```

## 2. Runtime components

### Backend — `src/server.js`

The backend uses Node.js built-in modules only:

- `node:http` for the HTTP server and streaming responses.
- `node:fs` and `node:path` for static files and local administrator configuration.
- `node:os` for local IPv4 interface enumeration and OS-specific persistent data paths.
- `node:dgram` for the optional lightweight mDNS responder. Hostname advertising is disabled by default; numeric LAN IPv4 URLs and QR codes are the default phone connection path.
- `node:crypto` for scrypt password hashing, timing-safe comparisons, random IDs and tokens.

The server listens on `0.0.0.0` by default so that other devices on the LAN can reach it. The preferred TCP port is `9393`. The server can optionally advertise `specri.local` over mDNS/UDP 5353 when explicitly enabled with `SPECRI_MDNS=1`; this is disabled by default. Numeric LAN IPv4 URLs and in-app QR codes are the default phone path. `PORT` selects a preferred port; automatic fallback tries subsequent ports when enabled. Set `PORT=0` to use an ephemeral OS-assigned port, primarily useful for automated tests.

### Frontend — `public/`

- `index.html` is the browser entry point.
- `app.js` renders the screens and handles API calls, room state, SSE consumption and small-room WebRTC mesh connections.
- `styles.css` contains the responsive layout, theme variables, dialogs and scrollbars.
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
7. Clients use HTTP JSON endpoints for commands and an SSE stream for server-to-client events.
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

The current model has no granular teacher/student capabilities. Any admitted participant can use the room collaboration APIs. Only the host can close the room.

## 5. Realtime transport

The current control-plane transport is Server-Sent Events (SSE), not WebSockets. Clients open a streaming `fetch()` request and provide their room token in `X-Room-Token`. The server sends named events and heartbeat comments. Slow connections are disconnected rather than allowed to accumulate an unbounded response buffer.

The frontend reconnects the SSE stream after interruption and performs periodic state reconciliation. All room/event maps are process-local, so the current implementation supports one server process only.

## 6. Media plane

Small rooms use browser WebRTC peer-to-peer mesh connections. The application intentionally limits this feature to six participants. There is no configured STUN/TURN infrastructure and no SFU in the current demo. Browsers and local network policy determine whether direct peer connections can be established.

A 1,000-viewer screen broadcast requires a Selective Forwarding Unit (SFU) and a webinar-like model. See [docs/SCALING.md](docs/SCALING.md).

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

Important remaining limitations include plain HTTP by default, in-memory-only authentication sessions, single-process state, no production abuse detection, no granular room roles, no file upload route and no distributed security controls. Read [SECURITY.md](SECURITY.md).

## 9. Operational boundaries

- When explicitly enabled, the mDNS responder maps `specri.local` to eligible LAN IPv4 addresses. By default, the server advertises no mDNS host name; it enumerates private LAN IPv4 addresses, prefers Wi-Fi/Ethernet over recognized virtual adapters, prints direct URLs and serves local QR codes. This is host-name resolution, not discovery or federation of other SPECRI servers.
- Client isolation, VLANs, firewall rules and host firewall profiles can prevent participants from connecting.
- Browser camera, microphone and screen-capture APIs on remote devices generally require a trusted HTTPS origin.
- The process must stay running for the room to remain available.
- The synthetic load test exercises the control plane only. It is not a media benchmark.


### Administrator authentication and TOTP

Administrator setup stores a scrypt password hash and a newly generated Base32 TOTP secret in the persistent host configuration. Setup creates a short-lived enrollment-only administrator session. Only that session can retrieve the enrollment secret or protected QR SVG. The QR is generated locally using the bundled QR Code implementation; no third-party network service is called.

After the administrator enters a valid six-digit code, TOTP is enabled and ten random recovery codes are generated. Only SHA-256 recovery-code hashes are persisted; the plaintext codes are returned once for display. Normal administrator sessions require password plus TOTP or one unused recovery code. The last accepted TOTP time-step counter is persisted to reject reuse of an already-accepted time-step code. Recovery codes are removed from persistent configuration after use.

Password recovery is a public API route protected by username matching, TOTP/recovery-code verification, request-origin protections and per-client rate limiting. A successful reset creates a new salted scrypt password hash and clears all in-memory administrator sessions. TOTP secrets remain in the protected host data directory because verification requires access to the original secret.


## Release assurance and LAN diagnostics

The browser-served `/lan-check.html` page provides a host reachability and capability preflight for a separate device. It does not prove full room collaboration or media quality. See [`docs/REAL_DEVICE_LAN_TESTING.md`](docs/REAL_DEVICE_LAN_TESTING.md) for the physical-device procedure and [`docs/PRODUCTION_SECURITY_REVIEW.md`](docs/PRODUCTION_SECURITY_REVIEW.md) for the scoped internal review and open security gates.
