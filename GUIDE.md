# SPECRI user guide

Copyright (C) 2026 darshseraphic. Licensed under GNU AGPL-3.0-only; see [`LICENSE`](LICENSE).

This guide covers the current SPECRI demo. Some controls and roadmap items may change; refer to [`README.md`](README.md) for the shipped-feature list and [`ROADMAP.md`](ROADMAP.md) for planned work.

## 1. Requirements

- Node.js 22.22 or newer.
- Windows 10/11 for the supplied `Start.bat` launcher.
- A private Wi-Fi or wired LAN where participant devices can reach the host computer.
- A current browser on desktop, tablet or mobile.

## 2. Start the host

### Windows

1. Download or clone the repository and extract it if required.
2. Install Node.js 22.22 or newer.
3. Optional: copy `.env.example` to `.env` and change settings.
4. Double-click `Start.bat`.
5. Keep the terminal window open while the server is running.
6. Open the HTTPS `This computer` URL printed in the terminal (normally `https://127.0.0.1:9393`). The launcher also prints the phone certificate-onboarding URL (normally `http://<HOST-LAN-IP>:9394`).
7. For each remote phone/tablet, open the onboarding portal on the same trusted Wi-Fi, download `SPECRI-LAN-Root-CA.cer`, compare the SHA-256 fingerprint with the host terminal, install it as a trusted CA certificate in device settings, then reopen the browser and use the HTTPS LAN URL. On iOS, enable full trust under Settings → General → About → Certificate Trust Settings. On Android, install it under Security / Encryption & credentials → CA certificate; labels vary by manufacturer.
8. On first launch, use the `This computer` loopback URL on the host computer. Remote LAN clients cannot claim the first administrator account or complete its authenticator enrollment. Choose an administrator username and create/confirm a password with at least eight characters. SPECRI then displays an authenticator QR code; scan it, enter a six-digit code and save the ten one-time recovery codes before continuing. On later launches, enter the username, password and current authenticator code (or an unused recovery code) to sign in. The theme button on the authentication screen cycles through Light, Dark and System.

### Manual start / macOS / Linux

Run `npm ci` first. The supplied automatic certificate provisioner is Windows-specific. On macOS/Linux, configure `SPECRI_TLS_PFX`, `SPECRI_TLS_PASSWORD_FILE` and `SPECRI_TLS_ROOT_CERT_FILE` with a trusted certificate containing SANs for every LAN IP/hostname before running `npm start`. See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md). Set `SPECRI_HTTPS=0` only for isolated development/test use; remote browser media will not work over ordinary LAN HTTP.

To stop the server, press `Ctrl+C` in the terminal that started it. Active rooms and room content are temporary and disappear when the process stops.

## 3. Choose how to enter SPECRI

When someone opens the main SPECRI address, the first screen asks **Who are you?** and offers two entry paths:

- **Administrator** opens the host setup screen on a new installation, or the administrator sign-in screen on an established installation. Administrators create and manage sessions, participants and host settings. An already-authenticated administrator may be taken directly to the dashboard.
- **Participant** opens the session join form. Enter the six-character session code, a display name and the room password if the host configured one. Select **Join session** to enter the room directly; the participant does not need an administrator account.

SPECRI remembers the participant display name in that browser to make later joins faster. The saved name stays in that browser's local storage and is not shared with the host until the participant joins a room. Participants can change it before joining. A session code identifies the room; it is not a substitute for a room password when the host has enabled one.

If the host shares a direct invitation link such as `/join/AB12CD`, opening it takes the participant straight to that room's join form with the code already filled in. The administrator login is not shown for participant invitation links.

## 4. Connect devices on the LAN

1. Connect the host and participant devices to the same reachable Wi-Fi or wired LAN.
2. On the phone, scan the **certificate setup QR** from Dashboard → View network links, or open the setup URL printed by the host, e.g. `http://192.168.1.20:9394`.
3. Download the SPECRI root certificate, compare its SHA-256 fingerprint with the value printed in the host terminal, install it in the device's trusted CA store, then reopen the browser.
4. Scan the **secure SPECRI QR** or use the numeric HTTPS LAN address, e.g. `https://192.168.1.20:9393`. Do not use `specri.local` unless mDNS has been independently verified.
5. Enter the room code or open the complete invitation link. Enter your display name and room password if configured.

