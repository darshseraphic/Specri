/*
 * SPECRI — local-first collaboration workspace.
 * Copyright (C) 2026 darshseraphic
 * SPDX-License-Identifier: AGPL-3.0-only
 * Licensed under the GNU Affero General Public License v3.0; see the repository root LICENSE file.
 */
'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const app = $('#app');
const toastRoot = $('#toast-root');

const ICONS = {
  grid: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3.5" y="3.5" width="7" height="7" rx="1.4"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.4"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.4"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.4"/></svg>',
  screen: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M8 9l2.5 2.5L15.5 7"/></svg>',
  users: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20"/><circle cx="10" cy="7.5" r="3.5"/><path d="M17 4.5a3.5 3.5 0 0 1 0 6.7M20 20v-1.5a3.5 3.5 0 0 0-2.7-3.4"/></svg>',
  chat: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l-1-4.5A7.5 7.5 0 1 1 20 11.5Z"/><path d="M8 11h8M8 14h5"/></svg>',
  note: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 3.5h8l4 4V20a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2Z"/><path d="M14.5 3.5V8h4.5M8.5 12h7M8.5 16h7"/></svg>',
  wifi: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 8.8a14 14 0 0 1 18 0M6 12a9.5 9.5 0 0 1 12 0M9.5 15.5a4.3 4.3 0 0 1 5 0M12 19h.01" stroke-linecap="round"/></svg>',
  plus: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 5v14M5 12h14" stroke-linecap="round"/></svg>',
  arrow: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  share: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 15V3m0 0L7 8m5-5 5 5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
  copy: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>',
  lock: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></svg>',
  close: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m6 6 12 12M18 6 6 18" stroke-linecap="round"/></svg>',
  mic: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3m-3 0h6" stroke-linecap="round"/></svg>',
  camera: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  hand: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 11V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v7-3a1.5 1.5 0 0 1 3 0v6c0 4-2.5 7-6.5 7h-1c-2.5 0-4-1-5.5-3l-3-4a1.7 1.7 0 0 1 2.5-2.3L8 15" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  pin: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.2"/></svg>',
  zoomIn: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10.8" cy="10.8" r="6.8"/><path d="M16 16 21 21M10.8 7.5v6.6M7.5 10.8h6.6" stroke-linecap="round"/></svg>',
  zoomOut: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10.8" cy="10.8" r="6.8"/><path d="M16 16 21 21M7.5 10.8h6.6" stroke-linecap="round"/></svg>',
  freeze: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 4v16M16 4v16" stroke-linecap="round"/></svg>',
  logout: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M16 16l5-4-5-4M21 12H9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  globe: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  spark: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/></svg>',
  sun: '<svg class="icon theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2.5 12h2m15 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>',
  moon: '<svg class="icon theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 15.2A8.6 8.6 0 0 1 8.8 3.8 8.8 8.8 0 1 0 20.2 15.2Z"/></svg>',
  system: '<svg class="icon theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></svg>',
};

let dashboardData = null;
let currentRoom = null;
let roomToken = null;
let pollTimer = null;
let signalTimer = null;
let eventAbortController = null;
let notesTimer = null;
let lastSignalId = 0;
let peerConnections = new Map();
let livekitRoom = null;
let livekitConnecting = false;
let livekitMode = false;
let livekitCanPublish = true;
let livekitSdkPromise = null;
let localAudioStream = null;
let localCameraStream = null;
let screenStream = null;
let cameraTrack = null;
let micTrack = null;
let isFrozen = false;
let isMarking = false;
let stageZoom = 1;
let lastNotesValue = '';
let dashboardRefreshTimer = null;
let dashboardView = 'overview';
let dashboardParticipantOffset = 0;
let dashboardParticipantQuery = '';
let dashboardParticipantData = { participants: [], total: 0, offset: 0, limit: 50 };
let dashboardParticipantSearchTimer = null;
let themePreference = localStorage.getItem('specri_theme') || 'light';
let systemThemeQuery = null;
let sourceUrl = 'https://github.com/darshseraphic/specri';

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
function initials(name) { return String(name || '?').trim().split(/\s+/).slice(0, 2).map((word) => word[0] || '').join('').toUpperCase() || '?'; }
function timeShort(iso) {
  try { return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(iso)); }
  catch { return ''; }
}
function dateTime(iso) {
  try { return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(iso)); }
  catch { return ''; }
}
function showToast(message, type = '') {
  // Keep failure feedback, but don't interrupt routine actions with confirmation popups.
  if (type !== 'error' || !toastRoot) return;
  const toast = document.createElement('div');
  toast.className = 'toast error';
  toast.textContent = message;
  toastRoot.appendChild(toast);
  setTimeout(() => toast.remove(), 3600);
}
async function api(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (roomToken) headers['X-Room-Token'] = roomToken;
  const response = await fetch(url, { ...options, headers, credentials: 'same-origin', cache: 'no-store' });
  let data = {};
  try { data = await response.json(); } catch { /* ignore empty response */ }
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
  return data;
}
function setRoute(path) {
  history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
function svg(name) { return ICONS[name] || ''; }
function brand(compact = false) {
  return `<div class="brand"><img class="brand-logo" src="/assets/specri-mark.png" alt="" aria-hidden="true"><div><div class="brand-name">SPECRI</div>${compact ? '' : '<span class="brand-caption">LOCAL COLLABORATION</span>'}</div></div>`;
}
function legalNotice() {
  return `<div class="legal-notice">© 2026 darshseraphic · <a href="/AGPL-3.0.txt" target="_blank" rel="noopener">GNU AGPL-3.0 license</a> · <a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener">Source code</a> · You may convey under this license · No warranty</div>`;
}
function authStory() {
  return `<section class="auth-story">
    ${brand()}
    <div class="story-copy">
      <span class="eyebrow">A workspace on your network</span>
      <h1>Meet here.<br>Work here.<br>Stay local.</h1>
      <p>Bring people, screens and ideas together on the same network. No cloud account. No external meeting service. Just connect and collaborate.</p>
      <div class="story-grid">
        <div class="story-chip"><strong>01 / Local</strong>Runs on your network</div>
        <div class="story-chip"><strong>02 / Temporary</strong>Rooms end when you do</div>
        <div class="story-chip"><strong>03 / Shared</strong>One space for everyone</div>
      </div>
    </div>
    <div class="story-graphic"></div>
    <div class="story-footer">SPECRI DEMO · BUILT FOR THE LOCAL NETWORK</div>
  </section>`;
}

function effectiveTheme(preference = themePreference) {
  if (preference !== 'system') return preference;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
function themeIcon(preference = themePreference) {
  return svg(preference === 'light' ? 'sun' : preference === 'dark' ? 'moon' : 'system');
}
function applyTheme() {
  const resolvedTheme = effectiveTheme();
  document.documentElement.dataset.theme = resolvedTheme;
  const themeColor = $('meta[name="theme-color"]');
  if (themeColor) themeColor.setAttribute('content', resolvedTheme === 'dark' ? '#000000' : '#f5f5f7');
  const button = $('#theme-toggle');
  if (button) {
    const label = themePreference[0].toUpperCase() + themePreference.slice(1);
    button.innerHTML = themeIcon();
    button.title = `Theme: ${label} (click to change)`;
    button.setAttribute('aria-label', `Theme: ${label}. Click to change theme.`);
    button.dataset.preference = themePreference;
  }
}
function cycleTheme() {
  const order = ['light', 'dark', 'system'];
  themePreference = order[(order.indexOf(themePreference) + 1) % order.length];
  localStorage.setItem('specri_theme', themePreference);
  applyTheme();
  showToast(`Theme set to ${themePreference}.`);
}
function initTheme() {
  if (!['light', 'dark', 'system'].includes(themePreference)) themePreference = 'light';
  applyTheme();
  if (!systemThemeQuery && window.matchMedia) {
    systemThemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    systemThemeQuery.addEventListener?.('change', () => {
      if (themePreference === 'system') applyTheme();
    });
  }
}

async function boot() {
  initTheme();
  try {
    const bootstrap = await api('/api/bootstrap');
    if (typeof bootstrap.sourceUrl === 'string' && /^https:\/\//i.test(bootstrap.sourceUrl)) sourceUrl = bootstrap.sourceUrl;
    const path = location.pathname;
    // Invite links and remembered room tokens intentionally bypass the role picker.
    if (path.startsWith('/join/')) return renderJoinPage(path.split('/')[2] || '');
    if (path.startsWith('/room/')) {
      const code = (path.split('/')[2] || '').toUpperCase();
      const savedToken = localStorage.getItem(`specri_room_${code}`);
      if (savedToken) {
        roomToken = savedToken;
        return enterRoom(code);
      }
      return renderJoinPage(code);
    }
    if (!bootstrap.setupRequired) {
      const auth = await api('/api/auth');
      if (auth.authenticated) return renderDashboard();
    }
    return renderRoleChooser(bootstrap);
  } catch (error) {
    app.innerHTML = `<div class="auth-shell"><section class="auth-story">${brand()}<div class="story-copy"><h1>Your local<br>workspace.</h1><p>Start the local server and refresh this page.</p></div></section><section class="auth-form-side"><div class="auth-card"><span class="eyebrow">Connection issue</span><h2>Could not reach the server.</h2><p>${escapeHtml(error.message)} Check that the Start.bat window is still running, then refresh.</p><a class="btn btn-primary" href="/">Try again ${svg('arrow')}</a></div></section></div>`;
  }
}

function renderRoleChooser(bootstrap = {}) {
  cleanupRoomLoops();
  roomToken = null;
  app.innerHTML = `<div class="auth-shell role-picker-shell">
    <div class="auth-theme-control"><button class="btn theme-toggle" id="theme-toggle" type="button" title="Theme: ${escapeHtml(themePreference)} (click to change)" aria-label="Theme: ${escapeHtml(themePreference)}. Click to change theme.">${themeIcon()}</button></div>
    ${authStory()}
    <section class="auth-form-side">
      <div class="auth-card role-picker-card">
        <span class="eyebrow">Welcome to SPECRI</span>
        <h2>Who are you?</h2>
        <p>Choose how you want to enter this local workspace.</p>
        <div class="role-choice-grid">
          <button class="role-choice" id="choose-administrator" type="button">
            <span class="role-choice-icon">${svg('lock')}</span>
            <span class="role-choice-copy"><strong>Administrator</strong><small>Manage this SPECRI host, create sessions and control the workspace.</small></span>
            <span class="role-choice-arrow">${svg('arrow')}</span>
          </button>
          <button class="role-choice" id="choose-participant" type="button">
            <span class="role-choice-icon">${svg('users')}</span>
            <span class="role-choice-copy"><strong>Participant</strong><small>Join a classroom or team session using its six-character code.</small></span>
            <span class="role-choice-arrow">${svg('arrow')}</span>
          </button>
        </div>
        <div class="auth-note">${svg('wifi')} <strong>Hosted on your network.</strong> Participants do not need an administrator account. Ask the host for the session code or a room invitation.</div>
        <div class="auth-bottom">SPECRI · LOCAL-FIRST COLLABORATION</div>${legalNotice()}
      </div>
    </section>
  </div>`;
  applyTheme();
  $('#theme-toggle').addEventListener('click', cycleTheme);
  $('#choose-administrator').addEventListener('click', async () => {
    if (bootstrap.setupRequired) return renderAuthPage('setup');
    try {
      const auth = await api('/api/auth');
      if (auth.authenticated) return renderDashboard();
      renderAuthPage('login', { totpEnabled: bootstrap.totpEnabled });
    } catch (error) {
      const card = $('.role-picker-card');
      if (card) {
        let status = $('#role-picker-error');
        if (!status) {
          status = document.createElement('div');
          status.id = 'role-picker-error';
          status.className = 'form-error role-picker-error';
          status.setAttribute('role', 'alert');
          card.insertBefore(status, $('.role-choice-grid'));
        }
        status.textContent = error.message;
      }
    }
  });
  $('#choose-participant').addEventListener('click', () => renderJoinPage(''));
}

function renderAuthPage(mode, options = {}) {
  const isSetup = mode === 'setup';
  const needsTotp = !isSetup && Boolean(options.totpEnabled);
  app.innerHTML = `<div class="auth-shell">
    <div class="auth-theme-control"><button class="btn theme-toggle" id="theme-toggle" type="button" title="Theme: ${escapeHtml(themePreference)} (click to change)" aria-label="Theme: ${escapeHtml(themePreference)}. Click to change theme.">${themeIcon()}</button></div>
    ${authStory()}
    <section class="auth-form-side">
      <div class="auth-card">
        <span class="eyebrow">${isSetup ? 'First-time server setup · 01 / 02' : 'Administrator access'}</span>
        <h2>${isSetup ? 'Make this server yours.' : 'Welcome back.'}</h2>
        <p>${isSetup ? 'Choose an administrator username and password. Next, connect an authenticator app to protect this host and enable password recovery.' : 'Sign in with the administrator credentials configured for this SPECRI host.'}</p>
        ${options.notice ? `<div class="auth-status" role="status">${escapeHtml(options.notice)}</div>` : ''}
        <form id="auth-form">
          <div class="input-wrap"><label for="admin-username">Administrator username</label><input class="input" id="admin-username" name="username" type="text" minlength="3" maxlength="32" pattern="[A-Za-z0-9][A-Za-z0-9._-]*" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="${isSetup ? 'Choose a username' : 'Enter your username'}" required></div>
          <div class="input-wrap"><label for="admin-password">${isSetup ? 'Create password' : 'Password'}</label><input class="input" id="admin-password" name="password" type="password" minlength="8" autocomplete="${isSetup ? 'new-password' : 'current-password'}" placeholder="${isSetup ? 'At least 8 characters' : 'Enter your password'}" required></div>
          ${isSetup ? '<div class="input-wrap"><label for="admin-confirm">Confirm password</label><input class="input" id="admin-confirm" name="confirm" type="password" minlength="8" autocomplete="new-password" placeholder="Enter it again" required></div>' : ''}
          ${needsTotp ? '<div class="input-wrap"><label for="admin-totp">Authenticator code or recovery code</label><input class="input auth-code-input" id="admin-totp" name="code" inputmode="text" autocomplete="one-time-code" maxlength="29" placeholder="6-digit code or recovery code" required></div>' : ''}
          <div class="form-error" id="auth-error" role="alert" aria-live="polite"></div>
          <button class="btn btn-primary btn-wide" type="submit">${isSetup ? 'Create administrator account' : 'Unlock workspace'} ${svg('arrow')}</button>
        </form>
        ${needsTotp ? '<button class="auth-text-link" id="forgot-password" type="button">Forgot your password?</button>' : ''}
        <button class="auth-text-link role-back-link" id="back-to-role-chooser" type="button">Choose a different role</button>
        <div class="auth-note">${svg('lock')} <strong>Saved on this host.</strong> SPECRI stores the password as a salted scrypt hash. Your authenticator secret and one-time recovery-code hashes stay in the host data directory.</div>
        <div class="auth-bottom">SPECRI · LOCAL-FIRST COLLABORATION</div>${legalNotice()}
      </div>
    </section>
  </div>`;
  applyTheme();
  $('#theme-toggle').addEventListener('click', cycleTheme);
  $('#auth-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const errorEl = $('#auth-error');
    errorEl.textContent = '';
    const username = $('#admin-username').value.trim();
    const password = $('#admin-password').value;
    const body = { username, password };
    if (isSetup) body.confirm = $('#admin-confirm').value;
    if (needsTotp) body.code = $('#admin-totp').value.trim();
    try {
      const result = await api(isSetup ? '/api/setup' : '/api/login', { method: 'POST', body: JSON.stringify(body) });
      if (result.totpSetupRequired) return renderTotpEnrollmentPage();
      renderDashboard();
    } catch (error) { errorEl.textContent = error.message; }
  });
  $('#forgot-password')?.addEventListener('click', renderPasswordRecoveryPage);
  $('#back-to-role-chooser')?.addEventListener('click', async () => {
    try { renderRoleChooser(await api('/api/bootstrap')); }
    catch { boot(); }
  });
}

async function renderTotpEnrollmentPage() {
  let enrollment;
  try { enrollment = await api('/api/totp/enrollment'); }
  catch (error) {
    app.innerHTML = `<div class="auth-shell">${authStory()}<section class="auth-form-side"><div class="auth-card"><span class="eyebrow">Authenticator setup</span><h2>Setup needs to be resumed.</h2><p>${escapeHtml(error.message)}</p><button class="btn btn-primary" id="resume-auth">Return to sign in</button></div></section></div>`;
    $('#resume-auth').addEventListener('click', () => renderAuthPage('login'));
    applyTheme();
    return;
  }
  app.innerHTML = `<div class="auth-shell">
    <div class="auth-theme-control"><button class="btn theme-toggle" id="theme-toggle" type="button" title="Theme: ${escapeHtml(themePreference)}" aria-label="Change theme">${themeIcon()}</button></div>
    ${authStory()}
    <section class="auth-form-side"><div class="auth-card auth-card-wide">
      <span class="eyebrow">Account security · 02 / 02</span>
      <h2>Connect your authenticator.</h2>
      <p>Scan this QR code using an authenticator app such as Google Authenticator, Microsoft Authenticator, 1Password or Authy. Enter the six-digit code it generates to finish securing this server.</p>
      <div class="totp-enroll-layout">
        <div class="totp-qr-frame"><img src="/api/totp/enrollment-qr.svg" alt="Authenticator setup QR code" width="220" height="220"></div>
        <div class="totp-enroll-details">
          <div class="input-wrap"><label>Manual setup key</label><div class="totp-secret-row"><code id="totp-secret">${escapeHtml(enrollment.secret)}</code><button class="btn btn-secondary btn-small" id="copy-totp-secret" type="button">Copy</button></div></div>
          <div class="auth-note">${svg('lock')} Keep this key private. Anyone who has it can generate your administrator codes.</div>
          <form id="totp-enroll-form"><div class="input-wrap"><label for="enroll-code">6-digit authenticator code</label><input class="input auth-code-input" id="enroll-code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required></div><div class="form-error" id="totp-error" role="alert" aria-live="polite"></div><button class="btn btn-primary btn-wide" type="submit">Verify and enable 2FA ${svg('arrow')}</button></form>
        </div>
      </div>
      <div class="auth-bottom">SPECRI · TIME-BASED ONE-TIME PASSWORD</div>${legalNotice()}
    </div></section>
  </div>`;
  applyTheme();
  $('#theme-toggle').addEventListener('click', cycleTheme);
  $('#copy-totp-secret').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(enrollment.secret); } catch { $('#totp-secret').focus?.(); }
  });
  $('#totp-enroll-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    $('#totp-error').textContent = '';
    try {
      const result = await api('/api/totp/enable', { method: 'POST', body: JSON.stringify({ code: $('#enroll-code').value.trim() }) });
      renderRecoveryCodesPage(result.recoveryCodes || []);
    } catch (error) { $('#totp-error').textContent = error.message; }
  });
}

