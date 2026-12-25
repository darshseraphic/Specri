# Real-device LAN and media test plan

Copyright (C) 2026 darshseraphic. Licensed under GNU AGPL-3.0-only; see [`../LICENSE`](../LICENSE).

> **Status: test procedure is implemented; physical-device execution is still pending.** The development container cannot validate an actual Android/iOS phone, Wi-Fi access point, AP isolation policy or media quality. Do not mark these checks complete based on same-host/synthetic tests.

## Test matrix

Record actual hardware, OS/browser versions, Wi-Fi router/AP model, network profile, subnet/VLAN and results. At minimum test one Windows host, one Android Chrome device and one iPhone/iPad Safari device. Add a second desktop browser if available.

| Test case | Android Chrome | iOS Safari | Second desktop | Result / notes |
|---|---|---|---|---|
| Open HTTP certificate setup portal | Pending | Pending | Pending |  |
| Download root certificate and verify SHA-256 fingerprint | Pending | Pending | Pending |  |
| Install/trust root CA, reopen browser | Pending | Pending | Pending |  |
| HTTPS app opens without certificate warning | Pending | Pending | Pending |  |
| `window.isSecureContext` is true | Pending | Pending | Pending |  |
| Camera permission and local preview | Pending | Pending | Pending |  |
| Microphone permission and audio | Pending | Pending | Pending |  |
| Screen capture / screen-share permission | Device/browser dependent | Device/browser dependent | Pending |  |
| Join room by numeric IP / QR code | Pending | Pending | Pending |  |
| Bidirectional chat, reactions, notes | Pending | Pending | Pending |  |
| SSE update arrives while foregrounded | Pending | Pending | Pending |  |
| Lock phone / background tab for 1–5 minutes, then resume | Pending | Pending | Pending |  |
| Confirm state reconciliation after SSE reconnect | Pending | Pending | Pending |  |
| Wi-Fi roam / brief disconnect and reconnect | Pending | Pending | Pending |  |
| Peer-to-peer media in room of 2–6 people | Pending | Pending | Pending |  |
| LiveKit SFU media with at least 8 participants | Pending | Pending | Pending |  |
| 30+ viewers and one presenter screen share | Pending | Pending | Pending |  |
| Wi-Fi jitter, packet loss and glass-to-glass latency recorded | Pending | Pending | Pending |  |
| Guest Wi-Fi / AP client isolation behavior recorded | Pending | Pending | Pending |  |

## 1. Prepare the Windows host

1. Install Node.js 22.21+ or 24 LTS.
2. Connect the host to the target private Wi-Fi or wired LAN.
3. Run `Start.bat`. The launcher runs `tools/setup-local-tls.ps1`, creates/reuses a host-local root CA, trusts it for the current Windows user and issues a leaf certificate for current private IPv4 addresses.
4. Record the host's HTTPS app URL, HTTP certificate portal URL and SHA-256 root fingerprint printed in the terminal.
5. If needed, run `Setup-Firewall.bat` as Administrator on a Private profile. The helper scopes application/portal and optional media ports to `LocalSubnet`.
6. Keep the terminal open. Do not port-forward any SPECRI port.

## 2. Enroll each client device for HTTPS

1. Connect the phone/tablet to the same trusted Wi-Fi network. Disable mobile data temporarily for a Wi-Fi-only test.
2. Scan the certificate setup QR from Dashboard → View network links, or type the host's setup URL (normally `http://<HOST-LAN-IP>:9394/`).
3. Download `SPECRI-LAN-Root-CA.cer`. Compare the portal's SHA-256 fingerprint with the value printed on the Windows host. Do not install if they differ.
4. Install as a user CA certificate on Android. On iOS, install the profile and then explicitly enable full trust in Certificate Trust Settings. Device management policies may restrict user CAs.
5. Close/reopen the browser, then visit the numeric HTTPS app URL (normally `https://<HOST-LAN-IP>:9393/`).
6. Open `/lan-check.html` and record whether the page reports secure context and media API availability.

## 3. Distinguish connection failures