Do not use a loopback address such as `127.0.0.1` from a second device; it refers to the device making the request. `DNS_PROBE_FINISHED_NXDOMAIN` means a hostname was used and not resolved. A certificate warning means the root CA is not trusted or the URL is not covered by the leaf certificate. A timeout/refused error points to firewall, wrong port or Wi-Fi/AP client isolation. A trusted HTTPS origin is required for camera, microphone and screen capture on remote devices.

## 5. Administrator dashboard

### Overview

Shows the active local sessions and current participant totals for this SPECRI server process. The count is not a discovery of every SPECRI server running on the Wi-Fi network.

### Live sessions

Lists the rooms currently hosted by this process. Hosts can inspect room details and open the room workspace.

### Participants

Shows a searchable, paginated directory of participants across the current server's rooms. The API returns bounded pages rather than downloading every row at once.

### Theme control

The theme button cycles through Light, Dark and System. System mode follows the operating system's appearance preference.

The same theme button is available inside a meeting, immediately to the left of **Share invite**. Changing it updates the current meeting and saves the preference used by Home; an already-open SPECRI tab also follows theme changes. The empty shared canvas centers its room-ready message and **Share your screen** action in the stage.

## 6. Create and manage a room

1. Select **Start a session**.
2. Choose a classroom or team room.
3. Enter a descriptive room name.
4. Optionally set a room password.
5. Create the session and share the invite link or six-character room code.
6. Use **End session** to close the room for everyone.

The current server holds rooms in memory. There is no permanent meeting archive or database in this release.

## 7. Collaboration features

Depending on browser permissions and network conditions, room members can use:

- Temporary chat and emoji reactions.
- Shared notes.
- Screen markers/annotations on the shared stage.
- Browser screen sharing and local viewing controls.
- Microphone/camera controls for small WebRTC rooms (up to six participants).

The participant list and chat UI intentionally show bounded previews. The total participant count may exceed the visible preview count. Mobile browsers may suspend SSE while a tab is backgrounded; SPECRI refreshes state and reconnects when the page becomes visible or the device returns online, but test this behavior on target phones.

## 8. Media, HTTPS and the optional SFU

On Windows, `Start.bat` provisions local HTTPS automatically. The host browser trusts the generated CA. Each phone/tablet must install the public root certificate from the onboarding portal and compare its SHA-256 fingerprint with the host terminal first. The onboarding portal is HTTP-only because the phone cannot trust the host certificate before installing it; never use the portal on guest or untrusted Wi-Fi and do not skip fingerprint verification. Non-Windows deployments must provide their own trusted TLS certificate as described in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