function renderRecoveryCodesPage(codes) {
  app.innerHTML = `<div class="auth-shell">
    <div class="auth-theme-control"><button class="btn theme-toggle" id="theme-toggle" type="button" title="Theme: ${escapeHtml(themePreference)}" aria-label="Change theme">${themeIcon()}</button></div>
    ${authStory()}
    <section class="auth-form-side"><div class="auth-card auth-card-wide">
      <span class="eyebrow">Two-factor authentication enabled</span>
      <h2>Save your recovery codes.</h2>
      <p>These one-time codes can be used if you cannot access your authenticator. Each code works once. SPECRI will not show this list again after you continue.</p>
      <div class="recovery-code-grid">${codes.map((code) => `<code>${escapeHtml(code)}</code>`).join('')}</div>
      <div class="recovery-actions"><button class="btn btn-secondary" id="copy-recovery-codes" type="button">Copy all codes</button><button class="btn btn-primary" id="recovery-saved" type="button">I've saved my recovery codes ${svg('arrow')}</button></div>
      <div class="auth-note">${svg('lock')} Store these codes somewhere separate from the computer hosting SPECRI. Do not share them. Anyone with a code can sign in or reset the administrator password.</div>
      <div class="auth-bottom">SPECRI · KEEP YOUR ACCOUNT RECOVERABLE</div>${legalNotice()}
    </div></section>
  </div>`;
  applyTheme();
  $('#theme-toggle').addEventListener('click', cycleTheme);
  $('#copy-recovery-codes').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(codes.join('\n')); $('#copy-recovery-codes').textContent = 'Copied'; }
    catch { $('#copy-recovery-codes').textContent = 'Select codes to copy'; }
  });
  $('#recovery-saved').addEventListener('click', async () => {
    try {
      await api('/api/totp/complete', { method: 'POST', body: JSON.stringify({}) });
      renderDashboard();
    } catch (error) { showToast(error.message, 'error'); }
  });
}

function renderPasswordRecoveryPage() {
  app.innerHTML = `<div class="auth-shell">
    <div class="auth-theme-control"><button class="btn theme-toggle" id="theme-toggle" type="button" title="Theme: ${escapeHtml(themePreference)}" aria-label="Change theme">${themeIcon()}</button></div>
    ${authStory()}
    <section class="auth-form-side"><div class="auth-card">
      <span class="eyebrow">Administrator recovery</span><h2>Reset your password.</h2>
      <p>Enter your administrator username, a current authenticator code or unused recovery code, and a new password. This will replace the existing password and sign out active administrator sessions.</p>
      <form id="password-recovery-form">
        <div class="input-wrap"><label for="recovery-username">Administrator username</label><input class="input" id="recovery-username" autocomplete="username" autocapitalize="none" spellcheck="false" required></div>
        <div class="input-wrap"><label for="recovery-code">Authenticator or recovery code</label><input class="input auth-code-input" id="recovery-code" inputmode="text" autocomplete="one-time-code" maxlength="29" placeholder="6-digit code or recovery code" required></div>
        <div class="input-wrap"><label for="recovery-new-password">New password</label><input class="input" id="recovery-new-password" type="password" minlength="8" maxlength="1024" autocomplete="new-password" required></div>
        <div class="input-wrap"><label for="recovery-confirm-password">Confirm new password</label><input class="input" id="recovery-confirm-password" type="password" minlength="8" maxlength="1024" autocomplete="new-password" required></div>
        <div class="form-error" id="recovery-error" role="alert" aria-live="polite"></div>
        <button class="btn btn-primary btn-wide" type="submit">Update administrator password ${svg('arrow')}</button>
      </form>
      <button class="auth-text-link" id="back-to-login" type="button">Back to sign in</button>
      <div class="auth-note">${svg('lock')} Password recovery is local to this SPECRI host. It does not send credentials or recovery data to an external service.</div>
      <div class="auth-bottom">SPECRI · ACCOUNT RECOVERY</div>${legalNotice()}
    </div></section>
  </div>`;
  applyTheme();
  $('#theme-toggle').addEventListener('click', cycleTheme);
  $('#back-to-login').addEventListener('click', async () => {
    const bootstrap = await api('/api/bootstrap');
    renderRoleChooser(bootstrap);
  });
  $('#password-recovery-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    $('#recovery-error').textContent = '';
    const body = {
      username: $('#recovery-username').value.trim(),
      code: $('#recovery-code').value.trim(),
      password: $('#recovery-new-password').value,
      confirm: $('#recovery-confirm-password').value,
    };
    try {
      const result = await api('/api/password-reset', { method: 'POST', body: JSON.stringify(body) });
      const bootstrap = await api('/api/bootstrap');
      renderAuthPage('login', { totpEnabled: bootstrap.totpEnabled, notice: result.message || 'Password updated. Sign in again.' });
    } catch (error) { $('#recovery-error').textContent = error.message; }
  });
}

