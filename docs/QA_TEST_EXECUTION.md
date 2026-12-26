# SPECRI field-test kit

Copyright (C) 2026 darshseraphic. Licensed under GNU AGPL-3.0-only; see [`../LICENSE`](../LICENSE).

This additive kit improves evidence collection for the pending physical-device, LAN and media tests. It does not mark tests complete and does not modify application authentication, TLS provisioning, room handling or media signalling.

## Added files

- `public/field-test.html`, `public/field-test.css`, `public/field-test.js`: browser-side field test. The existing static-file server serves these files without a new API route.
- `tools/diagnose-lan.ps1`: read-only Windows host report for adapters, IPv4 addresses, firewall profiles, SPECRI TCP listeners, certificate fingerprint and Docker status.
- `tools/check-livekit-readiness.ps1`: read-only LiveKit/Docker readiness report. It never prints `.env` secrets.
- `tests/field-test-assets.test.js`: checks the new static page/assets and syntax.
- `.github/workflows/field-test-kit.yml`: CI validation for the added page and checks.
- `docs/REAL_DEVICE_LAN_TESTING.md`: detailed execution matrix and evidence process.

## Start

1. Copy the files from this patch into the matching paths in the SPECRI repository.
2. Start SPECRI on the Windows host.
3. On a phone already enrolled with the SPECRI root CA, open `https://<HOST-LAN-IP>:9393/field-test.html`.
4. Run host diagnostics from the repository root:

   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File tools/diagnose-lan.ps1
   ```

5. When testing SFU mode, also run:

   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File tools/check-livekit-readiness.ps1
   ```

6. Export one browser JSON report per device and retain the host/SFU JSON reports. Review and redact them before sharing.

## What is automated vs. manual

The page can automatically check same-origin health, HTTPS secure context, API availability, device/browser properties, a short HTTP RTT sample and browser lifecycle events. Camera/microphone and display capture require user gestures and are tested by explicit buttons. Room QR scanning, two-device chat/presence, sleep/wake, roaming, AP isolation, real P2P, eight-person SFU media and RTP quality metrics remain real-device tests.

The HTTP probe's failed-request rate is not IP packet loss. Its RTT variation is not RTP jitter. Use active-call WebRTC `getStats()` / LiveKit diagnostics for media metrics.

## CI

The new workflow runs `node --check public/field-test.js` and `node --test tests/field-test-assets.test.js`. It does not provision phones, install certificates, start Docker or validate media.
