# SPECRI roadmap

Copyright (C) 2026 darshseraphic. Licensed under AGPL-3.0-only; see [LICENSE](LICENSE).

This roadmap separates current behaviour from possible future work. Priorities may change based on feedback, technical validation and maintainer capacity.

## Current baseline — early demo

- [x] Single-host Node.js HTTPS server on Windows, with an HTTP certificate-onboarding portal.
- [x] Windows launcher and first-run administrator username and password setup.
- [x] Temporary classroom and team rooms.
- [x] Room codes, optional room password and LAN URL display.
- [x] Participant directory, temporary chat, reactions, shared notes and markers.
- [x] SSE room event stream.
- [x] Small-room WebRTC mesh fallback with a hard limit of six participants.
- [x] Windows local HTTPS certificate generation and host certificate onboarding portal.
- [x] Optional self-hosted LiveKit SFU integration with server-minted room tokens and a local browser SDK bundle path.
- [x] Mobile SSE reconnect and state reconciliation on visibility/online resume.
- [x] Light, Dark and System themes.
- [x] Shared Light/Dark/System theme control in the meeting header, plus a centered empty-state action in the shared canvas.
- [x] Automated server integration smoke tests and CI scaffolding.

## Near-term priorities

1. **Transport validation** — run the certificate enrollment flow on supported Android/iOS/desktop browsers; verify root trust, expiry, address changes and AP/client isolation.
2. **SFU validation** — run real host/client screen, audio and video sessions through LiveKit, measure reconnects and test restrictive Wi-Fi/UDP paths; add TURN only for the network environments that require it.
3. **Room permissions** — teacher/host controls, read-only modes, moderation and explicit publish permissions.
4. **Reliability** — SSE background/foreground tests, reconnection/backpressure metrics, stale participant cleanup, load-test repeatability and physical browser/device coverage.
5. **Accessibility and UX** — keyboard navigation, screen-reader labels, reduced-motion settings, focus management and mobile usability checks.
6. **File transfer design** — define size limits, content-type validation, storage policy, malware-handling expectations and cleanup before implementing file sharing.

## Large-room architecture

- [x] Integrate an optional self-hostable LiveKit SFU for screen broadcast and audio/video publishing (capacity remains unverified).
- [ ] Introduce Redis for shared presence, cross-process events, throttling and room coordination.
- [ ] Introduce PostgreSQL for durable organization settings, account/role data and audit metadata where required.
- [x] Build a server-side LiveKit token service; keep SFU secrets in the host `.env`.
- [x] Establish Windows local HTTPS/WSS, certificate trust onboarding and scoped firewall/media-port configuration; non-Windows deployments remain manual.
- [ ] Benchmark one 1,000-viewer room on representative server hardware, switches, Wi-Fi access points and participant devices.
- [ ] Add monitoring for CPU, memory, event-loop delay, socket count, packet throughput and media quality.

## Not a current promise

The configured per-room admission ceiling and a synthetic control-plane load test are not a promise of 1,000 concurrent real participants, nor of 1,000-person audio/video or screen sharing. The optional LiveKit integration is implemented but has not been benchmarked for 1,000 viewers. Physical-device LAN testing and media quality measurements remain pending.