async function renderDashboard() {
  cleanupRoomLoops();
  roomToken = null;
  dashboardView = 'overview';
  dashboardParticipantOffset = 0;
  dashboardParticipantQuery = '';
  try { dashboardData = await api('/api/dashboard'); }
  catch (error) {
    if (/sign in/i.test(error.message)) { const bootstrap = await api('/api/bootstrap'); return renderRoleChooser(bootstrap); }
    showToast(error.message, 'error');
    return;
  }
  app.innerHTML = `<div class="dashboard-shell">
    <aside class="sidebar">
      <div class="sidebar-brand">${brand()}</div>
      <div class="sidebar-label">Workspace</div>
      <nav class="nav-list" aria-label="Workspace navigation">
        ${dashboardNavItem('overview', 'Overview', 'grid')}
        ${dashboardNavItem('live-sessions', 'Live sessions', 'screen')}
        ${dashboardNavItem('participants', 'Participants', 'users')}
      </nav>
      <div class="sidebar-bottom">
        <div class="network-card">
          <div class="network-card-head"><strong>Local network</strong><span class="network-indicator"><i class="dot dot-live"></i> Online</span></div>
          <p>This SPECRI host is available to devices on the same Wi-Fi. Active rooms are shared from this computer.</p>
        </div>
        <div class="sidebar-user"><div class="user-avatar">H</div><div class="user-meta"><strong>Workspace host</strong><span>Administrator</span></div><button class="btn btn-quiet btn-sm" id="logout-btn" title="Sign out" aria-label="Sign out">${svg('logout')}</button></div>
        ${legalNotice()}
      </div>
    </aside>
    <main class="dashboard-main">
      <header class="topbar">
        <div class="topbar-mobile-brand">${brand(true)}</div>
        <div class="topbar-actions">
          <span class="pill"><i class="dot dot-live"></i> Local server running</span>
          <button class="btn theme-toggle" id="theme-toggle" type="button" title="Theme: ${escapeHtml(themePreference)} (click to change)" aria-label="Theme: ${escapeHtml(themePreference)}. Click to change theme.">${themeIcon()}</button>
          <button class="btn btn-primary" id="new-session-btn">${svg('plus')} Start a session</button>
        </div>
      </header>
      <nav class="mobile-nav" aria-label="Workspace navigation">
        ${dashboardNavItem('overview', 'Overview', 'grid')}
        ${dashboardNavItem('live-sessions', 'Live sessions', 'screen')}
        ${dashboardNavItem('participants', 'Participants', 'users')}
      </nav>
      <section id="dashboard-content">${renderDashboardViewMarkup('overview')}</section>
    </main>
  </div>`;
  initTheme();
  $('#new-session-btn').addEventListener('click', showCreateModal);
  $('#theme-toggle').addEventListener('click', cycleTheme);
  $('#logout-btn').addEventListener('click', async () => {
    try { await api('/api/logout', { method: 'POST' }); } catch { /* noop */ }
    const bootstrap = await api('/api/bootstrap');
    renderRoleChooser(bootstrap);
  });
  $$('.nav-item[data-dashboard-view]').forEach((button) => button.addEventListener('click', () => setDashboardView(button.dataset.dashboardView)));
  bindDashboardContentEvents();
  if (dashboardView === 'participants') loadDashboardParticipants();
  dashboardRefreshTimer = setInterval(refreshDashboardData, 8000);
}

function dashboardNavItem(view, label, icon) {
  const active = view === dashboardView;
  return `<button type="button" class="nav-item${active ? ' active' : ''}" data-dashboard-view="${view}" ${active ? 'aria-current="page"' : ''}>${svg(icon)}<span>${label}</span></button>`;
}

function setDashboardView(view) {
  if (!['overview', 'live-sessions', 'participants'].includes(view)) return;
  dashboardView = view;
  if (view !== 'participants') {
    dashboardParticipantOffset = 0;
    dashboardParticipantQuery = '';
  }
  $$('.nav-item[data-dashboard-view]').forEach((button) => {
    const active = button.dataset.dashboardView === view;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  });
  const content = $('#dashboard-content');
  if (content) content.innerHTML = renderDashboardViewMarkup(view);
  bindDashboardContentEvents();
  if (view === 'participants') loadDashboardParticipants();
}

function dashboardSessionCount() {
  return Number(dashboardData?.activeLocalSessionCount ?? dashboardData?.activeRooms?.length ?? 0);
}
function dashboardParticipantCount() {
  return Number(dashboardData?.totalParticipants ?? 0);
}

function renderDashboardViewMarkup(view) {
  const count = dashboardSessionCount();
  const participants = dashboardParticipantCount();
  if (view === 'live-sessions') {
    return `<section class="page-heading"><div><span class="eyebrow">Workspace · Live sessions</span><h1>Live sessions</h1><p>Every room hosted by this SPECRI server and available on your local network.</p></div><div class="heading-actions"><button class="btn btn-primary" id="view-create-session">${svg('plus')} Start a session</button></div></section>
      <section class="dashboard-stats"><article class="stat-card"><span class="eyebrow">Active on this Wi-Fi</span><strong id="live-session-count">${count.toLocaleString()}</strong><small>Sessions hosted by this computer</small></article><article class="stat-card"><span class="eyebrow">Connected participants</span><strong id="live-participant-count">${participants.toLocaleString()}</strong><small>Across all active rooms</small></article><article class="stat-card"><span class="eyebrow">Network access</span><strong>Local</strong><small>Internet connection not required</small></article></section>
      <div class="section-head"><h3>Current sessions</h3><span id="live-session-caption">${count} ${count === 1 ? 'session' : 'sessions'} available on this Wi-Fi</span></div>
      <section id="active-room-list" class="active-room-list">${renderActiveRooms(dashboardData.activeRooms)}</section>
      <p class="network-scope-note">This count covers sessions hosted by this SPECRI instance. It does not scan for separate SPECRI servers elsewhere on the network.</p>`;
  }
  if (view === 'participants') {
    return `<section class="page-heading"><div><span class="eyebrow">Workspace · Participants</span><h1>Participants</h1><p>A clear view of everyone connected across your active sessions.</p></div></section>
      <section class="dashboard-stats"><article class="stat-card"><span class="eyebrow">Connected participants</span><strong id="participants-total">${participants.toLocaleString()}</strong><small>Including session hosts</small></article><article class="stat-card"><span class="eyebrow">Live sessions</span><strong id="participants-sessions">${count.toLocaleString()}</strong><small>Available on this Wi-Fi</small></article></section>
      <section class="participants-directory">
        <div class="directory-head"><div><h3>Participant directory</h3><p>Search and browse connected people across all active rooms.</p></div><button class="btn btn-sm" id="participants-refresh">${svg('refresh')} Refresh</button></div>
        <div class="directory-search"><span>${svg('users')}</span><input class="input" id="participant-search" type="search" placeholder="Search by participant, room or code…" value="${escapeHtml(dashboardParticipantQuery)}"></div>
        <div class="participant-table-wrap"><table class="participant-table"><thead><tr><th>Participant</th><th>Session</th><th>Role</th><th>Joined</th></tr></thead><tbody id="participant-directory-rows"><tr><td colspan="4" class="table-empty">Loading participants…</td></tr></tbody></table></div>
        <div class="directory-footer"><span id="participant-page-summary">Loading…</span><div class="pagination-actions"><button class="btn btn-sm" id="participant-prev" data-page-action="prev" disabled>Previous</button><button class="btn btn-sm" id="participant-next" data-page-action="next" disabled>Next</button></div></div>
      </section>`;
  }
  return `<section class="page-heading"><div><span class="eyebrow">Your space · Overview</span><h1>Your workspace</h1><p>A clear view of what is happening across your local network.</p></div></section>
    <section class="hero-banner">
      <div class="hero-content"><span class="eyebrow">A shared space, right here</span><h2>Collaboration, without the cloud.</h2><p>Start a temporary classroom or team room. Everyone on your local network can join in a few seconds.</p><div class="hero-actions"><button class="btn btn-primary" id="hero-create">${svg('plus')} Create a session</button><button class="btn" id="view-links">${svg('wifi')} View network links</button></div></div>
      <div class="hero-aside"><div class="hero-aside-card"><div class="metric" id="session-count">${String(count).padStart(2, '0')}</div><div class="metric-label">Sessions active on this Wi-Fi</div><div class="hero-aside-foot"><span>AVAILABLE ON THIS WI-FI</span><span id="overview-participant-count">${participants.toLocaleString()} PEOPLE</span></div></div></div>
    </section>
    <div class="local-session-caption">${count.toLocaleString()} ${count === 1 ? 'session is' : 'sessions are'} currently active on this Wi-Fi, hosted by this SPECRI computer.</div>
    <div class="section-head"><h3>Active sessions</h3><span id="overview-session-caption">${count} ${count === 1 ? 'session' : 'sessions'} on this server</span></div>
    <section id="active-room-list" class="active-room-list">${renderActiveRooms(dashboardData.activeRooms)}</section>
    <div class="section-head"><h3>Made for working together</h3><span>Local by default</span></div>
    <section class="quick-grid">
      <div class="quick-card"><div class="room-type-icon">${svg('screen')}</div><div><strong>Interactive screen sharing</strong><p>Share a screen, zoom in, freeze the view and mark a point for everyone.</p></div></div>
      <div class="quick-card"><div class="room-type-icon">${svg('users')}</div><div><strong>Temporary collaboration</strong><p>Bring teams together with realtime chat, notes, markers and small-group media.</p></div></div>
      <div class="quick-card"><div class="room-type-icon">${svg('wifi')}</div><div><strong>Large-room foundations</strong><p>One realtime event stream, bounded participant previews and a 2,000-person room limit in this demo control plane.</p></div></div>
    </section>`;
}

function bindDashboardContentEvents() {
  const content = $('#dashboard-content');
  if (!content) return;
  content.onclick = (event) => {
    const createButton = event.target.closest('#hero-create, #view-create-session, #empty-create');
    if (createButton) return showCreateModal();
    if (event.target.closest('#view-links')) return showNetworkLinks(dashboardData.lanAddresses, dashboardData.hostUrl, dashboardData.hostName);
    if (event.target.closest('#participants-refresh')) return loadDashboardParticipants();
    const pageButton = event.target.closest('[data-page-action]');
    if (pageButton && !pageButton.disabled) {
      dashboardParticipantOffset = Math.max(0, dashboardParticipantOffset + (pageButton.dataset.pageAction === 'next' ? 50 : -50));
      return loadDashboardParticipants();
    }
    const roomButton = event.target.closest('[data-action]');
    if (!roomButton) return;
    const code = roomButton.dataset.code;
    if (roomButton.dataset.action === 'open') {
      const saved = localStorage.getItem(`specri_room_${code}`);
      if (!saved) return showToast('This browser does not have the host session token. Start a new session from this device.', 'error');
      roomToken = saved;
      setRoute(`/room/${code}`);
    } else if (roomButton.dataset.action === 'copy') {
      const base = dashboardData.lanAddresses?.[0]?.url;
      if (!base) return showToast('No LAN IPv4 detected. Open View network links for troubleshooting.', 'error');
      const url = `${base}/join/${code}`;
      copyText(url).then(() => showToast('Direct LAN join link copied.')).catch(() => showToast(`Join code: ${code}`));
    }
  };
  const search = $('#participant-search', content);
  if (search) {
    search.addEventListener('input', () => {
      dashboardParticipantQuery = search.value.trim();
      dashboardParticipantOffset = 0;
      clearTimeout(dashboardParticipantSearchTimer);
      dashboardParticipantSearchTimer = setTimeout(loadDashboardParticipants, 220);
    });
  }
}

async function loadDashboardParticipants() {
  if (dashboardView !== 'participants') return;
  const rows = $('#participant-directory-rows');
  if (!rows) return;
  const params = new URLSearchParams({ offset: String(dashboardParticipantOffset), limit: '50', q: dashboardParticipantQuery });
  try {
    const result = await api(`/api/dashboard/participants?${params.toString()}`);
    dashboardParticipantData = result;
    renderDashboardParticipantRows();
  } catch (error) {
    rows.innerHTML = `<tr><td colspan="4" class="table-empty">${escapeHtml(error.message)}</td></tr>`;
  }
}

