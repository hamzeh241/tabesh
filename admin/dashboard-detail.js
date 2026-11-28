async function openDetail(id) {
  try {
    var res = await window.tabeshAdminApi.request('/api/requests/' + id);
    var data = await res.json().catch(function(){ return {}; });
    if (!res.ok) throw new Error((data && data.error && data.error.message) || 'خطا در دریافت جزئیات');
    var req = data.data && data.data.request ? data.data.request : data.data;
    var notes = data.data && data.data.notes ? data.data.notes : [];
    var history = data.data && data.data.history ? data.data.history : [];

    var html = '<dl class="row mb-4">';
    html += '<dt class="col-sm-3">شناسه</dt><dd class="col-sm-9">' + escapeHtml(req.id) + '</dd>';
    html += '<dt class="col-sm-3">نوع</dt><dd class="col-sm-9">' + (req.type === 'contact' ? 'تماس' : 'استعلام محصول') + '</dd>';
    html += '<dt class="col-sm-3">نام</dt><dd class="col-sm-9">' + escapeHtml(req.name || '-') + '</dd>';
    html += '<dt class="col-sm-3">تماس</dt><dd class="col-sm-9">' + escapeHtml(req.contact) + '</dd>';
    if (req.subject) html += '<dt class="col-sm-3">موضوع</dt><dd class="col-sm-9">' + escapeHtml(req.subject) + '</dd>';
    if (req.product) html += '<dt class="col-sm-3">محصول</dt><dd class="col-sm-9">' + escapeHtml(req.product) + '</dd>';
    if (req.message) html += '<dt class="col-sm-3">پیام</dt><dd class="col-sm-9">' + escapeHtml(req.message) + '</dd>';
    html += '<dt class="col-sm-3">وضعیت</dt><dd class="col-sm-9">' + getStatusBadge(req.status) + '</dd>';
    html += '<dt class="col-sm-3">تاریخ ایجاد</dt><dd class="col-sm-9">' + escapeHtml(req.created_at ? new Date(req.created_at).toLocaleString('fa-IR') : '-') + '</dd>';
    html += '<dt class="col-sm-3">تاریخ بروزرسانی</dt><dd class="col-sm-9">' + escapeHtml(req.updated_at ? new Date(req.updated_at).toLocaleString('fa-IR') : '-') + '</dd>';
    html += '</dl>';

    if (notes.length) {
      html += '<h6 class="mt-3">یادداشت‌ها</h6><ul class="list-group mb-3">';
      notes.forEach(function(n){
        html += '<li class="list-group-item"><strong>' + escapeHtml(n.created_by) + '</strong> در ' + escapeHtml(n.created_at ? new Date(n.created_at).toLocaleString('fa-IR') : '') + '<br>' + escapeHtml(n.note) + '</li>';
      });
      html += '</ul>';
    }
    if (history.length) {
      html += '<h6 class="mt-3">تاریخچه</h6><ul class="list-group mb-3">';
      history.forEach(function(h){
        var act = h.action === 'status_changed' ? 'تغییر وضعیت' : (h.action === 'note_added' ? 'یادداشت' : 'ایجاد');
        var oldS = h.old_status ? getStatusBadge(h.old_status) : '';
        var newS = h.new_status ? getStatusBadge(h.new_status) : '';
        var details = h.details ? '<br><small class="text-muted">' + escapeHtml(h.details) + '</small>' : '';
        html += '<li class="list-group-item"><strong>' + act + '</strong> توسط ' + escapeHtml(h.changed_by) + ' در ' + escapeHtml(h.changed_at ? new Date(h.changed_at).toLocaleString('fa-IR') : '') + details;
        if (oldS && newS) html += '<br>' + oldS + ' → ' + newS;
        html += '</li>';
      });
      html += '</ul>';
    }

    html += '<hr><h6>تغییر وضعیت / ثبت یادداشت</h6>';
    html += '<form id="updateForm">';
    html += '<div class="row mb-3"><label class="col-sm-3 col-form-label">وضعیت جدید</label><div class="col-sm-9"><select name="status" class="form-select" id="newStatus" required>';
    ['new','in_progress','follow_up','completed','rejected'].forEach(function(s){
      var lbl = {'new':'جدید','in_progress':'در حال بررسی','follow_up':'پیگیری','completed':'تکمیل شده','rejected':'رد شده'}[s];
      var selected = s === req.status ? ' selected' : '';
      html += '<option value="' + s + '"' + selected + '>' + lbl + '</option>';
    });
    html += '</select></div></div>';
    html += '<div class="row mb-3"><label class="col-sm-3 col-form-label">یادداشت (اختیاری)</label><div class="col-sm-9"><textarea name="note" class="form-control" rows="3" id="newNote" placeholder="یادداشت مدیریتی..."></textarea></div></div>';
    html += '<div class="row"><div class="col-sm-3"></div><div class="col-sm-9"><button type="submit" class="btn btn-primary" id="updateBtn"><span id="updateSpinner" class="loader hidden me-2"></span>ذخیره</button></div></div>';
    html += '</form>';

    document.getElementById('detailBody').innerHTML = html;
    var updateForm = document.getElementById('updateForm');
    if (updateForm) updateForm.addEventListener('submit', function (e) { e.preventDefault(); submitUpdate(Number(req.id)); });
    var modal = new bootstrap.Modal(document.getElementById('detailModal'));
    modal.show();
  } catch (err) { showToast('خطا: ' + err.message, 'danger'); }
}