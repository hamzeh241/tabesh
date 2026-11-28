function updatePagination() {
  var info = document.getElementById('pageInfo');
  var prev = document.getElementById('prevBtn');
  var next = document.getElementById('nextBtn');
  info.textContent = 'صفحه ' + state.page + ' از ' + (state.totalPages || 1);
  prev.disabled = state.page <= 1;
  next.disabled = state.page >= state.totalPages;
}
function changePage(delta) {
  var np = state.page + delta;
  if (np < 1 || np > state.totalPages) return;
  state.page = np;
  loadRequests();
}
async function loadRequests() {
  loading('loadBtn', true);
  try {
    var res = await window.tabeshAdminApi.request(buildUrl(state.page));
    var data = await res.json().catch(function(){ return {}; });
    if (!res.ok) throw new Error((data && data.error && data.error.message) || 'خطا در بارگذاری');
    state.total = data.meta ? data.meta.total : 0;
    state.totalPages = data.meta ? data.meta.total_pages : 1;
    renderTable(data.data);
    updatePagination();
  } catch (err) { showToast('خطا: ' + err.message, 'danger'); }
  finally { loading('loadBtn', false); }
}
function renderTable(rows) {
  var tbody = document.getElementById('requestsBody');
  tbody.innerHTML = '';
  if (!rows || !rows.length) {
    tbody.innerHTML = '<tr><td colspan="8" class="text-center py-5 text-muted">هیچ درخواستی یافت نشد.</td></tr>';
    return;
  }
  rows.forEach(function(r){
    var tr = document.createElement('tr');
    var typeLabel = r.type === 'contact' ? '<span class="badge bg-primary">تماس</span>' : '<span class="badge bg-info">استعلام</span>';
    var subject = r.subject || r.product || '-';
    var rid = parseInt(r.id, 10) || 0;
    tr.innerHTML =
      '<td>' + escapeHtml(rid) + '</td>' +
      '<td>' + typeLabel + '</td>' +
      '<td>' + escapeHtml(r.name || '-') + '</td>' +
      '<td>' + escapeHtml(r.contact) + '</td>' +
      '<td class="text-truncate-2" style="max-width:200px;">' + escapeHtml(subject) + '</td>' +
      '<td>' + getStatusBadge(r.status) + '</td>' +
      '<td>' + escapeHtml(r.created_at ? new Date(r.created_at).toLocaleString('fa-IR') : '-') + '</td>' +
      '<td><button type="button" class="btn btn-sm btn-outline-primary" data-id="' + rid + '">مشاهده</button></td>';
    tbody.appendChild(tr);
  });
}

// Delegated click handler — avoids inline handlers with interpolated IDs.
document.getElementById('requestsBody').addEventListener('click', function (e) {
  var btn = e.target && e.target.closest ? e.target.closest('button[data-id]') : null;
  if (!btn) return;
  var id = Number(btn.getAttribute('data-id'));
  if (id) openDetail(id);
});