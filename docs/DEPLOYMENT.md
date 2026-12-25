# Deployment and LAN networking

Copyright (C) 2026 darshseraphic. Licensed under GNU AGPL-3.0-only; see [`../LICENSE`](../LICENSE).

This guide describes the current single-host HTTP demo and the boundaries to consider when operating it on a local network. It is not a production hardening guide.

## Host binding and ports

By default, SPECRI binds to `0.0.0.0` so devices on reachable network interfaces can connect. The preferred TCP port is `9393`. If the port is in use, the server can try subsequent ports when `AUTO_PORT_FALLBACK=1` or when `PORT` is not explicitly set. Set `PORT=0` to let the operating system allocate an available port.

Use `.env.example` as the configuration template. Keep `.env` out of version control. SPECRI stores the administrator username, salted password hash, TOTP secret and recovery-code hashes in the operating system application-data directory by default, outside the repository. The TOTP secret must remain readable by the host process to verify authenticator codes; protect the host account and backups. On Windows the default is `%LOCALAPPDATA%\SPECRI\data\config.json`; use `SPECRI_DATA_DIR` only when you need a custom persistent location.

## Windows Firewall

When Windows asks whether Node.js may accept inbound connections, allow it only on the **Private** network profile when this is appropriate for your environment. Do not create a broad Public-network rule. If the host network is classified as Public, review the network profile and firewall policy rather than blindly allowing all inbound traffic.

## Client isolation, VLANs and Wi-Fi

Same SSID does not guarantee direct client connectivity. Guest Wi-Fi, access-point client isolation, VLAN segmentation, wireless controller policies and endpoint firewalls may block traffic between the host and participants. Ask the network administrator to permit TCP port `9393` (or the actual fallback port) from the participant subnet to the host. mDNS is optional and disabled by default. If explicitly enabled, permit UDP `5353` multicast where the network policy allows it. Numeric IPv4 URLs avoid mDNS name-resolution dependency, but still require TCP reachability from the participant subnet to the host. Some guest networks and access points isolate wireless clients.

## Local address selection

At startup, SPECRI prints numeric private LAN IPv4 addresses (the recommended phone path). The dashboard also displays a QR code encoding the selected numeric URL. Optional `.local` mDNS advertisement is disabled by default; enable it only with `SPECRI_MDNS=1` when you have verified client support. Multi-homed hosts may have several interfaces (for example Ethernet, Wi-Fi, VPN or virtual adapters). Select the address reachable from participant devices. Do not share a loopback address such as `127.0.0.1` with other devices.

## HTTPS and reverse proxies

The built-in HTTP server does not provision TLS certificates. For browser media features on remote LAN devices, use a trusted HTTPS endpoint. A trusted reverse proxy can terminate HTTPS and forward requests to the SPECRI HTTP listener on a protected host interface.

If TLS is terminated at a proxy, set:

```dotenv
SPECRI_TRUST_PROXY=1
SPECRI_COOKIE_SECURE=1
```

Only do this when the proxy is trusted, reachable only through a controlled path, and configured to set/overwrite `X-Forwarded-Proto`. Do not expose the backend directly to untrusted clients while trusting arbitrary forwarded headers. Configure the proxy to preserve streaming responses and disable buffering for `/api/room/events` (SSE). Ensure the proxy idle timeout is longer than the event-stream heartbeat interval.

## Exposure warning

Do not port-forward the demo's HTTP port to the public internet. Plain HTTP does not protect passwords, cookies or room tokens in transit. Read [`../SECURITY.md`](../SECURITY.md) before any deployment beyond a trusted private LAN.

## Capacity and topology

One SPECRI process owns its own rooms and session state. Two servers do not discover or share rooms. The current media mode is peer-to-peer mesh for up to six participants. See [`SCALING.md`](SCALING.md) for the planned SFU/Redis/PostgreSQL target and the 1,000-viewer benchmark gates.


## Authenticator enrollment and password recovery

First-run setup generates a TOTP secret and requires the administrator to enroll an authenticator before accessing the dashboard. The enrollment QR is generated locally and delivered only to the temporary enrollment-only session. Perform initial enrollment from the host computer's browser when possible. The server stores the TOTP secret in its persistent configuration directory, so access to the host account and that directory must be restricted.

The built-in server uses HTTP by default. If an administrator signs in or resets a password from another LAN device over HTTP, the password and one-time code are not protected by TLS while crossing the network. Use trusted HTTPS before administering SPECRI from an untrusted or shared network. Save the one-time recovery codes in a secure location separate from the host.


### Windows Firewall helper

`Setup-Firewall.bat` requests administrator permission and creates a narrowly scoped inbound rule for TCP ports `9393–9404`, remote `LocalSubnet`, and the Windows **Private** profile only. It does not open public profiles or router ports. Use `Remove-Firewall.bat` to remove the rule. If the host uses a custom port outside that range, adjust the rule before relying on it.


## Entry roles

The root page presents Administrator and Participant paths. The administrator path is available only through the local host's normal setup/login rules. Participants can join by session code or a direct `/join/<code>` invitation and do not need an administrator account. A room password remains required when configured by the host.