function renderDashboardParticipantRows() {
  const data = dashboardParticipantData;
  const rows = $('#participant-directory-rows');
  if (!rows) return;
  if (!data.participants.length) {
    rows.innerHTML = `<tr><td colspan="4" class="table-empty">No connected participants match this search.</td></tr>`;
  } else {
    rows.innerHTML = data.participants.map((person) => `<tr><td><div class="directory-person"><span class="person-avatar">${escapeHtml(initials(person.name))}</span><div><strong>${escapeHtml(person.name)}</strong><small>${escapeHtml(person.id.slice(0, 8))}</small></div></div></td><td><div class="directory-room"><strong>${escapeHtml(person.roomName)}</strong><small>${escapeHtml(person.roomCode)} · ${person.roomType === 'team' ? 'Team room' : 'Classroom'}</small></div></td><td><span class="role-pill">${person.isHost ? 'Host' : 'Participant'}</span></td><td>${escapeHtml(dateTime(person.joinedAt))}</td></tr>`).join('');
  }
  const from = data.total ? data.offset + 1 : 0;
  const to = Math.min(data.offset + data.participants.length, data.total);
  $('#participant-page-summary').textContent = `${from.toLocaleString()}–${to.toLocaleString()} of ${data.total.toLocaleString()} participants`;
  $('#participants-total').textContent = data.total.toLocaleString();
  $('#participants-sessions').textContent = dashboardSessionCount().toLocaleString();
  $('#participant-prev').disabled = data.offset <= 0;
  $('#participant-next').disabled = data.offset + data.limit >= data.total;
}

async function refreshDashboardData() {
  try {
    const fresh = await api('/api/dashboard');
    dashboardData = fresh;
    if (dashboardView === 'participants') {
      const activeSearch = document.activeElement === $('#participant-search');
      if ($('#participants-total')) $('#participants-total').textContent = dashboardParticipantCount().toLocaleString();
      if ($('#participants-sessions')) $('#participants-sessions').textContent = dashboardSessionCount().toLocaleString();
      if (!activeSearch) loadDashboardParticipants();
    } else {
      const content = $('#dashboard-content');
      if (content) content.innerHTML = renderDashboardViewMarkup(dashboardView);
      bindDashboardContentEvents();
    }
  } catch (error) {
    console.warn('Dashboard refresh failed', error);
  }
}

function renderActiveRooms(roomsList) {
  if (!roomsList.length) return `<div class="empty-state"><div class="empty-icon">${svg('users')}</div><h4>Your first room starts here.</h4><p>Create a classroom or a team session. It will be visible to people using the same local network.</p><button class="btn btn-primary btn-sm" id="empty-create">${svg('plus')} Start a session</button></div>`;
  return roomsList.map((room) => `<article class="room-row"><div class="room-row-main"><div class="room-type-icon">${svg(room.type === 'team' ? 'users' : 'screen')}</div><div class="room-row-copy"><strong>${escapeHtml(room.name)}</strong><span>${room.type === 'team' ? 'Team room' : 'Classroom'} · ${room.participantCount} ${room.participantCount === 1 ? 'person' : 'people'} · Started ${dateTime(room.createdAt)}</span></div></div><div class="room-row-actions"><span class="room-code">${escapeHtml(room.code)}</span><button class="btn btn-sm" data-action="copy" data-code="${escapeHtml(room.code)}">${svg('copy')} Link</button><button class="btn btn-primary btn-sm" data-action="open" data-code="${escapeHtml(room.code)}">Open ${svg('arrow')}</button></div></article>`).join('');
}

function showCreateModal() {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `<section class="modal" role="dialog" aria-modal="true" aria-labelledby="create-title">
    <div class="modal-head"><div><span class="eyebrow">New temporary space</span><h3 id="create-title">Start a session.</h3><p>Choose the kind of room you want to open on this network.</p></div><button class="close-button" id="modal-close" aria-label="Close">${svg('close')}</button></div>
    <form id="create-form" class="modal-form">
      <div class="input-wrap"><label for="session-name">Session name</label><input id="session-name" class="input" placeholder="e.g. Computer Networks — Lab 04" maxlength="70" required></div>
      <div class="input-wrap"><label>Workspace type</label><div class="segmented"><button type="button" class="segment-option active" data-type="classroom">${svg('screen')} Classroom<small>Presenter-led session</small></button><button type="button" class="segment-option" data-type="team">${svg('users')} Team room<small>Small group collaboration</small></button></div></div>
      <div class="toggle-row"><div class="toggle-copy"><strong>Require a room password</strong><span>People will need the code and password to join.</span></div><button type="button" id="room-password-toggle" class="switch" aria-pressed="false"></button></div>
      <div class="input-wrap" id="room-password-wrap" style="display:none"><label for="room-password">Room password</label><input id="room-password" class="input" type="password" minlength="4" placeholder="At least 4 characters"></div>
      <div class="form-error" id="create-error"></div>
      <div class="modal-footer"><button type="button" class="btn" id="modal-cancel">Cancel</button><button type="submit" class="btn btn-primary">Start local session ${svg('arrow')}</button></div>
    </form>
  </section>`;
  document.body.appendChild(backdrop);
  let type = 'classroom';
  let passwordEnabled = false;
  const close = () => backdrop.remove();
  $('#modal-close', backdrop).addEventListener('click', close);
  $('#modal-cancel', backdrop).addEventListener('click', close);
  backdrop.addEventListener('click', (event) => { if (event.target === backdrop) close(); });
  $$('.segment-option', backdrop).forEach((button) => button.addEventListener('click', () => {
    type = button.dataset.type;
    $$('.segment-option', backdrop).forEach((item) => item.classList.toggle('active', item === button));
  }));
  $('#room-password-toggle', backdrop).addEventListener('click', (event) => {
    passwordEnabled = !passwordEnabled;
    event.currentTarget.classList.toggle('on', passwordEnabled);
    event.currentTarget.setAttribute('aria-pressed', String(passwordEnabled));
    $('#room-password-wrap', backdrop).style.display = passwordEnabled ? 'grid' : 'none';
  });
  $('#create-form', backdrop).addEventListener('submit', async (event) => {
    event.preventDefault();
    const error = $('#create-error', backdrop);
    error.textContent = '';
    const name = $('#session-name', backdrop).value.trim();
    const password = passwordEnabled ? $('#room-password', backdrop).value : '';
    try {
      const data = await api('/api/rooms', { method: 'POST', body: JSON.stringify({ name, type, password }) });
      localStorage.setItem(`specri_room_${data.room.code}`, data.roomToken);
      roomToken = data.roomToken;
      close();
      setRoute(`/room/${data.room.code}`);
    } catch (err) { error.textContent = err.message; }
  });
  $('#session-name', backdrop).focus();
}

function getLanConnectionOptions(addresses = [], hostUrl = '') {
  const options = (Array.isArray(addresses) ? addresses : []).filter((item) => item?.url && item?.address).map((item, index) => ({
    url: item.url,
    address: item.address,
    bootstrapUrl: item.bootstrapUrl || '',
    label: `Direct LAN IPv4${item.interface ? ` · ${item.interface}` : ''}${item.virtualFallback ? ' · virtual adapter' : ''}${index === 0 ? ' · recommended' : ''}`,
  }));
  // mDNS is an opt-in convenience only. The default phone path is always a
  // numeric IPv4 URL, because some mobile browser/network combinations fail .local.
  if (hostUrl) options.push({ url: hostUrl, label: 'Optional hostname · mDNS' });
  return options.filter((item, index, list) => list.findIndex((candidate) => candidate.url === item.url) === index);
}

function showNetworkLinks(addresses = [], hostUrl = '') {
  const options = getLanConnectionOptions(addresses, hostUrl);
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const activePort = location.port || (location.protocol === 'https:' ? '443' : '80');
  const primary = options.find((option) => option.address);
  const qrUrl = primary ? `/api/lan-qr.svg?address=${encodeURIComponent(primary.address)}&path=%2F` : '';
  const setupQrUrl = primary && primary.bootstrapUrl ? `/api/lan-bootstrap-qr.svg?address=${encodeURIComponent(primary.address)}` : '';
  const noAddress = '<div class="auth-note">SPECRI did not detect a private LAN IPv4 address. On Windows, run <code>ipconfig</code> and check the active Wi-Fi adapter. Then restart SPECRI.</div>';
  const secureSetup = primary?.bootstrapUrl ? `<div class="lan-qr-panel"><img class="lan-qr-code" src="${setupQrUrl}" alt="QR code for secure certificate setup"><div><strong>Step 1 · Trust this host on your device</strong><p>Scan this first-time setup QR, download the SPECRI root certificate and install it on the phone. Compare the SHA-256 fingerprint shown on the portal with the fingerprint printed in the host terminal.</p><code>${escapeHtml(primary.bootstrapUrl)}</code><button class="btn btn-sm" data-copy-url="${escapeHtml(primary.bootstrapUrl)}">Copy certificate setup link</button></div></div>` : '';
  backdrop.innerHTML = `<section class="modal lan-modal" role="dialog" aria-modal="true"><div class="modal-head"><div><span class="eyebrow">Same network access</span><h3>Connect a phone or laptop.</h3><p>Use the numeric Wi-Fi/LAN address or scan the QR codes. The secure HTTPS address requires the SPECRI root certificate to be trusted once on each mobile device.</p></div><button class="close-button" id="network-close">${svg('close')}</button></div><div class="link-card"><div class="pill"><i class="dot dot-live"></i> SPECRI listening securely on TCP port ${escapeHtml(activePort)}</div>${secureSetup}${primary ? `<div class="lan-qr-panel"><img class="lan-qr-code" src="${qrUrl}" alt="QR code for the secure SPECRI LAN address"><div><strong>Step 2 · Open secure SPECRI</strong><p>After installing the host certificate and reopening the browser, scan this code to open SPECRI over HTTPS.</p><code>${escapeHtml(primary.url)}</code><button class="btn btn-primary btn-sm" data-copy-url="${escapeHtml(primary.url)}">Copy secure address</button></div></div>` : noAddress}<div class="link-list">${options.map((option) => `<div class="link-row"><div><span class="muted" style="display:block;font-size:9px;margin-bottom:4px">${escapeHtml(option.label)}</span><code>${escapeHtml(option.url)}</code></div><button data-copy-url="${escapeHtml(option.url)}">Copy</button></div>`).join('')}</div><div class="auth-note"><strong>Network troubleshooting:</strong> if the numeric HTTPS address times out, run <code>Setup-Firewall.bat</code> on the host and check for guest Wi-Fi or AP/client isolation. A certificate warning means the root CA has not been installed/trusted or the address is not covered by its certificate. A DNS/NXDOMAIN error means a hostname was opened instead of the numeric address.</div></div></section>`;
  document.body.appendChild(backdrop);
  $('#network-close', backdrop).addEventListener('click', () => backdrop.remove());
  backdrop.addEventListener('click', (event) => { if (event.target === backdrop) backdrop.remove(); });
  $$('[data-copy-url]', backdrop).forEach((button) => button.addEventListener('click', async () => {
    await copyText(button.dataset.copyUrl);
    button.textContent = 'Copied';
    setTimeout(() => { if (button.isConnected) button.textContent = 'Copy'; }, 1400);
  }));
}

