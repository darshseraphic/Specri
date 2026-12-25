Copyright (C) 2026 darshseraphic. Licensed under GNU AGPL-3.0-only; see [`../LICENSE`](../LICENSE).

# SPECRI scaling architecture — next production stage

This file describes the architecture required to move beyond the current single-process demo. It is a design target, not a claim that the demo already runs this stack.

## Target topology

```text
Desktop / mobile browsers (1,000+)
          |
          | HTTPS + WSS
          v
LAN reverse proxy / load balancer
          |
          +------------------------------+
          |                              |
          v                              v
Specri API replicas                LiveKit SFU media nodes
(auth, room control,               (WebRTC audio/video/screen)
 chat, notes, permissions)                |
          |                               |
          +---------------+---------------+
                          |
                    Redis cluster
             (presence, pub/sub, fanout,
              shared ephemeral coordination)
                          |
                    PostgreSQL
             (admin config, institutions,
              persistent policies / metadata)
```

## Responsibilities

- **Specri API:** stateless HTTP endpoints for setup, authentication, room creation, join tokens and collaboration commands. Move process-local session/room state out of `Map` objects before running multiple API replicas.
- **Redis:** shared presence TTLs, rate-limit counters, transient room metadata, and cross-replica pub/sub for chat, reactions, markers and participant events.
- **PostgreSQL:** durable institution settings, user/role records, room metadata and audit records where retention is required. Ephemeral room content should have explicit TTL/cleanup rules.
- **LiveKit SFU:** all large-room WebRTC media. A presenter publishes one screen track; participants subscribe through the SFU. Never create a full peer-to-peer mesh for a classroom.
- **Reverse proxy:** trusted local HTTPS, WebSocket upgrades, health checks and routing. Certificate trust must be provisioned to client devices for browser media capture.

## 1,000-person classroom policy

A room with 1,000 viewers should be treated as a webinar / broadcast mode, not 1,000-person open-microphone video chat:

1. Presenter screen/audio tracks are published to the SFU.
2. Participant microphones and cameras are off by default.
3. Participants send chat, reactions and questions through the Specri event layer.
4. Only selected participants are granted the ability to publish audio/video.
5. Use adaptive stream / simulcast and subscribe only to tracks the client is currently displaying.
6. Breakout rooms are separate SFU rooms with their own participant limits.

## Important capacity caveat

An SFU cluster can distribute many rooms across nodes, but a self-hosted LiveKit room must fit on a single LiveKit node. Therefore, simply adding more nodes does not automatically split one 1,000-viewer room across them. Benchmark the expected single-room bitrate, concurrent subscriptions, NIC throughput, CPU and packet rate on the exact host/network. For a large single room, capacity is bounded by the selected SFU node and its network interfaces.

## Deployment gates before claiming 1,000+ media users

- Implement and test Redis-backed shared state and pub/sub.
- Add signed, short-lived LiveKit participant tokens on the Specri backend. Never expose the LiveKit API secret in browser code.
- Integrate the browser LiveKit client SDK as a locally bundled asset so the LAN demo does not rely on a public CDN at runtime.
- Configure trusted HTTPS/WSS certificates and required UDP/TCP media ports on the LAN.
- Add rate limits, message size limits, room moderation, backpressure, server metrics and graceful shutdown.
- Run load tests with the target hardware, switch, Wi-Fi access points, browser mix and expected bitrate. Test reconnect storms and Wi-Fi client isolation too.
- Document realistic limits for viewers, publishers, breakout rooms and screen-share quality separately.

## Current demo vs target

| Capability | Current demo | Target architecture |
|---|---|---|
| Room admission | Up to 2,000 configured | Distributed admission with policy limits |
| Presence / chat / reactions | SSE, one Node process | Redis pub/sub + API replicas / WebSocket gateway |
| Participant list | 50-row preview + total | Paginated / searchable directory |
| Media for tiny rooms | WebRTC mesh, up to 6 | SFU for all rooms |
| 1,000-person screen broadcast | Not enabled | LiveKit SFU, tested on dedicated host(s) |
| Durable metadata | Local config file | PostgreSQL |
| Horizontal API scaling | Not supported yet | Stateless API replicas + Redis |
