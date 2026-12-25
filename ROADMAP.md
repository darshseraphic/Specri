# SPECRI roadmap

Copyright (C) 2026 darshseraphic. Licensed under AGPL-3.0-only; see [LICENSE](LICENSE).

This roadmap separates current behaviour from possible future work. Priorities may change based on feedback, technical validation and maintainer capacity.

## Current baseline — early demo

- [x] Single-host Node.js HTTP server.
- [x] Windows launcher and first-run administrator username and password setup.
- [x] Temporary classroom and team rooms.
- [x] Room codes, optional room password and LAN URL display.
- [x] Participant directory, temporary chat, reactions, shared notes and markers.
- [x] SSE room event stream.
- [x] Small-room WebRTC mesh with a hard limit of six participants.
- [x] Light, Dark and System themes.
- [x] Automated server integration smoke tests and CI scaffolding.

## Near-term priorities

1. **Transport and deployment hardening** — trusted local HTTPS setup, reverse-proxy guidance, reliable shutdown, structured logs and health/readiness checks.
2. **LAN onboarding** — improved interface selection, robust join instructions and optional mDNS discovery of other SPECRI hosts.
3. **Room permissions** — teacher/host controls, read-only modes, moderation and explicit publish permissions.
4. **Reliability** — reconnect handling, SSE backpressure metrics, stale participant cleanup, load-test repeatability and browser/device test coverage.
5. **Accessibility and UX** — keyboard navigation, screen-reader labels, reduced-motion settings, focus management and mobile usability checks.
6. **File transfer design** — define size limits, content-type validation, storage policy, malware-handling expectations and cleanup before implementing file sharing.

## Large-room architecture

- [ ] Integrate a self-hostable SFU for screen broadcast and selected audio/video publishers.
- [ ] Introduce Redis for shared presence, cross-process events, throttling and room coordination.
- [ ] Introduce PostgreSQL for durable organization settings, account/role data and audit metadata where required.
- [ ] Build a signed, short-lived media token service; keep SFU secrets on the server.
- [ ] Establish trusted HTTPS/WSS, firewall and media-port configuration.
- [ ] Benchmark one 1,000-viewer room on representative server hardware, switches, Wi-Fi access points and participant devices.
- [ ] Add monitoring for CPU, memory, event-loop delay, socket count, packet throughput and media quality.

## Not a current promise

The configured per-room admission ceiling and a synthetic control-plane load test are not a promise of 1,000 concurrent real participants, nor of 1,000-person audio/video or screen sharing. Large-room media is not implemented in this demo.