Without the optional SFU, WebRTC peer-to-peer media is limited to six participants. To enable the self-hosted LiveKit SFU on Windows, install Docker Desktop 4.34+ and enable host networking, then run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools\install-livekit-sfu.ps1
```

This downloads the LiveKit browser SDK and server image once, creates a local random API key/secret in `.env` and `deploy/livekit-server.yaml`, copies the SDK into `public/vendor/`, and starts LiveKit locally. Restart SPECRI. The runtime does not use a hosted SFU or CDN. Run `Setup-Firewall.bat` as Administrator to allow only Private-profile LocalSubnet access to the configured media ports. LiveKit supports the SFU data path, but no 1,000-viewer capacity claim is made until the target hardware and network are benchmarked. The local deployment does not include TURN; restrictive or routed networks may need further configuration.

## 9. Temporary data and local configuration

- The administrator username, salted password hash, TOTP secret and recovery-code hashes are stored persistently in the host OS application-data directory. On Windows, the default path is `%LOCALAPPDATA%\SPECRI\data\config.json`. The TOTP secret must remain readable by the host so it can verify codes; protect the host account and the data directory.
- Administrator sessions, room tokens, participants, chat, notes, reactions and room events live in memory.
- Restarting or updating SPECRI clears active rooms and sessions but preserves the administrator account configuration. Credentials are configured once for the host data directory; they are not stored in a participant browser.
- Keep `.env` and the host configuration directory private. Do not commit or share them.

To reset first-run administrator setup, stop SPECRI and remove `config.json` from the persistent host data directory only when you intentionally want to discard the current administrator account, authenticator and password configuration. This re-enables first-time setup for that host data directory. This is a destructive host-operator action, not the normal forgotten-password workflow.

### Delete all SPECRI data and start over

SPECRI keeps different kinds of data in different places. Follow this procedure on the **computer hosting SPECRI** if you want to erase its saved administrator setup and start again.

> **Warning:** This permanently removes the host administrator account configuration, including the password hash, authenticator (TOTP) secret and recovery-code hashes. You will have to create a new administrator account, enroll an authenticator again and save a new set of recovery codes. Back up the configuration directory first only if you may need to restore the existing account. Do not share that backup: it contains authentication secrets.

1. **Stop SPECRI.** In the terminal window running `Start.bat` (or `npm start`), press `Ctrl+C` and wait for the process to exit.
2. **Check for a custom data location.** Open the SPECRI installation folder and inspect `.env`. If `SPECRI_DATA_DIR` has a non-empty value, that configured directory is where the persistent `config.json` is stored. Delete that configured directory, or at minimum its `config.json`, after confirming that it belongs to SPECRI. A relative value is resolved from the SPECRI installation folder; an absolute path is used as-is. If `SPECRI_DATA_DIR` is blank or unset, use the platform's default location below.
3. **Delete the persistent host configuration.** On Windows, press `Win+R`, enter `%LOCALAPPDATA%\SPECRI\data` and press Enter. Delete the `data` folder (or `config.json` inside it). The default file is `%LOCALAPPDATA%\SPECRI\data\config.json`. On macOS the default is `~/Library/Application Support/SPECRI/data`; on Linux it is `$XDG_DATA_HOME/specri/data`, or `~/.local/share/specri/data` when `XDG_DATA_HOME` is not set.
4. **Remove an old migrated configuration if present.** In the SPECRI repository/installation folder, check `data/config.json`. Older versions may have stored the administrator configuration there. When the default data directory is used, SPECRI can migrate this legacy file back into the host data directory on startup. Delete or move this old `data/config.json` outside the SPECRI folder as well, otherwise the previous administrator setup may be restored. Do not delete `data/README.txt` or unrelated project files just to reset the account.
5. **Optionally clear browser-local data.** In each browser/device where you used SPECRI, clear site data for the exact local address you visited, such as `https://127.0.0.1:9393` or `https://<host-lan-ip>:9393`. These are separate browser origins. This removes that browser's saved theme preference and cached room-participant tokens. It is not required to reset the host administrator account, and clearing browser data does not erase the host's configuration.
6. **Start SPECRI again.** Double-click `Start.bat` (or run `npm start`). The first-run administrator setup should appear. Choose a new username and password, scan the newly generated authenticator QR code, verify a code and store the newly generated recovery codes securely.

When the server stops, active rooms, participants, chat, notes, reactions, room tokens and live event streams are already cleared because they are held in memory. There is no persistent meeting-history database in this release. Deleting the host configuration does not delete the SPECRI application files, Node.js installation or browser data on other devices. If you use a custom `SPECRI_DATA_DIR`, make sure you delete the directory actually configured there rather than only the default Windows folder.

## 10. Capacity expectations

The configured room admission limit is an upper configuration value, not a tested capacity promise. The previous synthetic test of 1,001 control-plane clients exercised simulated joins and SSE event fan-out. It did not test 1,001 physical devices, camera streams, microphone streams or screen-share media.

The current WebRTC mesh is limited to six participants. A 1,000-viewer classroom requires an SFU-based broadcast design, trusted HTTPS/WSS and realistic benchmarks on the intended server, network and client devices. See [`docs/SCALING.md`](docs/SCALING.md).

## 11. Troubleshooting

| Problem | Checks |
| --- | --- |
| A participant cannot open the page | Confirm the host IP/port, same LAN, firewall rules, client isolation and that SPECRI is still running. |
| Port is busy | Read the port printed by SPECRI; use `PORT=0` or enable `AUTO_PORT_FALLBACK=1`. |
| Room code is not found | Confirm the host has not ended the room or stopped the server. |
| Microphone/camera/screen capture unavailable | Check browser permissions and use trusted HTTPS for remote devices. |
| Media quality fails with more people | Current mesh media supports up to six participants only. |
| Old styles/logo remain | Hard refresh with `Ctrl+Shift+R`. |
| Server reports an error | Check the original Start.bat terminal and `SECURITY.md`; redact sensitive data before sharing logs. |

For deeper network troubleshooting, see [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md). For test commands, see [`docs/TESTING.md`](docs/TESTING.md).


## Reset a forgotten administrator password

1. On the administrator sign-in screen, choose **Forgot your password?**.
2. Enter the administrator username.
3. Enter the current six-digit code from your authenticator app, or one unused recovery code.
4. Enter and confirm a new password.
5. Sign in using the new password and a fresh authenticator code.

