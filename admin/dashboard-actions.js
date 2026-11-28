async function exportCsv() {
  loading('exportBtn', true);
  try {
    var url = buildUrl(1).replace('/api/requests', '/api/export');
    var res = await window.tabeshAdminApi.request(url);
    if (!res.ok) {
      var data = await res.json().catch(function(){ return {}; });
      throw new Error((data && data.error && data.error.message) || 'خطا در خروجی');
    }
    var blob = await res.blob();
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'tabesh_requests_export.csv';
    a.click();
    // Delayed revoke to allow the click to register
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 1000);
    showToast('فایل CSV دانلود شد.', 'success');
  } catch (err) { showToast('خطا: ' + err.message, 'danger'); }
  finally { loading('exportBtn', false); }
}
async function logout() {
  try {
    var res = await window.tabeshAdminApi.request('/api/auth/logout', { method: 'POST' });
    var data = await res.json().catch(function(){ return {}; });
    if (!res.ok) {
      showToast('خطا در خروج: ' + ((data && data.error && data.error.message) || 'نامشخص'), 'danger');
      return;
    }
    window.tabeshAdminApi.clearCsrfToken();
  } catch (e) {
    showToast('خطا در خروج.', 'danger');
    return;
  }
  window.location.href = '/admin/login';
}
document.getElementById('loadBtn').addEventListener('click', function(){
  state.page = 1;
  state.status = document.getElementById('statusFilter').value;
  state.type = document.getElementById('typeFilter').value;
  state.q = document.getElementById('searchFilter').value.trim();
  loadRequests();
});
document.getElementById('prevBtn').addEventListener('click', function(){ changePage(-1); });
document.getElementById('nextBtn').addEventListener('click', function(){ changePage(1); });
document.getElementById('exportBtn').addEventListener('click', exportCsv);
document.getElementById('searchFilter').addEventListener('keypress', function(e){ if(e.key==='Enter'){ state.page=1; state.q=this.value.trim(); state.status=document.getElementById('statusFilter').value; state.type=document.getElementById('typeFilter').value; loadRequests(); } });
checkSession();