function renderJoinPage(code) {
  cleanupRoomLoops();
  roomToken = null;
  const normalizedCode = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  const validCode = normalizedCode.length === 6 ? normalizedCode : '';
  const needsCode = !validCode;
  let rememberedName = '';
  try { rememberedName = localStorage.getItem('specri_display_name') || ''; } catch { /* storage may be unavailable */ }
  const codeField = needsCode
    ? '<div class="input-wrap"><label for="join-code">Session code</label><input class="input session-code-input" id="join-code" name="code" type="text" minlength="6" maxlength="6" pattern="[A-Za-z0-9]{6}" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Enter 6-character code" required></div>'
    : `<div class="join-code-box"><span>SESSION CODE</span><strong>${escapeHtml(validCode)}</strong></div>`;
  app.innerHTML = `<div class="join-shell"><section class="join-brand-panel">${brand()}<div><span class="eyebrow" style="color:#a5a59d">Participant access</span><h1>Step into<br>the room.</h1><p>A temporary collaboration space hosted on your local network.</p></div><div class="join-panel-ring"></div><span class="story-footer">NO CLOUD ACCOUNT REQUIRED</span></section><section class="join-right"><div class="join-card">${needsCode ? '<span class="eyebrow">Join a session</span><h2>Enter your session code.</h2><p>Use the six-character code shared by your host. Add your display name and join directly.</p>' : '<span class="eyebrow">Participant access</span><h2>Join the session.</h2><p>Enter the name you would like others to see. The host may also have set a room password.</p>'}<form id="join-form">${codeField}<div class="input-wrap"><label for="join-name">Your display name</label><input class="input" id="join-name" maxlength="32" placeholder="e.g. Aarya Shah" required minlength="2" autocomplete="name" value="${escapeHtml(rememberedName)}"></div><div class="input-wrap"><label for="join-password">Room password <span class="muted" style="font-weight:500">· if required</span></label><input class="input" id="join-password" type="password" placeholder="Enter room password" autocomplete="off"></div><div class="form-error" id="join-error" role="alert" aria-live="polite"></div><button class="btn btn-primary btn-wide" type="submit">Join session ${svg('arrow')}</button></form>${needsCode ? '<button class="auth-text-link role-back-link" id="back-to-role-chooser" type="button">Back to who you are</button>' : ''}<div class="auth-bottom" style="margin-top:25px">SPECRI · HOSTED ON YOUR LOCAL NETWORK</div>${legalNotice()}</div></section></div>`;
  if (needsCode) {
    $('#join-code').addEventListener('input', (event) => {
      event.target.value = event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    });
    $('#back-to-role-chooser').addEventListener('click', async () => {
      try { renderRoleChooser(await api('/api/bootstrap')); }
      catch { boot(); }
    });
  }
  $('#join-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const error = $('#join-error');
    error.textContent = '';
    const codeToJoin = (validCode || $('#join-code').value).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    const name = $('#join-name').value.trim();
    if (codeToJoin.length !== 6) {
      error.textContent = 'Enter the complete six-character session code.';
      return;
    }
    try {
      const data = await api('/api/join', { method: 'POST', body: JSON.stringify({ code: codeToJoin, name, password: $('#join-password').value }) });
      roomToken = data.roomToken;
      try { localStorage.setItem('specri_display_name', name); } catch { /* storage may be unavailable */ }
      localStorage.setItem(`specri_room_${data.room.code}`, data.roomToken);
      setRoute(`/room/${data.room.code}`);
    } catch (err) { error.textContent = err.message; }
  });
}

async function enterRoom(code) {
  try {
    currentRoom = await api('/api/room/state');
    renderRoom(currentRoom, code);
  } catch (error) {
    localStorage.removeItem(`specri_room_${code}`);
    roomToken = null;
    showToast(error.message, 'error');
    renderJoinPage(code);
  }
}

function renderRoom(state, code) {
  currentRoom = state;
  const room = state.room;
  const self = state.self;
  const links = `${location.origin}/join/${room.code}`;
  app.innerHTML = `<div class="room-shell">
    <header class="room-topbar"><div class="room-top-left">${brand(true)}<div class="room-session-title"><strong>${escapeHtml(room.name)}</strong><span>${room.type === 'team' ? 'TEAM ROOM' : 'CLASSROOM'} · CODE ${escapeHtml(room.code)}</span></div></div><div class="room-top-right"><span class="room-live"><i class="dot dot-live"></i> LIVE ON LAN</span><button class="btn btn-sm" id="share-link-btn">${svg('share')} Share invite</button>${self.isHost ? '<button class="btn btn-danger btn-sm" id="end-session-btn">End session</button>' : '<button class="btn btn-sm" id="leave-room-btn">Leave</button>'}</div></header>
    <div class="room-layout">
      <main class="room-main">
        <div class="stage-toolbar"><div class="stage-toolbar-left"><div><h2>Shared workspace</h2><p id="stage-subtitle">${self.isHost ? 'Start sharing your screen to bring everyone together.' : 'Waiting for the host to share their screen.'}</p></div></div><div class="stage-actions"><button class="btn btn-sm" id="zoom-out" title="Zoom out">${svg('zoomOut')}</button><button class="btn btn-sm" id="zoom-in" title="Zoom in">${svg('zoomIn')}</button><button class="btn btn-sm" id="mark-screen" title="Place a marker">${svg('pin')} <span>Mark</span></button></div></div>
        <section class="stage" id="stage"><div class="stage-grid"></div><div class="stage-empty" id="stage-empty"><div class="stage-empty-icon">${svg('screen')}</div><span class="eyebrow">The shared canvas</span><h3>${self.isHost ? 'Your room is ready.' : 'The host is getting ready.'}</h3><p>${self.isHost ? 'Share your screen when you are ready. Everyone in this session will be able to view it.' : 'When the presenter shares their screen, it will appear here. You can zoom in or mark a point for discussion.'}</p>${self.isHost ? `<button class="btn btn-primary" id="empty-share">${svg('share')} Share your screen</button>` : '<span class="pill"><i class="dot"></i> Waiting for presenter</span>'}</div><div id="remote-media-root"></div><div id="stage-markers"></div><div class="stage-footer" id="stage-footer" style="display:none"><span class="stage-caption"><i class="dot dot-live"></i><span id="stage-caption-text">LIVE SCREEN SHARE</span></span><div class="stage-tools"><button class="btn" id="freeze-screen">${svg('freeze')} Freeze</button></div></div></section>
        <div class="room-controls"><div class="control-group"><button class="control-button" id="mic-toggle">${svg('mic')}<span>Mic off</span></button><button class="control-button" id="camera-toggle">${svg('camera')}<span>Camera off</span></button><button class="control-button" id="screen-toggle">${svg('screen')}<span>Share screen</span></button></div><div class="control-group"><button class="control-button" data-reaction="👏" title="Clap">👏<span>Clap</span></button><button class="control-button" data-reaction="👍" title="Like">👍<span>Like</span></button><button class="control-button" id="raise-hand">${svg('hand')}<span>Raise hand</span></button></div></div>
        <div class="room-notice" id="media-notice">${svg('lock')} <span>Media permissions depend on your browser and network URL. On phones and other devices, camera and microphone access generally require a trusted HTTPS address. Text chat and shared notes work over the local HTTP link.</span></div>
      </main>
      <aside class="room-side">
        <div class="side-tabs"><button class="side-tab active" data-tab="people">People <span id="people-tab-count">${state.participantTotal ?? state.participants.length}</span></button><button class="side-tab" data-tab="chat">Chat</button><button class="side-tab" data-tab="notes">Shared notes</button></div>
        <div class="mobile-side-switch"><button class="active" data-tab="people">People <span id="mobile-people-count">${state.participantTotal ?? state.participants.length}</span></button><button data-tab="chat">Chat</button><button data-tab="notes">Notes</button></div>
        <section class="side-tab-content active" id="tab-people"><div class="side-panel-head"><h3>In this room</h3><span id="people-count">${state.participantTotal ?? state.participants.length} connected</span></div><div id="participant-list" class="participant-list"></div><div id="participant-list-hint" class="notes-status"></div><div class="room-notice" style="margin-top:auto">${svg('wifi')} <span>Only people connected to this local server can see this room.</span></div></section>
        <section class="side-tab-content" id="tab-chat"><div class="side-panel-head"><h3>Room conversation</h3><span>Temporary</span></div><div class="chat-thread" id="chat-thread"></div><form id="chat-form" class="chat-form"><div class="chat-compose"><textarea class="chat-input" id="chat-input" rows="1" maxlength="1200" placeholder="Message everyone…"></textarea><button class="send-button" aria-label="Send message">${svg('arrow')}</button></div><div class="chat-hint">Enter to send · Shift + Enter for a new line</div></form></section>
        <section class="side-tab-content" id="tab-notes"><div class="side-panel-head"><h3>Shared notes</h3><span>Saved locally</span></div><div class="notes-wrap"><textarea class="textarea" id="shared-notes" placeholder="Capture decisions, snippets and next steps for everyone in the room…"></textarea><div class="notes-status" id="notes-status">Everyone in this room can edit these notes.</div></div></section>
      </aside>
    </div>
    <div class="room-legal-footer">${legalNotice()}</div>
  </div>`;

  renderParticipants(state.participants);
  renderMessages(state.messages);
  $('#shared-notes').value = state.notes || '';
  lastNotesValue = state.notes || '';
  bindRoomEvents(room, self);
  updateStageMediaNotice();
  startRoomLoops(room.code);
  initializeRoomMedia(state).catch((error) => {
    console.error('Room media initialization failed', error);
    livekitConnecting = false;
    showToast(error.message || 'Could not initialize room media.', 'error');
    updateStageMediaNotice();
    if ((state.participantTotal ?? state.participants.length) <= 6) syncPeers(state.participants);
  });
}

function renderParticipants(participants) {
  const total = currentRoom?.participantTotal ?? currentRoom?.room?.participantCount ?? participants.length;
  $('#participant-list').innerHTML = participants.slice(0, 12).map((person) => `<div class="participant-row"><div class="person-avatar">${escapeHtml(initials(person.name))}</div><div class="participant-copy"><strong>${escapeHtml(person.name)}${person.id === currentRoom.self.id ? ' (you)' : ''}</strong><span>${person.isHost ? 'Session host' : 'Participant'}</span></div>${person.isHost ? '<span class="host-tag">HOST</span>' : ''}</div>`).join('');
  $('#people-count').textContent = `${total.toLocaleString()} connected`;
  $('#people-tab-count').textContent = String(total);
  $('#mobile-people-count').textContent = String(total);
  const hint = $('#participant-list-hint');
  if (hint) { const shown = Math.min(12, participants.length); hint.textContent = total > shown ? `Previewing ${shown} of ${total.toLocaleString()} participants.` : `${total.toLocaleString()} participant${total === 1 ? '' : 's'} in this room.`; }
}
function renderMessages(messages) {
  const thread = $('#chat-thread');
  if (!thread) return;
  const wasNearBottom = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 70;
  thread.innerHTML = messages.slice(-8).map((message) => {
    if (message.kind === 'system') return `<div class="chat-event">${escapeHtml(message.text)} · ${timeShort(message.createdAt)}</div>`;
    if (message.kind === 'reaction') return `<div class="chat-message"><div class="person-avatar">${escapeHtml(initials(message.name))}</div><div class="chat-message-body"><div class="chat-message-head"><strong>${escapeHtml(message.name)}</strong><time>${timeShort(message.createdAt)}</time></div><div class="chat-reaction">${escapeHtml(message.reaction)}</div></div></div>`;
    return `<div class="chat-message"><div class="person-avatar">${escapeHtml(initials(message.name))}</div><div class="chat-message-body"><div class="chat-message-head"><strong>${escapeHtml(message.name)}</strong><time>${timeShort(message.createdAt)}</time></div><div class="chat-message-text">${escapeHtml(message.text)}</div></div></div>`;
  }).join('');
  if (wasNearBottom) thread.scrollTop = thread.scrollHeight;
}

function bindRoomEvents(room, self) {
  $('#share-link-btn').addEventListener('click', () => showRoomInvite(room));
  if (self.isHost) {
    $('#end-session-btn').addEventListener('click', async () => {
      if (!confirm('End this session for everyone? Temporary chat and notes will be cleared.')) return;
      try { await api('/api/room/close', { method: 'POST', body: '{}' }); }
      catch (error) { showToast(error.message, 'error'); return; }
      localStorage.removeItem(`specri_room_${room.code}`);
      cleanupRoomLoops();
      showToast('Session ended. Temporary room data cleared.');
      setRoute('/');
    });
    const share = () => toggleScreenShare();
    $('#empty-share').addEventListener('click', share);
  } else {
    $('#leave-room-btn').addEventListener('click', leaveRoom);
  }
  $('#screen-toggle').addEventListener('click', toggleScreenShare);
  $('#mic-toggle').addEventListener('click', toggleMic);
  $('#camera-toggle').addEventListener('click', toggleCamera);
  $$('[data-reaction]').forEach((button) => button.addEventListener('click', () => sendReaction(button.dataset.reaction)));
  $('#raise-hand').addEventListener('click', () => sendReaction('✋'));
  $('#chat-form').addEventListener('submit', sendChat);
  $('#chat-input').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); $('#chat-form').requestSubmit(); }
  });
  $('#shared-notes').addEventListener('input', () => {
    $('#notes-status').textContent = 'Saving changes…';
    clearTimeout(notesTimer);
    notesTimer = setTimeout(saveNotes, 600);
  });
  $$('[data-tab]').forEach((button) => button.addEventListener('click', () => setRoomTab(button.dataset.tab)));
  $('#zoom-in').addEventListener('click', () => setStageZoom(Math.min(2, stageZoom + .15)));
  $('#zoom-out').addEventListener('click', () => setStageZoom(Math.max(.5, stageZoom - .15)));
  $('#mark-screen').addEventListener('click', (event) => {
    isMarking = !isMarking;
    event.currentTarget.classList.toggle('active', isMarking);
    $('#stage').style.cursor = isMarking ? 'crosshair' : 'default';
    showToast(isMarking ? 'Tap or click the shared screen to leave a marker.' : 'Marker tool off.');
  });
  $('#stage').addEventListener('click', async (event) => {
    if (!isMarking) return;
    if (event.target.closest('button')) return;
    const rect = $('#stage').getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    try { await api('/api/room/marker', { method: 'POST', body: JSON.stringify({ x, y }) }); }
    catch (error) { showToast(error.message, 'error'); }
    isMarking = false;
    $('#mark-screen').classList.remove('active');
    $('#stage').style.cursor = 'default';
  });
  $('#freeze-screen').addEventListener('click', toggleFreeze);
}

