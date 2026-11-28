/* ==========================================================================
   Admin API client for TABESH admin panel.
   Uses same CSRF handling as assets/js/main.js.
   ========================================================================== */
(function () {
  'use strict';

  var CSRF_STORAGE_KEY = 'tabesh.csrfToken';
  var memoryToken = null;

  function readToken() {
    if (memoryToken) return memoryToken;
    try { memoryToken = localStorage.getItem(CSRF_STORAGE_KEY) || null; } catch (e) { memoryToken = null; }
    return memoryToken;
  }

  function saveToken(token) {
    memoryToken = token || null;
    try {
      if (token) localStorage.setItem(CSRF_STORAGE_KEY, token);
      else localStorage.removeItem(CSRF_STORAGE_KEY);
    } catch (e) { /* ignore */ }
  }

  async function ensureToken() {
    var current = readToken();
    if (current) return current;
    try {
      var res = await fetch('/api/auth/me', { credentials: 'include', headers: { 'Accept': 'application/json' } });
      if (res.ok) {
        var data = await res.json();
        if (data && data.data && data.data.csrfToken) saveToken(data.data.csrfToken);
      }
    } catch (e) { /* ignore */ }
    return readToken();
  }

  async function login(username, password) {
    var res = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ username: username, password: password })
    });
    var data = await res.json().catch(function () { return {}; });
    if (res.ok && data && data.data && data.data.csrfToken) saveToken(data.data.csrfToken);
    return { ok: res.ok, status: res.status, data: data };
  }

  async function request(path, options) {
    options = options || {};
    var method = (options.method || 'GET').toUpperCase();
    var mutating = method === 'POST' || method === 'PATCH' || method === 'DELETE';
    options.credentials = 'include';
    options.headers = options.headers || {};
    options.headers['Accept'] = options.headers['Accept'] || 'application/json';

    if (mutating) {
      var token = await ensureToken();
      options.headers['X-CSRF-Token'] = token || '';
    }
    return fetch(path, options);
  }

  async function changeStatus(requestId, status, note) {
    var payload = { status: status };
    if (note !== undefined && note !== null && note !== '') payload.note = note;
    var res = await request('/api/requests/' + encodeURIComponent(requestId), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    var data = await res.json().catch(function () { return {}; });
    return { ok: res.ok, status: res.status, data: data };
  }

  window.tabeshAdminApi = {
    login: login,
    request: request,
    changeStatus: changeStatus,
    getCsrfToken: readToken,
    setCsrfToken: saveToken,
    clearCsrfToken: function () { saveToken(null); },
    ensureToken: ensureToken
  };
})();