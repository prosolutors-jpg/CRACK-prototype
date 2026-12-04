/* Project members: changing a role updates the "Can access" text */
(function () {
  var ACC = { 'Project manager': 'Everything in this project', 'Lead engineer': 'Tasks, assets, chat, approvals', 'Engineer': 'Tasks, assets, chat',
    'Site engineer': 'Tasks, site photos, chat', 'Accountant': 'Finance, procurement, chat', 'Approver': 'Approve expenses and orders', 'Viewer': 'Read only' };
  document.addEventListener('change', function (e) {
    var s = e.target.closest('select[data-role]'); if (!s) return;
    var out = document.querySelector('[data-access="' + s.getAttribute('data-role') + '"]');
    if (out) out.textContent = ACC[s.value] || '';
  });
})();