function setRoomTab(name) {
  $$('.side-tab, .mobile-side-switch button').forEach((button) => button.classList.toggle('active', button.dataset.tab === name));
  $$('.side-tab-content').forEach((panel) => panel.classList.toggle('active', panel.id === `tab-${name}`));
}
function setStageZoom(value) {
  stageZoom = value;
  $$('.stage-video').forEach((video) => { video.style.transform = `scale(${stageZoom})`; });
  showToast(`View zoom ${Math.round(stageZoom * 100)}%.`);
}
function toggleFreeze() {
  const video = $('#stage-video-main') || $('.stage-video');
  if (!video) return showToast('No live screen is being shared yet.');
  isFrozen = !isFrozen;
  if (isFrozen) video.pause(); else video.play().catch(() => {});
  const button = $('#freeze-screen');
  if (button) button.innerHTML = `${svg('freeze')} ${isFrozen ? 'Resume' : 'Freeze'}`;
  showToast(isFrozen ? 'Screen view frozen on this device.' : 'Live screen resumed.');
}

async function sendChat(event) {
  event.preventDefault();
  const input = $('#chat-input');
  const text = input.value.trim();
  if (!text) return;
  try {
    await api('/api/room/chat', { method: 'POST', body: JSON.stringify({ text }) });
    input.value = '';
    input.style.height = 'auto';
    setRoomTab('chat');
  } catch (error) { showToast(error.message, 'error'); }
}
async function sendReaction(reaction) {
  try { await api('/api/room/react', { method: 'POST', body: JSON.stringify({ reaction }) }); }
  catch (error) { showToast(error.message, 'error'); }
}
async function saveNotes() {
  const notes = $('#shared-notes')?.value ?? '';
  try {
    const result = await api('/api/room/notes', { method: 'POST', body: JSON.stringify({ notes }) });
    lastNotesValue = notes;
    if ($('#notes-status')) $('#notes-status').textContent = `Saved · ${result.updatedBy || 'You'} · ${timeShort(result.updatedAt)}`;
  } catch (error) { if ($('#notes-status')) $('#notes-status').textContent = error.message; }
}

async function showRoomInvite(room) {
  let addresses = dashboardData?.lanAddresses || [];
  let hostUrl = dashboardData?.hostUrl || '';
  if (!addresses.length) {
    try {
      const bootstrap = await api('/api/bootstrap');
      if (!addresses.length) addresses = bootstrap.lanAddresses || [];
      if (!hostUrl) hostUrl = bootstrap.hostUrl || '';
    } catch { addresses = addresses || []; }
  }
  const options = getLanConnectionOptions(addresses, hostUrl);
  const primary = options.find((option) => option.address);
  const primaryJoinUrl = primary ? `${primary.url}/join/${room.code}` : '';
  const qrUrl = primary ? `/api/lan-qr.svg?address=${encodeURIComponent(primary.address)}&path=${encodeURIComponent(`/join/${room.code}`)}` : '';
  const setupQrUrl = primary?.bootstrapUrl ? `/api/lan-bootstrap-qr.svg?address=${encodeURIComponent(primary.address)}` : '';
  const certificatePanel = primary?.bootstrapUrl ? `<div class="lan-qr-panel"><img class="lan-qr-code" src="${setupQrUrl}" alt="QR code for SPECRI certificate setup"><div><strong>First · Trust this SPECRI host</strong><p>New devices must first install the SPECRI root certificate from this setup page and verify its SHA-256 fingerprint against the host terminal.</p><code>${escapeHtml(primary.bootstrapUrl)}</code><button class="btn btn-sm" data-copy-invite="${escapeHtml(primary.bootstrapUrl)}">Copy certificate setup link</button></div></div>` : '';
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `<section class="modal lan-modal" role="dialog" aria-modal="true"><div class="modal-head"><div><span class="eyebrow">Invite participants</span><h3>Bring them into the room.</h3><p>Participants must join the same reachable Wi-Fi. On a new device, complete certificate trust first, then join the session.</p></div><button class="close-button" id="invite-close">${svg('close')}</button></div><div class="link-card"><div class="join-code-box"><span>SESSION CODE</span><strong>${escapeHtml(room.code)}</strong></div>${certificatePanel}${primary ? `<div class="lan-qr-panel"><img class="lan-qr-code" src="${qrUrl}" alt="QR code to join this SPECRI session"><div><strong>Next · Join this session</strong><p>After trusting the SPECRI certificate, scan this QR code with the phone camera to open the room join form.</p><code>${escapeHtml(primaryJoinUrl)}</code><button class="btn btn-primary btn-sm" data-copy-invite="${escapeHtml(primaryJoinUrl)}">Copy join link</button>${primary.bootstrapUrl ? `<button class="btn btn-sm" data-copy-instructions="${escapeHtml(primary.bootstrapUrl)}|${escapeHtml(primaryJoinUrl)}">Copy setup + join instructions</button>` : ''}</div></div>` : '<div class="auth-note">No private LAN IPv4 address was detected. Check the host Wi-Fi adapter and restart SPECRI.</div>'}<div class="link-list">${options.map((option) => { const joinUrl = `${option.url}/join/${room.code}`; return `<div class="link-row"><div><span class="muted" style="display:block;font-size:9px;margin-bottom:4px">${escapeHtml(option.label)}</span><code>${escapeHtml(joinUrl)}</code></div><button data-copy-invite="${escapeHtml(joinUrl)}">Copy</button></div>`; }).join('')}</div><div class="auth-note">Use numeric HTTPS IPv4 URLs for phones. Avoid <code>specri.local</code> unless you have confirmed mDNS resolution. If the numeric address times out, check the host firewall, AP/client isolation and VLAN policy. If the browser shows a certificate warning, install the root certificate and verify its fingerprint first.</div></div></section>`;
  document.body.appendChild(backdrop);
  $('#invite-close', backdrop).addEventListener('click', () => backdrop.remove());
  backdrop.addEventListener('click', (event) => { if (event.target === backdrop) backdrop.remove(); });
  $$('[data-copy-invite]', backdrop).forEach((button) => button.addEventListener('click', async () => {
    await copyText(button.dataset.copyInvite);
    button.textContent = 'Copied';
  }));
  $$('[data-copy-instructions]', backdrop).forEach((button) => button.addEventListener('click', async () => {
    const [setupUrl, joinUrl] = button.dataset.copyInstructions.split('|');
    await copyText(`SPECRI setup (install and verify the host certificate first): ${setupUrl}\nThen join this session: ${joinUrl}`);
    button.textContent = 'Copied';
  }));
}

async function leaveRoom() {
  const code = currentRoom?.room?.code || location.pathname.split('/')[2];
  try { await api('/api/room/leave', { method: 'POST', body: '{}' }); } catch { /* session may have ended */ }
  localStorage.removeItem(`specri_room_${code}`);
  cleanupRoomLoops();
  roomToken = null;
  setRoute(`/join/${code}`);
}

function updateStageMediaNotice() {
  const notice = $('#media-notice');
  if (!notice) return;
  const secure = window.isSecureContext;
  if (!secure || !navigator.mediaDevices?.getUserMedia) {
    notice.innerHTML = `${svg('lock')} <span>This page is not a trusted secure context. Open the HTTPS SPECRI address and install the host certificate on this device before using camera, microphone or screen sharing.</span>`;
  } else if (livekitMode) {
    const publishNote = livekitCanPublish ? 'This participant can publish media.' : 'Classroom participants are viewers; only the host can publish media. Team rooms allow up to 12 publishers.';
    notice.innerHTML = `${svg('lock')} <span>Connected to the self-hosted LiveKit SFU. Media stays on the local network. ${publishNote} Capacity still depends on host hardware, wired network, Wi-Fi access points and stream quality; large-room capacity must be benchmarked on the target setup.</span>`;
  } else {
    notice.innerHTML = `${svg('lock')} <span>Secure media is available. This room is using peer-to-peer media for up to 6 participants. Install the optional self-hosted LiveKit SFU to use a server-forwarded media plane for larger rooms.</span>`;
  }
}

function loadLiveKitSdk() {
  if (window.LivekitClient) return Promise.resolve(window.LivekitClient);
  if (livekitSdkPromise) return livekitSdkPromise;
  livekitSdkPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/vendor/livekit-client.umd.min.js';
    script.async = true;
    script.onload = () => window.LivekitClient ? resolve(window.LivekitClient) : reject(new Error('The LiveKit browser SDK did not expose its expected API. Re-run the SFU installer.'));
    script.onerror = () => reject(new Error('The local LiveKit browser SDK is missing. Run tools/install-livekit-sfu.ps1 on the SPECRI host.'));
    document.head.appendChild(script);
  });
  return livekitSdkPromise;
}

async function initializeRoomMedia(state) {
  livekitConnecting = true;
  let config;
  try { config = await api('/api/room/media-token', { method: 'POST', body: '{}' }); }
  catch (error) { livekitConnecting = false; throw error; }
  if (!config.enabled) {
    livekitConnecting = false;
    livekitMode = false;
    updateStageMediaNotice();
    syncPeers(state.participants);
    return;
  }
  livekitConnecting = true;
  livekitCanPublish = Boolean(config.canPublish);
  updateStageMediaNotice();
  const LK = await loadLiveKitSdk();
  const room = new LK.Room({ adaptiveStream: true, dynacast: true, stopLocalTrackOnUnpublish: false });
  room.on(LK.RoomEvent.TrackSubscribed, (track, publication, participant) => {
    const element = track.attach();
    const isHostPeer = Boolean(currentRoom?.participants?.find((person) => String(person.id) === String(participant.identity))?.isHost);
    const isHostScreen = isHostPeer && publication.source === LK.Track.Source.ScreenShare;
    element.autoplay = true;
    element.playsInline = true;
    element.dataset.livekitTrackSid = publication.trackSid || track.sid || '';
    element.dataset.peerId = String(participant.identity);
    if (track.kind === 'audio') {
      element.className = 'remote-audio';
      element.style.position = 'absolute';
      element.style.width = '1px';
      element.style.height = '1px';
      element.style.opacity = '0';
    } else {
      element.className = isHostScreen ? 'stage-video' : 'remote-tile';
      if (!isHostScreen) {
        element.style.position = 'absolute';
        element.style.width = '150px';
        element.style.height = '92px';
        element.style.right = `${12 + $('#remote-media-root').querySelectorAll('.remote-tile').length * 160}px`;
        element.style.bottom = '55px';
        element.style.objectFit = 'cover';
        element.style.zIndex = '2';
      }
    }
    $('#remote-media-root')?.appendChild(element);
    element.play?.().catch(() => {});
    if (isHostScreen && track.kind === 'video') {
      $('#stage-empty')?.style.setProperty('display', 'none');
      $('#stage-footer')?.style.setProperty('display', 'flex');
      if ($('#stage-caption-text')) $('#stage-caption-text').textContent = 'LIVE MEDIA FROM HOST';
    }
  });
  room.on(LK.RoomEvent.TrackUnsubscribed, (track) => {
    for (const element of track.detach()) element.remove();
    if (!$('#remote-media-root')?.querySelector('video')) clearLocalPreviewIfNeeded();
  });
  room.on(LK.RoomEvent.ParticipantDisconnected, (participant) => {
    $$(`[data-peer-id="${CSS.escape(String(participant.identity))}"]`).forEach((element) => element.remove());
  });
  room.on(LK.RoomEvent.Disconnected, () => {
    if (livekitRoom === room && currentRoom) showToast('The local SFU connection was interrupted. Reconnect to restore media.', 'error');
  });
  room.on(LK.RoomEvent.AudioPlaybackStatusChanged, () => {
    const notice = $('#media-notice');
    if (!notice) return;
    let enableButton = $('#enable-audio-playback');
    if (!room.canPlaybackAudio && !enableButton) {
      notice.insertAdjacentHTML('beforeend', '<button type="button" class="btn btn-sm" id="enable-audio-playback">Enable audio playback</button>');
      enableButton = $('#enable-audio-playback');
      enableButton?.addEventListener('click', async () => {
        try { await room.startAudio(); enableButton.remove(); }
        catch { showToast('Tap the page and try enabling audio again.', 'error'); }
      });
    } else if (room.canPlaybackAudio && enableButton) enableButton.remove();
  });
  await room.connect(config.url, config.token);
  livekitRoom = room;
  livekitMode = true;
  livekitConnecting = false;
  ['#screen-toggle', '#mic-toggle', '#camera-toggle'].forEach((selector) => {
    const control = $(selector);
    if (control) { control.disabled = !livekitCanPublish; control.title = livekitCanPublish ? '' : 'Only the host can publish media in a classroom; team rooms allow up to 12 publishers.'; }
  });
  updateStageMediaNotice();
}

