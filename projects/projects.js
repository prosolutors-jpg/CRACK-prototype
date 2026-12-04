/* Projects: "Create project" dialog adds a row to the list */
(function () {
  var dlg = document.getElementById('dlg-project'), form = dlg.querySelector('form');
  var f = form.elements, tbody = document.querySelector('main tbody');
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var codeEdited = false;

  function words(s) { return s.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean); }
  function autoCode(name) { var w = words(name); return (w.length > 1 ? w.map(function (x) { return x[0]; }).join('') : (w[0] || '')).slice(0, 3).toUpperCase(); }
  function tile(code, name) { var w = words(name); return (w.length > 1 ? w[0][0] + w[1][0] : (code || name).slice(0, 2)).toUpperCase(); }
  function money(n) { return !n ? '—' : n >= 1e6 ? '$' + +(n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? '$' + Math.round(n / 1e3) + 'k' : '$' + n; }
  function fmt(v) { if (!v) return '—'; var d = v.split('-'); return +d[2] + ' ' + MON[+d[1] - 1] + ' ' + d[0]; }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }
  function bad(input, on) { input.setAttribute('aria-invalid', on ? 'true' : 'false'); var e = input.parentNode.querySelector('.err'); if (e) e.hidden = !on; }

  function open() {
    form.reset(); codeEdited = false; dlg.querySelector('[data-folder]').textContent = 'New project';
    [].forEach.call(form.querySelectorAll('[aria-invalid]'), function (i) { bad(i, false); });
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    f.name.focus();
  }
  function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }

  f.name.addEventListener('input', function () {
    dlg.querySelector('[data-folder]').textContent = f.name.value.trim() || 'New project';
    if (!codeEdited) f.code.value = autoCode(f.name.value);
  });
  f.code.addEventListener('input', function () { codeEdited = true; f.code.value = f.code.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-close]')) close(); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = f.name.value.trim(), code = f.code.value.trim(), ok = true;
    bad(f.name, !name); if (!name) ok = false;
    bad(f.code, code.length < 2); if (code.length < 2) ok = false;
    var dueBad = f.start.value && f.due.value && f.due.value <= f.start.value; bad(f.due, dueBad); if (dueBad) ok = false;
    if (!ok) { form.querySelector('[aria-invalid="true"]').focus(); return; }

    var rows = tbody.querySelectorAll('tr'), row = rows[0].cloneNode(true), pm = f.pm.value.split('|');
    var cell = function (l) { return row.querySelector('td[data-l="' + l + '"]'); };
    var pc = cell('Project'), spans = pc.querySelectorAll('span');
    spans[1].textContent = tile(code, name); // tile
    pc.querySelector('a').textContent = name;
    pc.querySelector('a').nextElementSibling.textContent = code + ' · ' + f.type.value;
    var star = pc.querySelector('[aria-label="Starred"]'), plain = rows[3] && rows[3].querySelector('[aria-label="Starred"]');
    if (star && plain) star.outerHTML = plain.outerHTML;
    pc.querySelector('span span').style.background = '#01245A';
    var mgr = cell('Project manager').querySelector('span'); mgr.lastChild.textContent = pm[1];
    var av = mgr.querySelector('[title]'); av.textContent = pm[0]; av.title = pm[0]; av.style.background = pm[2];
    var prog = cell('Progress'); prog.querySelector('.a-x').style.width = '0%'; [].forEach.call(prog.querySelectorAll('span'), function (x) { if (/^d+%$/.test(x.textContent.trim())) x.textContent = '0%'; });
    var bud = parseFloat(f.budget.value.replace(/[^0-9.]/g, '')) || 0;
    cell('Budget').textContent = money(bud); cell('Spent').textContent = '$0'; cell('Due').textContent = fmt(f.due.value);
    var team = cell('Team').querySelector('span'), first = team.children[0].cloneNode(true);
    first.querySelector('[title]').textContent = pm[0]; first.querySelector('[title]').title = pm[0]; first.querySelector('[title]').style.background = pm[2];
    team.innerHTML = ''; team.appendChild(first);
    row.classList.add('new-row'); tbody.insertBefore(row, rows[0]);

    [].forEach.call(document.querySelectorAll('main button'), function (b) {
      var m = b.textContent.trim().match(/^(All|Active) (\d+)$/); if (m) b.textContent = m[1] + ' ' + (+m[2] + 1);
    });
    [].forEach.call(document.querySelectorAll('main span,main div'), function (n) {
      var m = !n.children.length && n.textContent.match(/^Showing (d+) of (d+) projects$/); if (m) n.textContent = 'Showing ' + (+m[1] + 1) + ' of ' + (+m[2] + 1) + ' projects';
    });
    close();
    toast('Project “' + name + '” created' + (f.drive.checked ? ' · Drive folder ready' : ''));
  });

  [].forEach.call(document.querySelectorAll('main button'), function (b) {
    if (/Create project/.test(b.textContent)) b.addEventListener('click', open);
  });
  document.addEventListener('crack:new-project', open);
  if (/[?&]new=1/.test(location.search)) { history.replaceState(null, '', location.pathname); open(); }
})();
