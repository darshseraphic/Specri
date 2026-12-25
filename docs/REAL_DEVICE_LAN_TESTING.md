# Real-device LAN test plan

Copyright (C) 2026 darshseraphic. Licensed under GNU AGPL-3.0-only; see [`../LICENSE`](../LICENSE).

> **Status: test kit prepared; physical-device test results are not yet recorded.** A successful loopback or same-host interface request is not a real Wi-Fi test. This plan must be run on the actual host computer and at least one separate phone/tablet/laptop on the intended network.

## Purpose

Verify that a participant device can reach a SPECRI host over Wi-Fi or wired LAN, join the same temporary room, exchange realtime events and use the supported browser features.

## Test equipment

- One Windows 10/11 host computer running SPECRI.
- One Android phone with current Chrome, or one iPhone/iPad with current Safari.
- Preferably one additional laptop/desktop with a current Chrome, Edge, Firefox or Safari browser.
- A normal private Wi-Fi network. Also test any guest Wi-Fi or VLAN where SPECRI is intended to operate.
- Optional: trusted HTTPS reverse proxy for camera, microphone and screen-capture tests on remote devices.

## Before testing

1. Install Node.js 22.21+ or 24 LTS on the host.
2. Start SPECRI with `Start.bat` or `npm start`.
3. Set the host computer's network profile to Private only when appropriate for that network.
4. If the direct numeric IPv4 URL times out or is refused, run `Setup-Firewall.bat` on Windows and approve its UAC prompt. It creates a rule only for Private profiles and the local subnet. Do not create a broad Public-profile inbound rule.
5. Record the LAN IP and port printed by SPECRI. The standard port is TCP `9393`; automatic port fallback may choose another port.
6. Keep the terminal window open for the entire test.
7. Do not expose the HTTP listener through router port forwarding.

## Test A — reachability from a separate device

On the phone/tablet/laptop, disable mobile data temporarily where practical so the test uses Wi-Fi only. Connect it to the same SSID as the SPECRI host.

Open the QR code in Dashboard → View network links, or type the numeric **Direct Wi-Fi / LAN IPv4** address printed by SPECRI in the device browser: `http://<HOST-LAN-IP>:9393/lan-check.html`. If SPECRI printed a different fallback port, use that actual port instead of `9393`.

SPECRI disables `.local` mDNS advertisement by default. Use the numeric IPv4 URL or QR code. If a numeric IPv4 URL still shows `DNS_PROBE_FINISHED_NXDOMAIN`, check the URL carefully: a numeric IPv4 URL does not require DNS and should not produce an NXDOMAIN hostname error. A timeout/refused error instead points to firewall, server binding or network isolation.

The diagnostics page checks:

- Whether this device can fetch `/api/health` from the host.
- Approximate one-request round-trip latency.
- Whether the page is running in a secure browser context.
- Whether camera/microphone/display-capture APIs are exposed by the browser (without requesting permissions).
- Whether browser local storage is writable.
- The device browser and viewport dimensions.

A PASS on this page only proves that this device can reach the host's health endpoint. It does not prove that room joining, SSE, WebRTC or media quality works.

## Test B — end-to-end room and realtime communication

1. On the host browser, sign into the SPECRI administrator dashboard.
2. Create a temporary classroom room. Add a room password for this test if you want to verify protected joins.
3. Open the room invitation URL on the phone/tablet. Enter a display name and room password if required.
4. Confirm the new participant appears in the host participant list and the room count increases.
5. Send a chat message from the phone and confirm it appears on the host.
6. Send a chat message from the host and confirm it appears on the phone.
7. Add a reaction and marker from each side where the UI permits.
8. Edit shared notes from one device and confirm the update appears on the other.
9. Leave and rejoin the room. Confirm participant presence updates without requiring a server restart.
10. End the room from the host and confirm the participant device receives the room-closed state and cannot continue using the old room token.
11. Repeat with a second physical participant device if possible.