async function publishLiveKitTrack(track, source, name) {
  if (!livekitRoom || !window.LivekitClient) return false;
  await livekitRoom.localParticipant.publishTrack(track, { source, name });
  return true;
}
async function unpublishLiveKitTrack(track) {
  if (!livekitRoom || !track) return;
  await livekitRoom.localParticipant.unpublishTrack(track);
}

async function toggleScreenShare() {
  if (livekitMode && !livekitCanPublish) return showToast('Only the host can share media in a classroom room. Team rooms allow publishing for up to 12 participants.', 'error');
  const total = currentRoom?.participantTotal ?? currentRoom?.participants?.length ?? 1;
  if (!livekitMode && total > 6) return showToast('This room has more than 6 participants. Configure the local LiveKit SFU to enable media beyond the small-room peer-to-peer limit.', 'error');
  if (screenStream) {
    const oldStream = screenStream;
    const oldTrack = oldStream.getVideoTracks()[0];
    screenStream = null;
    if (livekitMode) await unpublishLiveKitTrack(oldTrack);
    oldStream.getTracks().forEach((track) => track.stop());
    if (!livekitMode) await setLocalTrack('video', cameraTrack);
    $('#screen-toggle')?.classList.remove('active');
    $('#screen-toggle').innerHTML = `${svg('screen')}<span>Share screen</span>`;
    if (cameraTrack) showLocalPreview(localCameraStream, 'Camera preview');
    else clearLocalPreviewIfNeeded();
    return;
  }
  if (!navigator.mediaDevices?.getDisplayMedia) {
    showToast('Screen sharing is unavailable here. Open SPECRI over its trusted HTTPS address on a supported browser.', 'error');
    return;
  }
  try {
    screenStream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 15, max: 30 }, displaySurface: 'monitor' }, audio: false });
    const track = screenStream.getVideoTracks()[0];
    if (!track) throw new Error('No screen video track was returned.');
    track.contentHint = 'detail';
    track.addEventListener('ended', async () => {
      if (screenStream) {
        if (livekitMode) await unpublishLiveKitTrack(track);
        screenStream = null;
        if (!livekitMode) await setLocalTrack('video', cameraTrack);
        $('#screen-toggle')?.classList.remove('active');
        if ($('#screen-toggle')) $('#screen-toggle').innerHTML = `${svg('screen')}<span>Share screen</span>`;
        if (cameraTrack) showLocalPreview(localCameraStream, 'Camera preview'); else clearLocalPreviewIfNeeded();
      }
    });
    if (livekitMode) await publishLiveKitTrack(track, window.LivekitClient.Track.Source.ScreenShare, 'screen-share');
    else await setLocalTrack('video', track);
    showLocalPreview(screenStream, 'Your screen · Live');
    $('#screen-toggle')?.classList.add('active');
    $('#screen-toggle').innerHTML = `${svg('screen')}<span>Stop sharing</span>`;
    if ($('#stage-subtitle')) $('#stage-subtitle').textContent = 'Your screen is being shared with this room.';
  } catch (error) {
    screenStream = null;
    if (error.name !== 'NotAllowedError') showToast(error.message || 'Could not start screen sharing.', 'error');
  }
}

async function toggleMic() {
  if (livekitMode && !livekitCanPublish) return showToast('Only the host can publish media in a classroom room.', 'error');
  const total = currentRoom?.participantTotal ?? currentRoom?.participants?.length ?? 1;
  if (!livekitMode && total > 6) return showToast('This room has more than 6 participants. Configure the local LiveKit SFU to enable media beyond the small-room peer-to-peer limit.', 'error');
  if (micTrack) {
    if (livekitMode) await unpublishLiveKitTrack(micTrack);
    micTrack.stop();
    micTrack = null;
    localAudioStream = null;
    if (!livekitMode) await setLocalTrack('audio', null);
    $('#mic-toggle').classList.remove('active');
    $('#mic-toggle').innerHTML = `${svg('mic')}<span>Mic off</span>`;
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) return showToast('Microphone access needs the trusted SPECRI HTTPS address on this device.', 'error');
  try {
    localAudioStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    micTrack = localAudioStream.getAudioTracks()[0];
    if (livekitMode) await publishLiveKitTrack(micTrack, window.LivekitClient.Track.Source.Microphone, 'microphone');
    else await setLocalTrack('audio', micTrack);
    $('#mic-toggle').classList.add('active');
    $('#mic-toggle').innerHTML = `${svg('mic')}<span>Mic on</span>`;
  } catch (error) { showToast(error.message || 'Microphone access was denied.', 'error'); }
}

async function toggleCamera() {
  if (livekitMode && !livekitCanPublish) return showToast('Only the host can publish media in a classroom room.', 'error');
  const total = currentRoom?.participantTotal ?? currentRoom?.participants?.length ?? 1;
  if (!livekitMode && total > 6) return showToast('This room has more than 6 participants. Configure the local LiveKit SFU to enable media beyond the small-room peer-to-peer limit.', 'error');
  if (cameraTrack) {
    if (livekitMode) await unpublishLiveKitTrack(cameraTrack);
    cameraTrack.stop();
    cameraTrack = null;
    localCameraStream = null;
    if (!livekitMode && !screenStream) await setLocalTrack('video', null);
    $('#camera-toggle').classList.remove('active');
    $('#camera-toggle').innerHTML = `${svg('camera')}<span>Camera off</span>`;
    if (!screenStream) clearLocalPreviewIfNeeded();
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) return showToast('Camera access needs the trusted SPECRI HTTPS address on this device.', 'error');
  try {
    localCameraStream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { width: { ideal: 1280 }, height: { ideal: 720 } } });
    cameraTrack = localCameraStream.getVideoTracks()[0];
    if (livekitMode) await publishLiveKitTrack(cameraTrack, window.LivekitClient.Track.Source.Camera, 'camera');
    else if (!screenStream) await setLocalTrack('video', cameraTrack);
    if (!screenStream) showLocalPreview(localCameraStream, 'Your camera');
    $('#camera-toggle').classList.add('active');
    $('#camera-toggle').innerHTML = `${svg('camera')}<span>Camera on</span>`;
  } catch (error) { showToast(error.message || 'Camera access was denied.', 'error'); }
}

function showLocalPreview(stream, caption) {
  const root = $('#remote-media-root');
  if (!root) return;
  let video = $('#stage-video-main');
  if (!video) {
    video = document.createElement('video');
    video.id = 'stage-video-main';
    video.className = 'stage-video local';
    video.autoplay = true;
    video.playsInline = true;
    video.muted = true;
    root.appendChild(video);
  }
  video.srcObject = stream;
  video.style.transform = `scale(${stageZoom})`;
  video.play().catch(() => {});
  $('#stage-empty')?.style.setProperty('display', 'none');
  $('#stage-footer')?.style.setProperty('display', 'flex');
  $('#stage-caption-text').textContent = caption.toUpperCase();
  isFrozen = false;
  if ($('#freeze-screen')) $('#freeze-screen').innerHTML = `${svg('freeze')} Freeze`;
}
function clearLocalPreviewIfNeeded() {
  const video = $('#stage-video-main');
  if (video) video.remove();
  const anyRemote = $('#remote-media-root')?.querySelector('.stage-video, .remote-tile');
  if (!anyRemote) {
    $('#stage-empty')?.style.setProperty('display', 'block');
    $('#stage-footer')?.style.setProperty('display', 'none');
    if ($('#stage-subtitle') && currentRoom?.self?.isHost) $('#stage-subtitle').textContent = 'Start sharing your screen to bring everyone together.';
  }
}

async function setLocalTrack(kind, track) {
  const tasks = [];
  for (const [peerId, peer] of peerConnections) {
    const transceiver = peer.pc.getTransceivers().find((item) => item.receiver?.track?.kind === kind || item.sender?.track?.kind === kind);
    if (!transceiver) continue;
    tasks.push((async () => {
      await transceiver.sender.replaceTrack(track || null);
      transceiver.direction = track ? 'sendrecv' : 'recvonly';
      requestPeerNegotiation(peerId);
    })());
  }
  await Promise.allSettled(tasks);
}

function requestPeerNegotiation(peerId) {
  if (!currentRoom?.self) return;
  if (currentRoom.self.id < peerId) renegotiate(peerId);
  else sendSignal(peerId, 'renegotiate-request', null);
}

async function syncPeers(participants) {
  if (livekitMode || livekitConnecting) return;
  if (!currentRoom?.self || !window.RTCPeerConnection) return;
  const total = currentRoom.participantTotal ?? participants.length;
  if (total > 6) {
    for (const [peerId, peer] of peerConnections) { try { peer.pc.close(); } catch { /* noop */ } $(`#remote-${peerId}`)?.remove(); }
    peerConnections.clear();
    return;
  }
  const ownId = currentRoom.self.id;
  const participantIds = new Set(participants.filter((person) => person.id !== ownId).map((person) => person.id));
  for (const [peerId, peer] of peerConnections) {
    if (!participantIds.has(peerId)) {
      try { peer.pc.close(); } catch { /* noop */ }
      peerConnections.delete(peerId);
      $(`#remote-${peerId}`)?.remove();
      if (!peerConnections.size && !screenStream && !cameraTrack) clearLocalPreviewIfNeeded();
    }
  }
  for (const person of participants) {
    if (person.id === ownId || peerConnections.has(person.id)) continue;
    if (ownId < person.id) createPeer(person.id, true);
  }
}

function createPeer(peerId, initiator) {
  if (peerConnections.has(peerId) || !window.RTCPeerConnection) return peerConnections.get(peerId);
  const pc = new RTCPeerConnection({ iceServers: [] });
  const peer = { pc, candidates: [], remoteStream: null };
  peerConnections.set(peerId, peer);
  if (initiator) {
    pc.addTransceiver('audio', { direction: 'sendrecv' });
    pc.addTransceiver('video', { direction: 'sendrecv' });
  }
  pc.onicecandidate = (event) => { if (event.candidate) sendSignal(peerId, 'candidate', event.candidate.toJSON()); };
  pc.ontrack = (event) => {
    const stream = event.streams?.[0] || new MediaStream([event.track]);
    peer.remoteStream = stream;
    renderRemoteStream(peerId, stream);
  };
  pc.onconnectionstatechange = () => {
    if (['failed', 'closed'].includes(pc.connectionState)) {
      // The state poll will retry if the peer is still present.
      if (pc.connectionState === 'failed') showToast('A peer connection failed. Check that both devices are on the same local network.', 'error');
    }
  };
  if (initiator) renegotiate(peerId);
  return peer;
}

async function renegotiate(peerId) {
  const peer = peerConnections.get(peerId);
  if (!peer || peer.pc.signalingState !== 'stable') return;
  try {
    const offer = await peer.pc.createOffer();
    await peer.pc.setLocalDescription(offer);
    await sendSignal(peerId, 'offer', peer.pc.localDescription.toJSON());
  } catch (error) { console.warn('Renegotiation failed', error); }
}

