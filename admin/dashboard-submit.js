async function submitUpdate(id) {
  var status = document.getElementById('newStatus').value;
  var note = document.getElementById('newNote').value.trim() || undefined;
  loading('updateBtn', true);
  try {
    var res = await window.tabeshAdminApi.changeStatus(id, status, note);
    var data = res.data;
    if (!res.ok) throw new Error((data && data.error && data.error.message) || 'خطا در به‌روزرسانی');
    showToast('درخواست به‌روزرسانی شد.', 'success');
    var modalEl = document.getElementById('detailModal');
    bootstrap.Modal.getInstance(modalEl).hide();
    loadRequests();
  } catch (err) { showToast('خطا: ' + err.message, 'danger'); }
  finally { loading('updateBtn', false); }
}