## Test C — media permissions (trusted HTTPS required for remote devices)

The current built-in server uses HTTP by default. On remote LAN devices, browser camera, microphone and screen-capture APIs may be unavailable or blocked unless the origin is a trusted secure context.

1. Configure a trusted HTTPS reverse proxy in front of SPECRI using a certificate trusted by the participant devices.
2. Configure `SPECRI_TRUST_PROXY=1` and `SPECRI_COOKIE_SECURE=1` only when the proxy is trusted and overwrites forwarded protocol headers.
3. Verify the proxy preserves SSE streaming for `/api/room/events` and disables buffering for that path.
4. Join a room from the host and remote device.
5. Test microphone, camera and screen sharing with explicit user permission.
6. Verify the browser displays the correct sharing state, remote video/screen content and stop-sharing behavior.
7. Test reconnect after switching Wi-Fi or briefly suspending the device.

The current peer-to-peer mesh supports only small rooms (up to six participants) and uses no configured STUN/TURN servers in this demo. Do not use this test as evidence of large-class media support.

## Test D — network isolation and firewall scenarios

Run each scenario separately and record the result:

- Standard private Wi-Fi, host and participant on the same subnet.
- Guest Wi-Fi with client isolation enabled (expect a connection failure if isolation blocks peers).
- Different VLANs/subnets (expect success only when the network administrator permits the relevant route and TCP port).
- Windows Firewall Private profile allowed, then denied (confirm behavior matches the rule).
- mDNS disabled, unavailable on the phone/browser, or multicast blocked (use the Direct LAN IP; `DNS_PROBE_FINISHED_NXDOMAIN` indicates this hostname-resolution case).
- Wired host with Wi-Fi participant, where supported by the router/switch policy.

## Results record

Copy this table into the test report and fill it with real observations. Do not mark a test as passed based only on a simulated or same-machine test.

| Field | Value |
|---|---|
| Test date and time | Not recorded |
| SPECRI commit/version | 2.19.4 or the exact commit under test |
| Host OS and version | Not recorded |
| Host Node.js version | Not recorded |
| Router/access point model and firmware | Not recorded |
| Wi-Fi band / SSID type (private or guest) | Not recorded |
| Host LAN IP / port | Not recorded |
| Participant device and OS | Not recorded |
| Browser and version | Not recorded |
| `/lan-check.html` result | Not recorded |
| Participant join result | Not recorded |
| Bidirectional chat result | Not recorded |
| Notes / reactions / markers result | Not recorded |
| Room close / token invalidation result | Not recorded |
| HTTPS media result, if tested | Not recorded |
| Firewall / isolation / mDNS observations | Not recorded |
| Sanitized screenshots/logs reference | Not recorded |

## Privacy and safety

Do not attach administrator configuration files, TOTP secrets, recovery codes, passwords, cookies, room tokens or private participant content to the report. Use a disposable test account and temporary test room where possible. Remove any test data after completion.


## Interpreting the browser error

- `DNS_PROBE_FINISHED_NXDOMAIN`: the browser tried to resolve a hostname. Check that the URL is a numeric address (for example `http://192.168.1.25:9393`) and not `specri.local`.
- `ERR_CONNECTION_TIMED_OUT`: the IP was selected but the TCP connection did not complete. Check Windows Firewall, router client isolation, VLANs and that SPECRI is still running.
- `ERR_CONNECTION_REFUSED`: the host was reachable but nothing accepted the selected port, or SPECRI is listening on a different fallback port. Use the port printed in the host terminal.
- `ERR_ADDRESS_UNREACHABLE`: the device has no route to that LAN address or is on a different/isolated network.

For an actual phone test, capture the exact URL type (hostname vs numeric IP), the browser error, host IP/port, active Windows network profile and Wi-Fi SSID type (private vs guest). Do not share passwords, TOTP data, cookies or recovery codes.