async function sendSignal(to, type, data) {
  try { await api('/api/room/signal', { method: 'POST', body: JSON.stringify({ to, type, data }) }); }
  catch (error) { console.warn('Signal could not be sent', error); }
}


async function handleSignal(signal) {
  let peer = peerConnections.get(signal.from);
  if (signal.type === 'offer') {
    if (!peer) peer = createPeer(signal.from, false);
    try {
      await peer.pc.setRemoteDescription(new RTCSessionDescription(signal.data));
      for (const transceiver of peer.pc.getTransceivers()) transceiver.direction = 'sendrecv';
      for (const candidate of peer.candidates.splice(0)) await peer.pc.addIceCandidate(candidate);
      const answer = await peer.pc.createAnswer();
      await peer.pc.setLocalDescription(answer);
      await sendSignal(signal.from, 'answer', peer.pc.localDescription.toJSON());
    } catch (error) { console.warn('Could not answer peer offer', error); }
  } else if (signal.type === 'answer' && peer) {
    try {
      await peer.pc.setRemoteDescription(new RTCSessionDescription(signal.data));
      for (const candidate of peer.candidates.splice(0)) await peer.pc.addIceCandidate(candidate);
    } catch (error) { console.warn('Could not apply peer answer', error); }
  } else if (signal.type === 'candidate' && peer) {
    try {
      const candidate = new RTCIceCandidate(signal.data);
      if (peer.pc.remoteDescription) await peer.pc.addIceCandidate(candidate);
      else peer.candidates.push(candidate);
    } catch (error) { console.warn('Could not add ICE candidate', error); }
  } else if (signal.type === 'renegotiate-request' && currentRoom?.self?.id < signal.from) {
    await renegotiate(signal.from);
  }
}

function renderRemoteStream(peerId, stream) {
  const participant = currentRoom?.participants?.find((person) => person.id === peerId);
  const isHostPeer = Boolean(participant?.isHost);
  const root = $('#remote-media-root');
  if (!root) return;
  let video = $(`#remote-${peerId}`);
  if (!video) {
    video = document.createElement('video');
    video.id = `remote-${peerId}`;
    video.className = isHostPeer ? 'stage-video' : 'remote-tile';
    video.autoplay = true;
    video.playsInline = true;
    video.dataset.peerId = peerId;
    if (isHostPeer) video.muted = false;
    else {
      video.style.position = 'absolute';
      video.style.width = '150px';
      video.style.height = '92px';
      video.style.right = `${12 + root.querySelectorAll('.remote-tile').length * 160}px`;
      video.style.bottom = '55px';
      video.style.objectFit = 'cover';
      video.style.zIndex = '2';
      video.style.border = '2px solid #fff';
      video.style.borderRadius = '9px';
      video.style.background = '#171715';
      video.style.boxShadow = '0 5px 18px rgba(0,0,0,.18)';
    }
    root.appendChild(video);
  }
  video.srcObject = stream;
  video.play().catch(() => {});
  if (isHostPeer) {
    $('#stage-empty')?.style.setProperty('display', 'none');
    $('#stage-footer')?.style.setProperty('display', 'flex');
    $('#stage-caption-text').textContent = 'LIVE SCREEN FROM HOST';
    video.style.transform = `scale(${stageZoom})`;
  }
}

async function refreshRoomState() {
  if (!roomToken) return;
  try {
    const state = await api('/api/room/state');
    if (!currentRoom || state.room.id !== currentRoom.room.id) return;
    const oldPeople = currentRoom.participants.map((person) => person.id).join('|');
    const oldTotal = currentRoom.participantTotal ?? currentRoom.participants.length;
    currentRoom = state;
    renderParticipants(state.participants);
    renderMessages(state.messages);
    if (state.notes !== lastNotesValue && document.activeElement !== $('#shared-notes')) {
      $('#shared-notes').value = state.notes || '';
      lastNotesValue = state.notes || '';
    }
    renderMarkers(state.markers);
    if (oldPeople !== state.participants.map((person) => person.id).join('|') || oldTotal !== (state.participantTotal ?? state.participants.length)) syncPeers(state.participants);
    if (state.self.isHost === false && $('#stage-subtitle') && !screenStream) $('#stage-subtitle').textContent = 'Waiting for the host to share their screen.';
  } catch (error) {
    console.warn('Room refresh failed', error);
  }
}

function handleRealtimeEvent(type, payload) {
  if (!currentRoom) return;
  if (type === 'participant-joined') {
    currentRoom.participantTotal = payload.participantCount ?? currentRoom.participantTotal + 1;
    currentRoom.room.participantCount = currentRoom.participantTotal;
    if (!currentRoom.participants.some((person) => person.id === payload.participant?.id) && currentRoom.participants.length < 50) currentRoom.participants.push(payload.participant);
    renderParticipants(currentRoom.participants);
    syncPeers(currentRoom.participants);
  } else if (type === 'participant-left') {
    currentRoom.participantTotal = payload.participantCount ?? Math.max(0, currentRoom.participantTotal - 1);
    currentRoom.room.participantCount = currentRoom.participantTotal;
    currentRoom.participants = currentRoom.participants.filter((person) => person.id !== payload.participantId);
    renderParticipants(currentRoom.participants);
    syncPeers(currentRoom.participants);
  } else if (type === 'chat') {
    if (!currentRoom.messages.some((message) => message.id === payload.message?.id)) {
      currentRoom.messages.push(payload.message);
      if (currentRoom.messages.length > 120) currentRoom.messages.splice(0, currentRoom.messages.length - 120);
      renderMessages(currentRoom.messages);
    }
  } else if (type === 'notes-updated') {
    currentRoom.notes = payload.notes || '';
    if (payload.participantId !== currentRoom.self.id && document.activeElement !== $('#shared-notes')) {
      $('#shared-notes').value = currentRoom.notes;
      lastNotesValue = currentRoom.notes;
    }
    if ($('#notes-status')) $('#notes-status').textContent = `Updated · ${payload.updatedBy || 'A participant'} · ${timeShort(payload.updatedAt)}`;
  } else if (type === 'marker-added') {
    currentRoom.markers = [...(currentRoom.markers || []), payload.marker].slice(-30);
    renderMarkers(currentRoom.markers);
  } else if (type === 'signal') {
    lastSignalId = Math.max(lastSignalId, payload.id || 0);
    handleSignal(payload);
  } else if (type === 'room-closed') {
    const code = currentRoom.room.code;
    localStorage.removeItem(`specri_room_${code}`);
    cleanupRoomLoops();
    roomToken = null;
    showToast(payload.message || 'This session has ended.');
    setRoute('/');
  }
}

async function streamRoomEvents(signal) {
  const decoder = new TextDecoder();
  let retryDelay = 1200;
  while (roomToken && !signal.aborted) {
    if (document.visibilityState === 'hidden') {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      continue;
    }
    try {
      const response = await fetch('/api/room/events', {
        method: 'GET',
        headers: { 'X-Room-Token': roomToken, 'Accept': 'text/event-stream' },
        cache: 'no-store',
        signal,
      });
      if (!response.ok) {
        let message = `Realtime connection failed (${response.status}).`;
        try { message = (await response.json()).error || message; } catch { /* ignore */ }
        throw new Error(message);
      }
      retryDelay = 1200;
      const reader = response.body.getReader();
      let buffer = '';
      while (!signal.aborted) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split(/\r?\n\r?\n/);
        buffer = frames.pop() || '';
        for (const frame of frames) {
          let eventName = 'message';
          const dataLines = [];
          for (const line of frame.split(/\r?\n/)) {
            if (line.startsWith('event:')) eventName = line.slice(6).trim();
            else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
          }
          if (dataLines.length) {
            try { handleRealtimeEvent(eventName, JSON.parse(dataLines.join('\n'))); }
            catch (error) { console.warn('Could not process realtime event', error); }
          }
        }
      }
      if (!signal.aborted) await refreshRoomState();
    } catch (error) {
      if (signal.aborted) break;
      if (/expired/i.test(error.message)) {
        showToast('Your room connection expired. Please rejoin.', 'error');
        break;
      }
      console.warn('Realtime stream disconnected; retrying.', error);
      await new Promise((resolve) => setTimeout(resolve, retryDelay));
      retryDelay = Math.min(15000, Math.round(retryDelay * 1.8));
    }
  }
}

function renderMarkers(markers = []) {
  const root = $('#stage-markers');
  if (!root) return;
  const active = markers.filter((marker) => Date.now() - marker.createdAt < 60_000);
  root.innerHTML = active.map((marker) => `<div class="marker-pin" title="${escapeHtml(marker.name)}" style="position:absolute;z-index:4;left:${marker.x * 100}%;top:${marker.y * 100}%;transform:translate(-50%,-100%);pointer-events:none"><div style="width:25px;height:25px;border-radius:50% 50% 50% 4px;transform:rotate(-45deg);background:#171715;color:#fff;border:2px solid white;box-shadow:0 2px 9px #0003;display:grid;place-items:center;font-size:9px;font-weight:800"><span style="transform:rotate(45deg)">${escapeHtml(initials(marker.name).slice(0,1))}</span></div></div>`).join('');
}

function startRoomLoops(code) {
  cleanupRoomLoops();
  // Reconcile occasionally; realtime deltas arrive over one persistent SSE stream.
  pollTimer = setInterval(refreshRoomState, 30000);
  eventAbortController = new AbortController();
  streamRoomEvents(eventAbortController.signal);
  refreshRoomState();
}
function cleanupRoomLoops() {
  clearInterval(dashboardRefreshTimer);
  clearInterval(pollTimer);
  clearInterval(signalTimer);
  clearTimeout(notesTimer);
  eventAbortController?.abort();
  eventAbortController = null;
  if (livekitRoom) { try { livekitRoom.disconnect(); } catch { /* already disconnected */ } }
  livekitRoom = null;
  livekitMode = false;
  livekitCanPublish = true;
  livekitConnecting = false;
  dashboardRefreshTimer = null;
  pollTimer = null;
  signalTimer = null;
  notesTimer = null;
  ['#screen-toggle', '#mic-toggle', '#camera-toggle'].forEach((selector) => {
    const control = $(selector);
    if (control) { control.disabled = false; control.title = ''; }
  });
  for (const peer of peerConnections.values()) {
    try { peer.pc.close(); } catch { /* noop */ }
  }
  peerConnections.clear();
  if (screenStream) screenStream.getTracks().forEach((track) => track.stop());
  if (localAudioStream) localAudioStream.getTracks().forEach((track) => track.stop());
  if (localCameraStream) localCameraStream.getTracks().forEach((track) => track.stop());
  screenStream = null;
  localAudioStream = null;
  localCameraStream = null;
  micTrack = null;
  cameraTrack = null;
  isFrozen = false;
  isMarking = false;
  stageZoom = 1;
  lastSignalId = 0;
}

async function copyText(value) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(value);
  const input = document.createElement('textarea');
  input.value = value;
  input.style.position = 'fixed';
  input.style.opacity = '0';
  document.body.appendChild(input);
  input.select();
  const ok = document.execCommand('copy');
  input.remove();
  if (!ok) throw new Error('Could not copy the link.');
}

let roomResumeInProgress = false;
async function resumeRoomTransport() {
  if (!roomToken || !currentRoom || roomResumeInProgress || document.visibilityState === 'hidden') return;
  roomResumeInProgress = true;
  try {
    await refreshRoomState();
    if (eventAbortController) eventAbortController.abort();
    eventAbortController = new AbortController();
    streamRoomEvents(eventAbortController.signal);
  } finally {
    roomResumeInProgress = false;
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') resumeRoomTransport();
});
window.addEventListener('pageshow', () => resumeRoomTransport());
window.addEventListener('online', () => resumeRoomTransport());

window.addEventListener('popstate', () => {
  const path = location.pathname;
  if (path.startsWith('/join/')) return renderJoinPage(path.split('/')[2] || '');
  if (path.startsWith('/room/')) {
    const code = (path.split('/')[2] || '').toUpperCase();
    roomToken = localStorage.getItem(`specri_room_${code}`);
    if (roomToken) enterRoom(code); else renderJoinPage(code);
    return;
  }
  boot();
});

boot();