| Symptom | Likely area | Next check |
|---|---|---|
| `DNS_PROBE_FINISHED_NXDOMAIN` | Hostname lookup | Use the numeric IP; do not type `.local` |
| Certificate / privacy warning | Certificate trust or SAN | Verify SHA-256 fingerprint, install/trust CA, restart browser, ensure IP is in certificate |
| `ERR_CONNECTION_TIMED_OUT` | Firewall / routing / AP isolation | Verify host port, Private firewall profile, same subnet, client isolation, VLAN ACL |
| `ERR_CONNECTION_REFUSED` | Server/port | Confirm `Start.bat` is still running and use the actual printed port |
| Page loads but `isSecureContext` is false | CA trust or browser policy | Inspect device trust settings and browser certificate details |
| SSE updates stop after phone sleeps | Mobile OS suspension | Return to tab; confirm state refresh and stream reconnect; capture logs |
| WebRTC fails but app/chat works | UDP/ICE/firewall/media | Check SFU/P2P mode, host candidates, UDP range, TCP 7881, AP isolation, browser permissions |

## 4. End-to-end collaboration and mobile sleep/wake

1. Create a temporary classroom on the host.
2. Join from the phone over HTTPS and verify participant count.
3. Send messages in both directions; test reactions, notes and markers.
4. Put the phone to sleep or background the tab for 1–5 minutes. Send a message from the host while the phone is suspended.
5. Resume the phone. Verify that SPECRI refreshes the room state and the SSE stream reconnects; check whether missed content appears in the current room snapshot.
6. Repeat with screen lock, tab switching, browser reload and Wi-Fi off/on. Record time to recover and whether the participant presence was temporarily removed due to TTL.
7. Test a Wi-Fi roam between access points if applicable.

SSE and timers are under mobile OS scheduling control. SPECRI attempts recovery on `visibilitychange`, `pageshow` and `online`, but does not promise uninterrupted background notifications.

## 5. Media checks

### Peer-to-peer fallback

With the SFU disabled, use no more than six participants. Verify microphone, camera and screen share only on browsers that expose the corresponding API. Record permission prompts, track start/stop, audio playback, latency and failure messages.

### LiveKit SFU mode

1. Install Docker Desktop 4.34+ and enable host networking; run `tools/install-livekit-sfu.ps1`.
2. Restart SPECRI and confirm `/api/bootstrap` reports `livekit-sfu`. Verify the `specri-livekit` container is healthy.
3. Run `Setup-Firewall.bat` on a Private profile. Check UDP `50000–60000` and TCP `7881` are reachable within the LAN. Keep TCP `7880` host-local; client signaling must use WSS through SPECRI HTTPS.
4. Join with 8 participants and publish one screen share plus optional audio. Verify that clients receive tracks through the SFU rather than peer-mesh fan-out.
5. Scale gradually (e.g. 8, 20, 30, 50 viewers) while recording CPU, memory, NIC throughput, packet loss, jitter, frame rate and glass-to-glass latency. Stop when the chosen quality target is missed.
6. Test network interruptions and client reconnect.

Do not jump directly to 1,000 viewers without a capacity model. A LiveKit room must fit on a single media node; adding nodes alone does not split one room. Use presenter-led publishing and keep viewer microphones/cameras off for a classroom broadcast.

## 6. Network isolation / access-point checks

Test the target Wi-Fi with at least these cases: standard private SSID, guest SSID, AP/client isolation enabled/disabled, VLAN separation if used, Windows firewall Private profile, and any VPN active/inactive. Numeric IP addressing bypasses DNS/mDNS but not routing/firewall/AP policy. If cross-subnet traffic is required, plan routing and TURN explicitly; the included local profile does not configure TURN.

## 7. Evidence to keep

Record device model, OS/browser versions, host CPU/RAM/NIC, Wi-Fi/AP make/model/firmware, subnet/VLAN, SPECRI version, LiveKit image/SDK versions, media settings, timestamps, exact URLs (redact public IPs if reports are shared), browser console output with tokens/cookies removed, server logs with secrets redacted, and measurable results. Do not commit certificates, private keys, `.env`, passwords, TOTP secrets, recovery codes, room tokens or participant personal data.
