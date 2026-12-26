/* Room media UX regression tests. SPDX-License-Identifier: AGPL-3.0-only */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'public', 'app.js'), 'utf8');
const server = fs.readFileSync(path.join(root, 'src', 'server.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'public', 'styles.css'), 'utf8');

test('meeting renders a video-first participant gallery with persistent name tiles', () => {
  assert.match(app, /id="participant-video-grid" class="participant-video-grid"/);
  assert.match(app, /function ensureParticipantTile\(person, destinationGrid/);
  assert.match(app, /participant-tile-avatar/);
  assert.match(app, /participant-tile-name/);
  assert.match(css, /\.participant-video-grid\s*\{/);
  assert.match(css, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
});

test('classroom LiveKit viewers can request microphone and camera, while screen sharing stays host-only', () => {
  assert.match(server, /const canPublishSources = canPublishScreen[\s\S]*\['microphone', 'camera'\]/);
  assert.match(server, /canPublishAudio: true[\s\S]*canPublishCamera: true[\s\S]*canPublishScreen/);
  assert.match(app, /async function toggleMic\(\)[\s\S]*navigator\.mediaDevices\.getUserMedia\(\{ audio: true, video: false \}\)/);
  assert.match(app, /if \(livekitMode && !livekitCanPublishAudio\)/);
  assert.doesNotMatch(app.match(/async function toggleMic\(\)[\s\S]*?\n\}/)?.[0] || '', /!livekitCanPublishScreen|!livekitCanPublishCamera/);
});

test('participant media-state events preserve tiles and announce host screen-share stop', () => {
  assert.match(server, /route === '\/api\/room\/media-state'/);
  assert.match(app, /type === 'media-state'[\s\S]*?applyParticipantMediaState/);
  assert.match(app, /function showHostStoppedScreenMessage/);
  assert.match(app, /Host stopped screen sharing\./);
  assert.match(app, /function applyParticipantMediaState/);
});

test('reactions are transient SSE events and animate over the stage instead of entering chat', () => {
  assert.match(server, /broadcastRoomEvent\(entry\.room, 'reaction', \{ reaction: event \}\)/);
  assert.match(app, /type === 'reaction'[\s\S]*?showFloatingReaction/);
  assert.match(app, /function showFloatingReaction\(reaction\)/);
  assert.match(app, /id="reaction-overlay" class="reaction-overlay"/);
  assert.match(css, /@keyframes specri-reaction-float/);
  const reactionRoute = server.match(/if \(method === 'POST' && route === '\/api\/room\/react'\) \{[\s\S]*?\n  \}/)?.[0] || '';
  assert.doesNotMatch(reactionRoute, /messages\.push/);
});


test('meeting room uses an immersive video-meeting layout and slower floating reactions', () => {
  assert.match(css, /--meet-bg:\s*var\(--bg\)/);
  assert.match(css, /grid-template-columns:\s*minmax\(0,\s*1fr\)\s*318px/);
  assert.match(css, /\.room-controls\s*\{[\s\S]*?position:\s*sticky/);
  assert.match(css, /\.room-side,[\s\S]*?background:\s*var\(--meet-surface\)/);
  assert.match(app, /id="reaction-overlay" class="reaction-overlay"/);
  assert.match(css, /animation:\s*specri-reaction-float\s+2s/);
  assert.match(css, /-22vh/);
  assert.match(app, /setTimeout\(\(\)\s*=>\s*item\.remove\(\),\s*2000\)/);
});

test('screen-only presenter is not duplicated in the participant gallery while sharing', () => {
  assert.match(app, /const galleryPeople = presentationMode === 'sharing'[\s\S]*const isScreenPresenter = media\.screen \|\| activeScreenPresenterIds\.has/);
  assert.match(app, /return !\(isScreenPresenter && !media\.camera && !isSpeaking\)/);
  assert.match(app, /function setPresentationMode\(mode\)/);
  assert.match(app, /shell\.classList\.toggle\('has-active-presentation'/);
  assert.match(app, /participant-gallery-empty/);
});

test('meeting opens in gallery-first mode and switches to the stage only while presenting', () => {
  assert.match(app, /const initialScreenIds = initialPresenters\.filter/);
  assert.match(app, /activeScreenPresenterIds = new Set\(initialScreenIds\)/);
  assert.match(app, /function showLocalPreview\(stream, caption\) \{\s*if \(currentRoom\?\.self\?\.id\) activeScreenPresenterIds\.add/);
  assert.match(app, /function showHostStoppedScreenMessage[\s\S]*setPresentationMode\('ended'\)/);
  assert.match(css, /room-shell:not\(\.has-active-presentation\):not\(\.has-presentation-ended\) \.stage/);
  assert.match(css, /participant-video-grid\[data-layout=\"grid-3\"\]/);
});


test('meeting layout caps the live-speaker strip at three and keeps overflow in the side grid', () => {
  assert.match(app, /id="speaker-video-grid" class="participant-video-grid speaker-video-grid"/);
  assert.match(app, /id="participant-video-grid" class="participant-video-grid"/);
  assert.match(app, /const activeSpeakingPeople = presentationMode === 'sharing'[\s\S]*activeSpeakerIds\.has/);
  assert.match(app, /slice\(0, MAX_VISIBLE_SPEAKERS\)/);
  assert.match(app, /const sidePeople = presentationMode === 'sharing'[\s\S]*!displayedSpeakerIds\.has/);
  assert.match(app, /const MAX_VISIBLE_SPEAKERS = 3/);
  assert.match(app, /const P2P_SPEAKER_RELEASE_MS = 320/);
  assert.match(app, /now - lastActiveAt < P2P_SPEAKER_RELEASE_MS/);
  assert.match(app, /LK\.RoomEvent\.ActiveSpeakersChanged/);
  assert.match(app, /function monitorParticipantAudio\(participantId, stream\)/);
  assert.match(css, /grid-template-areas:\s*"primary participants"/);
  assert.match(css, /\.room-shell\.has-active-presentation #participant-video-grid/);
  assert.match(css, /\.speaker-video-grid \{[\s\S]*grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
});

test('meeting fullscreen control is available in the room header and uses the Fullscreen API', () => {
  assert.match(app, /id="meeting-fullscreen"/);
  assert.match(app, /requestFullscreen/);
  assert.match(app, /exitFullscreen/);
  assert.match(app, /fullscreenchange/);
  assert.match(css, /\.room-top-right \.fullscreen-toggle/);
  assert.match(css, /:root:fullscreen/);
});

test('realtime sockets avoid Nagle buffering for low-latency event and LiveKit signaling delivery', () => {
  assert.match(server, /res\.socket\?\.setNoDelay\(true\)/);
  assert.match(server, /res\.flushHeaders\?\.\(\)/);
  assert.match(server, /clientSocket\.setNoDelay\(true\)/);
  assert.match(server, /upstream\.setNoDelay\(true\)/);
});

test('meeting follows the theme selected in SPECRI Home', () => {
  assert.match(app, /localStorage\.getItem\('specri_theme'\)/);
  assert.match(app, /window\.addEventListener\('storage'/);
  assert.match(app, /themePreference = event\.newValue;[\s\S]*applyTheme\(\)/);
  assert.match(css, /:root\[data-theme="dark"\] \.room-shell/);
  assert.match(css, /:root\[data-theme="light"\] \.room-shell/);
});

test('screen sharing shows only one right-side participant grid, not a second utility sidebar', () => {
  assert.match(css, /\.room-shell\.has-active-presentation \.room-layout\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  assert.match(css, /\.room-shell\.has-active-presentation \.room-side\s*\{\s*display:\s*none\s*!important/);
  assert.match(app, /id="participant-gallery" aria-label="Meeting side panel"/);
  assert.match(app, /id="participant-video-grid" class="participant-video-grid"/);
});


test('presentation side panel switches between Users and a live in-call Chat composer', () => {
  assert.match(app, /data-presentation-panel="users"/);
  assert.match(app, /data-presentation-panel="chat"/);
  assert.match(app, /id="presentation-panel-users"/);
  assert.match(app, /id="presentation-panel-chat"/);
  assert.ok(app.includes('id="presentation-chat-thread"'));
  assert.ok(app.includes('id="presentation-chat-form"'));
  assert.match(app, /function setPresentationPanelTab\(name\)/);
  assert.match(app, /\$\$\('\[data-presentation-panel\]'\)/);
  assert.match(app, /const threads = \[\$\('#chat-thread'\), \$\('#presentation-chat-thread'\)\]/);
  assert.match(app, /const input = \$\('textarea', form\) \|\| \$\('#chat-input'\)/);
  assert.match(app, /if \(form\.id === 'presentation-chat-form'\) setPresentationPanelTab\('chat'\)/);
  assert.match(css, /\.room-shell\.has-active-presentation \.presentation-panel-tabs \{ display: grid; \}/);
  assert.match(css, /@media \(max-width: 800px\) \{[\s\S]*presentation-chat-thread/);
});

test('meeting header exposes the Home theme cycle immediately to the left of Share invite', () => {
  assert.match(app, /<button class="btn theme-toggle" id="theme-toggle" type="button"/);
  assert.match(app, /\$\('#theme-toggle'\)\?\.addEventListener\('click', cycleTheme\)/);
  assert.match(app, /id="theme-toggle"[\s\S]*?id="share-link-btn"/);
  assert.match(app, /localStorage\.setItem\('specri_theme', themePreference\)/);
  assert.match(css, /\.room-top-right \.theme-toggle\s*\{[\s\S]*?width:\s*42px/);
});

test('shared-canvas ready content is absolutely centered within the stage', () => {
  assert.match(app, /<span class="eyebrow">The shared canvas<\/span>/);
  assert.match(app, /Your room is ready\./);
  assert.match(app, /Share your screen when you are ready\. Everyone in this session will be able to view it\./);
  assert.match(app, /id="empty-share"/);
  assert.match(css, /\.stage-empty\s*\{[\s\S]*?position:\s*absolute[\s\S]*?inset:\s*0[\s\S]*?display:\s*flex[\s\S]*?align-items:\s*center[\s\S]*?justify-content:\s*center/);
  assert.match(app, /empty\.style\.display = 'flex'/);
});

