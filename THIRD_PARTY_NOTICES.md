# Third-party notices

## QRCode for JavaScript

SPECRI bundles the QR Code generation core originally authored by Kazuhiko Arase (2009), distributed under the MIT License. The included files are located in `src/vendor/qrcode/` and are used to generate authenticator enrollment QR codes locally without a remote service.

Copyright (c) 2009 Kazuhiko Arase

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Optional LiveKit browser client

When the optional SFU installer is run, SPECRI downloads `livekit-client@2.26.3` and copies its UMD browser bundle into `public/vendor/` for local serving. The SDK is distributed under its upstream license. The installer copies the license file from the installed npm package into `public/vendor/LIVEKIT-LICENSE.txt` where available. See the upstream [LiveKit JavaScript client repository](https://github.com/livekit/client-sdk-js) for the authoritative current license and notices. The LiveKit server container is a separately distributed upstream component (`livekit/livekit-server:v1.14.1`) and is governed by its upstream license.
