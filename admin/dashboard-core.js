/* ==========================================================================
   Admin Dashboard core — uses window.tabeshAdminApi
   ========================================================================== */
var state = { page: 1, limit: 20, status: '', type: '', q: '', total: 0, totalPages: 1 };

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg, type) {
  var alertEl = document.getElementById('sessionAlert');
  alertEl.className = 'alert alert-' + type + ' mb-4';
  alertEl.textContent = msg;
  alertEl.style.display = 'block';
  setTimeout(function(){ alertEl.style.display = 'none'; }, 5000);
}
function loading(btnId, show) {
  var btn = document.getElementById(btnId);
  var sp = document.getElementById(btnId + 'Spinner');
  if (!btn || !sp) return;
  btn.disabled = show;
  sp.classList.toggle('hidden', !show);
}
function getStatusBadge(status) {
  var labels = { new: 'جدید', in_progress: 'در حال بررسی', follow_up: 'پیگیری', completed: 'تکمیل شده', rejected: 'رد شده' };
  var key = Object.prototype.hasOwnProperty.call(labels, status) ? status : 'new';
  var cls = 'badge badge-status badge-' + key;
  return '<span class="' + cls + '">' + escapeHtml(labels[key]) + '</span>';
}
function buildUrl(page) {
  var url = '/api/requests?page=' + encodeURIComponent(page) + '&limit=' + encodeURIComponent(state.limit);
  if (state.status) url += '&status=' + encodeURIComponent(state.status);
  if (state.type) url += '&type=' + encodeURIComponent(state.type);
  if (state.q) url += '&q=' + encodeURIComponent(state.q);
  return url;
}
async function checkSession() {
  try {
    var res = await fetch('/api/auth/me', { credentials: 'include', headers: { 'Accept': 'application/json' } });
    if (res.ok) {
      var data = await res.json();
      if (data && data.data && data.data.username) {
        showToast('جلسه فعال: ' + data.data.username, 'success');
        loadRequests();
        return true;
      }
    }
    window.location.href = '/admin/login';
    return false;
  } catch (e) {
    window.location.href = '/admin/login';
    return false;
  }
}