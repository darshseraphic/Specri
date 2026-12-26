'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const appPath = path.join(__dirname, '..', 'public', 'app.js');
const app = fs.readFileSync(appPath, 'utf8');

test('P2P peers seed new transceivers from already-active local media', () => {
  assert.match(app, /function getActiveLocalTrack\(kind\)[\s\S]*?screenStream\?\.getVideoTracks\?\.\(\)\[0\]/);
  assert.match(app, /function addPeerMediaTransceiver\(pc, kind\)[\s\S]*?pc\.addTransceiver\(track,[\s\S]*?streams: \[getStreamForLocalTrack\(track\)\]/);
  assert.match(app, /if \(initiator\) \{\s*\/\/ Seed new peers with media that is already active\.[\s\S]*?addPeerMediaTransceiver\(pc, 'video'\);/);
});

test('P2P offer creation synchronizes current local tracks first', () => {
  assert.match(app, /async function renegotiate\(peerId\)[\s\S]*?await syncPeerLocalTracks\(peer\);[\s\S]*?createOffer\(\)/);
});

test('P2P answer path synchronizes active local tracks after receiving an offer', () => {
  assert.match(app, /setRemoteDescription\(new RTCSessionDescription\(signal\.data\)\);[\s\S]*?await syncPeerLocalTracks\(peer\);[\s\S]*?createAnswer\(\)/);
  assert.doesNotMatch(app, /for \(const transceiver of peer\.pc\.getTransceivers\(\)\) transceiver\.direction = 'sendrecv';/);
});

test('LiveKit host identification has a signed-metadata fallback', () => {
  assert.match(app, /function isHostMediaParticipant\(participant\)[\s\S]*?JSON\.parse\(participant\?\.metadata \|\| '\{\}'\)[\s\S]*?metadata\.isHost === true/);
  assert.match(app, /const isHostPeer = isHostMediaParticipant\(participant\);/);
});