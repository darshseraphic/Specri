/*
 * SPECRI optional SFU client dependency helper.
 * Copyright (C) 2026 darshseraphic
 * SPDX-License-Identifier: AGPL-3.0-only
 */
'use strict';

const sdkSpec = require('./livekit-sdk/package.json');
const REQUIRED_SDK_VERSION = sdkSpec.dependencies['livekit-client'];
const EXPECTED_BUNDLE = 'livekit-client.umd.min.js';

if (require.main === module) {
  console.log(`SPECRI vendors ${EXPECTED_BUNDLE} from livekit-client@${REQUIRED_SDK_VERSION} for offline runtime use.`);
  console.log('Run tools/install-livekit-sfu.ps1 on Windows to install the bundle and start the self-hosted SFU.');
}

module.exports = { REQUIRED_SDK_VERSION, EXPECTED_BUNDLE };