A successful password reset revokes active administrator sessions. Each recovery code is single-use. Keep remaining recovery codes in a secure location separate from the SPECRI host. If both the authenticator and all recovery codes are unavailable, SPECRI has no built-in self-service bypass. The host operator must use a separately arranged offline recovery procedure; password-only login will remain disabled.

## Authenticator setup troubleshooting

- Ensure the phone's date and time are set automatically; TOTP codes change every 30 seconds.
- If QR scanning fails, use the **Manual setup key** displayed beneath the QR code.
- The enrollment QR is served only to the pending administrator session and is marked no-store.
- Do not send the QR code, manual key, one-time codes or recovery codes to anyone.


## Troubleshooting phone connection failures

SPECRI does not use `specri.local` by default. Some mobile browsers and Wi-Fi/router combinations do not resolve `.local` mDNS names consistently. Android's platform resolver includes mDNS `.local` support in supported builds, but that does not guarantee every browser and network path will use it. For this reason, SPECRI uses numeric LAN IPv4 addresses and QR codes as the default phone connection method. See the [Android DNS Resolver documentation](https://source.android.com/docs/core/ota/modular-system/dns-resolver#mdns-local-resolution) and the [Javalin mDNS browser notes](https://javalin.io/tutorials/mdns).

1. Make sure the phone and host computer are connected to the same non-guest Wi-Fi network.
2. On the host dashboard, choose **View network links** and scan the QR code. The secure QR contains a numeric HTTPS URL such as `https://192.168.1.25:9393`; use the separate certificate setup QR first if the device has not trusted the host CA.
3. If the numeric URL displays a timeout or connection-refused error, run `Setup-Firewall.bat` on Windows and approve the administrator prompt. It creates a rule limited to Private firewall profiles, the local subnet, and TCP ports 9393–9404.
4. Do not change a Public network profile to Private on an untrusted network. The firewall helper does not modify network profiles.
5. If the host and phone are on the same SSID but cannot connect, check router/AP settings for guest Wi-Fi, AP/client isolation, wireless isolation, VLAN separation or blocked peer-to-peer traffic.
6. On the host, run `ipconfig` and compare the adapter IP with the first SPECRI link. Use the active Wi-Fi/Ethernet adapter address, not a VPN, Docker, WSL or virtual adapter.
7. Open `https://<host-ip>:9393/lan-check.html` on the phone after the certificate is trusted and the secure app URL works.

`DNS_PROBE_FINISHED_NXDOMAIN` specifically means a hostname could not be resolved. It should not occur when the URL is a numeric IPv4 address. If it still appears, check that the browser address bar contains four numeric IPv4 octets rather than `specri.local`.

## Using SPECRI on a phone

SPECRI adapts its entry, sign-in, participant join, dashboard and meeting screens to narrow displays. Connect the phone to the same Wi-Fi network as the host, then scan the LAN QR code or open the numeric IPv4 address printed by the host. Avoid `specri.local` unless mDNS has been confirmed on that network.

On phones, the administrator dashboard navigation is in the floating bar at the bottom. Inside a meeting, use the People, Chat and Notes tabs below the shared-screen area. Rotate the phone to landscape for a wider shared-screen view. Camera, microphone and browser screen capture require the trusted HTTPS address. The separate HTTP onboarding portal serves only the public host certificate and installation instructions.


## Microphone, camera and participant gallery

In a meeting, tap **Mic off** to request microphone access. Mobile browsers show the permission prompt only after a user action. If no prompt appears, check the browser's site permissions and the phone's app-level microphone permission, then retry.

Participants appear in a video grid. When someone turns their camera off, their tile remains visible with their name and avatar. LiveKit classroom participants can use microphone and camera; the host controls screen sharing.

Use the reaction buttons to send floating emoji reactions over the shared stage. Reactions are transient visual events and are not added to the chat history.

### Classroom media permissions

With the LiveKit SFU enabled, classroom participants may publish microphone and camera tracks. Screen sharing remains reserved for the host. Tap the microphone button to trigger the device's permission prompt; mobile browsers require this explicit action and may not ask again after a permission choice has already been saved. If permission was previously denied, open the browser's site settings and the operating system's app permissions to allow microphone access.

The participant gallery keeps a named tile for each person. Camera-off participants remain visible as initials/name cards. When the host stops sharing, the stage displays **Host stopped screen sharing.** Reactions float over the stage and are not written into chat history.
