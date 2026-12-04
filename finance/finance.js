/* Finance: Expenses / Procurement tabs */
(function () {
  var tabs = document.querySelectorAll('[data-tab]'), panels = document.querySelectorAll('[data-panel]'), lab = document.querySelector('[data-add-label]');
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-tab');
      tabs.forEach(function (t) { var on = t === b; t.classList.toggle('on', on); t.classList.toggle('off', !on); t.setAttribute('aria-selected', on); });
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== id; });
      if (lab) lab.textContent = id === 'exp' ? 'Add expense' : 'New purchase order';
    });
  });
})();

/* Finance: "Add expense" / "New purchase order" dialog adds a row to the active table */
(function () {
  var dlg = document.getElementById('dlg-expense'), form = dlg.querySelector('form'), f = form.elements;
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], mode = 'exp';
  function day(v) { var d = v ? v.split('-') : null; if (!d) { var t = new Date(); return t.getDate() + ' ' + MON[t.getMonth()]; } return +d[2] + ' ' + MON[+d[1] - 1]; }
  function iso() { var t = new Date(); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function toast(msg) { var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3200); }
  function bad(input, on) { input.setAttribute('aria-invalid', on ? 'true' : 'false'); var e = input.parentNode.querySelector('.err'); if (e) e.hidden = !on; }
  function activeMode() { var t = document.querySelector('[data-tab].on'); return t && t.getAttribute('data-tab') === 'proc' ? 'proc' : 'exp'; }

  function open() {
    mode = activeMode(); form.reset(); f.date.value = iso();
    var proc = mode === 'proc';
    dlg.querySelector('[data-title]').textContent = proc ? 'New purchase order' : 'Add expense';
    dlg.querySelector('[data-sub]').textContent = proc ? 'Order materials or services from a vendor. It goes to an approver first.' : 'Record a cost against a project. It goes to an approver first.';
    dlg.querySelector('[data-lbl-desc]').textContent = proc ? 'What are you ordering?' : 'Description';
    dlg.querySelector('[data-lbl-file]').textContent = proc ? 'Quotation' : 'Receipt or invoice';
    dlg.querySelector('[data-submit]').textContent = proc ? 'Create purchase order' : 'Save expense';
    [].forEach.call(dlg.querySelectorAll('[data-mode]'), function (n) { n.hidden = n.getAttribute('data-mode') !== mode; });
    dlg.querySelector('[data-file]').textContent = 'No file attached';
    [].forEach.call(form.querySelectorAll('[aria-invalid]'), function (i) { bad(i, false); });
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    f.desc.focus();
  }
  function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-close]')) close(); });
  var fin = dlg.querySelector('[data-filein]');
  dlg.querySelector('[data-attach]').addEventListener('click', function () { fin.click(); });
  fin.addEventListener('change', function () { dlg.querySelector('[data-file]').textContent = fin.files[0] ? fin.files[0].name + ' · link saved from Drive' : 'No file attached'; });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var amt = parseFloat(String(f.amount.value).replace(/[^0-9.]/g, '')), ok = true;
    bad(f.desc, !f.desc.value.trim()); bad(f.vendor, !f.vendor.value.trim()); bad(f.amount, !(amt > 0));
    if (!f.desc.value.trim() || !f.vendor.value.trim() || !(amt > 0)) ok = false;
    if (!ok) { form.querySelector('[aria-invalid="true"]').focus(); return; }
    var panel = document.querySelector('[data-panel="' + mode + '"]'), tb = panel.querySelector('tbody'), rows = tb.querySelectorAll('tr');
    var money = '$' + amt.toLocaleString('en-US', { maximumFractionDigits: 2 });
    var tpl = [].filter.call(rows, function (r) { return /Pending|Awaiting/.test(r.textContent); })[0] || rows[0], row = tpl.cloneNode(true);
    var c = function (l) { return row.querySelector('td[data-l="' + l + '"]'); };
    c('Amount').querySelector('b').textContent = money;
    if (mode === 'exp') {
      c('Description').querySelector('b').textContent = f.desc.value.trim();
      c('Date').textContent = day(f.date.value); c('Category').textContent = f.cat.value; c('Vendor').textContent = f.vendor.value.trim();
      var av = c('Added by').querySelector('[title]'); av.textContent = 'AR'; av.title = 'AR'; av.style.background = '#172B4D';
      av.parentNode.lastChild.textContent = 'Ahmed Raza';
      c('Status').querySelector('span').textContent = 'Pending';
    } else {
      var max = 0; [].forEach.call(rows, function (r) { var m = r.textContent.match(/PO-(\d+)/); if (m) max = Math.max(max, +m[1]); });
      var po = c('Purchase order'); po.querySelector('span span').textContent = 'PO-' + (max + 1); po.querySelector('a').textContent = f.desc.value.trim();
      c('Vendor').textContent = f.vendor.value.trim(); c('Delivery').textContent = f.delivery.value ? day(f.delivery.value) : '—';
      c('Status').querySelector('span').textContent = 'Awaiting approval';
    }
    row.classList.add('new-row'); tb.insertBefore(row, rows[0]);
    var tab = document.querySelector('[data-tab="' + mode + '"]'); tab.textContent = tab.textContent.replace(/(\d+)$/, function (n) { return +n + 1; });
    close(); toast(mode === 'proc' ? 'Purchase order created · awaiting approval' : 'Expense added · pending approval');
  });
  var btn = document.querySelector('[data-add-label]'); if (btn) btn.closest('button').addEventListener('click', open);
})();
