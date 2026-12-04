/* Project board: filters, grouping, drag & drop, inline task creation and a task details panel */
(function () {
  var root = document.getElementById('board'); if (!root) return;
  var P = { SK: ['Sara Khan', '#A84A05'], BH: ['Bilal Hussain', '#5E4DB2'], UT: ['Usman Tariq', '#1F6A5E'], ZA: ['Zainab Ali', '#0055CC'], HJ: ['Hina Javed', '#A54800'], AR: ['Ahmed Raza', '#01245A'] };
  var COLS = [['todo', 'To do', '#8590A2', 0], ['prog', 'In progress', '#0055CC', 4], ['review', 'In review', '#5E4DB2', 0], ['done', 'Done', '#22A06B', 0]];
  var LABELS = { Structural: ['#E9F2FF', '#0055CC'], Site: ['#DCFFF1', '#1F6A5E'], Procurement: ['#FFF1E6', '#A84A05'], Finance: ['#F3F0FF', '#5E4DB2'], Management: ['#F1F2F4', '#44546F'] };
  var PRI = { Highest: '#AE2E24', High: '#F76A07', Medium: '#626F86', Low: '#8590A2' };
  var TODAY = '2026-12-04', next = 152, me = 'AR';
  function T(key, title, st, label, pri, who, due, cm, files, subs, desc, blocked) { return { key: key, title: title, st: st, label: label, pri: pri, who: who, due: due, cm: cm, files: files, subs: subs || [], desc: desc || '', blocked: !!blocked, comments: [] }; }
  var tasks = [
    T('RBR-151', 'Order waterproofing membrane', 'todo', 'Procurement', 'Medium', 'ZA', '2026-12-09', 3, 1, [['Get 3 quotes', 1], ['Approve vendor', 0], ['Raise PO', 0]], 'Membrane for the deck slab. Compare SealTech and two other vendors before raising the PO.'),
    T('RBR-150', 'Prepare Pier 4 formwork drawings', 'todo', 'Structural', 'High', 'SK', '2026-12-11', 5, 3, [['Layout', 0], ['Reinforcement details', 0], ['Issue for review', 0]], 'Formwork drawings for Pier 4, following the Pier 3 revisions.'),
    T('RBR-148', 'Schedule load test with the testing lab', 'todo', 'Site', 'Low', 'BH', '2026-12-16', 2, 0, [], 'Agree a date with the lab and confirm access to the bridge deck.'),
    T('RBR-142', 'Revise Pier 3 rebar drawings', 'prog', 'Structural', 'Highest', 'AR', '2026-12-02', 5, 2, [['Close lap length comments', 1], ['Update bar schedule', 1], ['Issue Rev 2', 0]], 'Revise the Pier 3 rebar drawings after the design review comments.'),
    T('RBR-145', 'Scaffolding inspection, Pier 3', 'prog', 'Site', 'Medium', 'BH', '2026-12-05', 3, 4, [['Walk the scaffold', 1], ['Photograph tags', 1]], 'Weekly scaffold inspection before the next pour.'),
    T('RBR-146', 'Reconcile crane hire invoice', 'prog', 'Finance', 'Medium', 'ZA', '2026-12-02', 2, 1, [['Match to timesheets', 0], ['Confirm rate', 0]], 'Invoice from Apex Lifting does not match the signed timesheets.', true),
    T('RBR-144', 'Bearing pad installation method statement', 'review', 'Structural', 'High', 'UT', '2026-12-06', 3, 2, [['Draft', 1], ['Internal review', 1], ['Client submission', 0]], 'Method statement for installing the new bearing pads.'),
    T('RBR-147', 'November progress report', 'review', 'Management', 'Medium', 'UT', '2026-12-07', 2, 1, [], 'Monthly progress report for the client.'),
    T('RBR-139', 'Bearing pad spec approval', 'done', 'Structural', 'Low', 'AR', '2026-11-28', 1, 2, [], 'Specification approved by the client.'),
    T('RBR-137', 'Site mobilisation', 'done', 'Site', 'Medium', 'BH', '2026-11-20', 3, 5, [], 'Site office, storage and access set up.'),
    T('RBR-135', 'Topographic survey', 'done', 'Site', 'Low', 'HJ', '2026-11-14', 2, 3, [], 'Survey completed and drawings filed to Drive.')
  ];
  tasks.forEach(function (t, i) { t.id = i + 1; });
  tasks[3].comments = [{ w: 'UT', t: 'Please close the lap length comments first.', a: '2 days ago' }, { w: 'SK', t: 'Done, Rev 2 is on Drive.', a: 'Yesterday' }];
  var S = { q: '', who: '', mine: false, pri: '', label: '', group: 'none', comp: '', open: 0 };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function ic(p, s) { return '<svg width="' + (s || 16) + '" height="' + (s || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var I = {
    search: '<circle cx="11" cy="11" r="7"></circle><path d="m21 21-4.3-4.3"></path>', plus: '<path d="M5 12h14"></path><path d="M12 5v14"></path>',
    msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>', clip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>',
    cal: '<rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M16 2v4M8 2v4M3 10h18"></path>', x: '<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>',
    task: '<rect width="18" height="18" x="3" y="3" rx="3"></rect><path d="m8 12 3 3 5-6"></path>', flag: '<path d="M4 22V4"></path><path d="M4 4h13l-2 4 2 4H4"></path>',
    up: '<path d="m6 15 6-6 6 6"></path>', up2: '<path d="m6 11 6-6 6 6"></path><path d="m6 19 6-6 6 6"></path>', eq: '<path d="M5 9h14"></path><path d="M5 15h14"></path>', down: '<path d="m6 9 6 6 6-6"></path>',
    dots: '<circle cx="5" cy="12" r="1"></circle><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle>'
  };
  function priIcon(p) { var c = PRI[p], path = p === 'Highest' ? I.up2 : p === 'High' ? I.up : p === 'Medium' ? I.eq : I.down; return '<span class="bd-pri" title="' + p + ' priority" style="color:' + c + '">' + ic(path, 16) + '</span>'; }
  function ava(w, cls) { var p = P[w]; return p ? '<span class="' + (cls || 'bd-ava') + '" title="' + p[0] + '" style="background:' + p[1] + '">' + w + '</span>' : ''; }
  function dfmt(d) { var m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], p = d.split('-'); return +p[2] + ' ' + m[+p[1] - 1]; }
  function dueCls(t) { if (t.st === 'done') return ''; if (t.due < TODAY) return ' over'; var d = (new Date(t.due) - new Date(TODAY)) / 864e5; return d <= 2 ? ' soon' : ''; }
  function visible(t) {
    if (S.q && (t.title + ' ' + t.key + ' ' + t.label).toLowerCase().indexOf(S.q.toLowerCase()) < 0) return false;
    if (S.mine && t.who !== me) return false; if (S.who && t.who !== S.who) return false;
    if (S.pri && t.pri !== S.pri) return false; if (S.label && t.label !== S.label) return false; return true;
  }
  function toast(m) { var n = document.createElement('div'); n.className = 'bd-toast'; n.setAttribute('role', 'status'); n.textContent = m; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 2600); }

  function card(t, i) {
    var sub = t.subs.length ? '<div class="bd-sub"><span class="bd-bar"><i style="width:' + Math.round(t.subs.filter(function (s) { return s[1]; }).length / t.subs.length * 100) + '%"></i></span>' + t.subs.filter(function (s) { return s[1]; }).length + '/' + t.subs.length + '</div>' : '';
    var lab = LABELS[t.label] || LABELS.Management;
    return '<article class="bd-card' + (t.st === 'done' ? ' done' : '') + '" draggable="true" tabindex="0" role="button" aria-label="Open ' + t.key + ': ' + esc(t.title) + '" data-id="' + t.id + '" style="animation-delay:' + Math.min(i, 8) * 40 + 'ms">' +
      '<div class="bd-labels"><span class="bd-lab" style="background:' + lab[0] + ';color:' + lab[1] + '">' + esc(t.label) + '</span>' + (t.blocked && t.st !== 'done' ? '<span class="bd-lab bd-blocked">Blocked</span>' : '') + '<span class="bd-due' + dueCls(t) + '" title="Due date">' + ic(I.cal, 12) + dfmt(t.due) + '</span></div>' +
      '<div class="t">' + esc(t.title) + '</div>' + sub +
      '<div class="bd-meta"><span class="key">' + ic(I.task, 14) + t.key + '</span>' + priIcon(t.pri) + '<span class="sp"></span>' +
      '<span class="it" title="Comments">' + ic(I.msg, 13) + (t.cm + t.comments.length) + '</span>' + (t.files ? '<span class="it" title="Attachments">' + ic(I.clip, 13) + t.files + '</span>' : '') + ava(t.who) + '</div></article>';
  }
  function composer(c) {
    return '<form class="bd-comp" data-comp="' + c + '"><input aria-label="Task title" name="title" placeholder="What needs to be done?" autocomplete="off" required>' +
      '<div class="row"><select aria-label="Assignee" name="who">' + Object.keys(P).map(function (k) { return '<option value="' + k + '"' + (k === me ? ' selected' : '') + '>' + P[k][0] + '</option>'; }).join('') + '</select>' +
      '<select aria-label="Priority" name="pri"><option>Highest</option><option>High</option><option selected>Medium</option><option>Low</option></select></div>' +
      '<div class="act"><button type="button" class="bd-btn" data-cancel>Cancel</button><button type="submit" class="bd-btn pri">Add task</button></div></form>';
  }
  function column(c) {
    var all = tasks.filter(function (t) { return t.st === c[0]; }), list = all.filter(visible), body = '';
    if (S.group === 'none') body = list.map(card).join('');
    else {
      var keyOf = S.group === 'who' ? function (t) { return t.who; } : function (t) { return t.pri; };
      var keys = S.group === 'who' ? Object.keys(P) : ['Highest', 'High', 'Medium', 'Low'];
      keys.forEach(function (k) { var g = list.filter(function (t) { return keyOf(t) === k; }); if (!g.length) return;
        body += '<div class="bd-grp">' + (S.group === 'who' ? ava(k) + P[k][0] : priIcon(k) + k) + ' · ' + g.length + '</div>' + g.map(card).join(''); });
    }
    if (!list.length) body = '<div class="bd-empty">' + (all.length ? 'No tasks match the filters' : 'Drop tasks here') + '</div>';
    var wip = c[3] ? '<span class="bd-wip' + (all.length > c[3] ? '" style="color:#AE2E24;font-weight:600' : '') + '" title="Work in progress limit">' + all.length + ' / ' + c[3] + '</span>' : '';
    return '<section class="bd-col" data-col="' + c[0] + '" aria-label="' + c[1] + '" style="--c:' + c[2] + '"><div class="bd-ch"><h2>' + c[1] + '</h2><span class="bd-n">' + list.length + '</span>' + wip + '<span class="sp"></span>' +
      '<button class="bd-ic" data-addcol="' + c[0] + '" aria-label="Create task in ' + c[1] + '">' + ic(I.plus) + '</button><button class="bd-ic" aria-label="Column options" data-soon="Column options">' + ic(I.dots) + '</button></div>' +
      '<div class="bd-body" data-body="' + c[0] + '">' + body + '</div>' +
      (S.comp === c[0] ? composer(c[0]) : '<button class="bd-add" data-addcol="' + c[0] + '">' + ic(I.plus) + 'Create task</button>') + '</section>';
  }
  function top() {
    var n = tasks.length, d = tasks.filter(function (t) { return t.st === 'done'; }).length, r = tasks.filter(function (t) { return t.st === 'review'; }).length, p = tasks.filter(function (t) { return t.st === 'prog'; }).length;
    var over = tasks.filter(function (t) { return t.st !== 'done' && t.due < TODAY; }).length;
    var filtered = S.q || S.who || S.mine || S.pri || S.label;
    return '<div class="bd-top"><div class="bd-sprint"><b>Sprint 7</b><span>24 Nov – 8 Dec · 4 days left</span></div>' +
      '<div class="bd-prog"><span class="bd-bar" role="img" aria-label="' + d + ' done, ' + r + ' in review, ' + p + ' in progress, of ' + n + ' tasks"><i class="d" style="width:' + d / n * 100 + '%"></i><i class="r" style="width:' + r / n * 100 + '%"></i><i class="p" style="width:' + p / n * 100 + '%"></i></span><small>' + d + ' of ' + n + ' done</small></div>' +
      (over ? '<span class="bd-overdue">' + ic(I.flag, 13) + over + ' overdue</span>' : '') + '<button class="bd-btn pri" data-new>' + ic(I.plus) + '<span>Create task</span></button></div>' +
      '<div class="bd-tools" role="toolbar" aria-label="Board filters"><label class="bd-search">' + ic(I.search) + '<input aria-label="Search board" placeholder="Search board" value="' + esc(S.q) + '" data-q></label>' +
      '<span class="bd-people" role="group" aria-label="Filter by person">' + ['SK', 'BH', 'UT', 'ZA', 'HJ'].map(function (k) { return '<button class="bd-av' + (S.who === k ? ' on' : '') + '" data-who="' + k + '" style="background:' + P[k][1] + '" aria-pressed="' + (S.who === k) + '" title="' + P[k][0] + '">' + k + '</button>'; }).join('') + '</span>' +
      '<button class="bd-btn' + (S.mine ? ' on' : '') + '" data-mine aria-pressed="' + S.mine + '">Only my tasks</button>' +
      '<select class="bd-sel" aria-label="Priority" data-pri><option value="">All priorities</option>' + Object.keys(PRI).map(function (k) { return '<option' + (S.pri === k ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select>' +
      '<select class="bd-sel" aria-label="Label" data-label><option value="">All labels</option>' + Object.keys(LABELS).map(function (k) { return '<option' + (S.label === k ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select>' +
      '<select class="bd-sel" aria-label="Group by" data-group>' + [['none', 'Group: None'], ['who', 'Group: Assignee'], ['pri', 'Group: Priority']].map(function (g) { return '<option value="' + g[0] + '"' + (S.group === g[0] ? ' selected' : '') + '>' + g[1] + '</option>'; }).join('') + '</select>' +
      (filtered ? '<button class="bd-clear" data-clear>Clear filters</button>' : '') + '</div>';
  }
  var keepFocus = null;
  function render() {
    var ae = document.activeElement, was = ae && ae.matches && ae.matches('[data-q]'), pos = was ? ae.selectionStart : 0;
    var sc = root.querySelector('.bd-cols'), left = sc ? sc.scrollLeft : 0;
    root.innerHTML = top() + '<div class="bd-cols">' + COLS.map(column).join('') + '</div>';
    root.querySelector('.bd-cols').scrollLeft = left;
    if (was) { var q = root.querySelector('[data-q]'); q.focus(); q.setSelectionRange(pos, pos); }
    if (S.comp) { var i = root.querySelector('.bd-comp input'); if (i && keepFocus !== 'no') i.focus(); }
  }

  /* ---- events on the board ---- */
  root.addEventListener('input', function (e) { if (e.target.matches('[data-q]')) { S.q = e.target.value; render(); } });
  root.addEventListener('change', function (e) {
    var t = e.target; if (t.matches('[data-pri]')) S.pri = t.value; else if (t.matches('[data-label]')) S.label = t.value; else if (t.matches('[data-group]')) S.group = t.value; else return; render();
  });
  root.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-who]'))) { S.who = S.who === b.dataset.who ? '' : b.dataset.who; return render(); }
    if (t.closest('[data-mine]')) { S.mine = !S.mine; return render(); }
    if (t.closest('[data-clear]')) { S.q = S.who = S.pri = S.label = ''; S.mine = false; return render(); }
    if (t.closest('[data-new]')) { S.comp = 'todo'; render(); var cp = root.querySelector('.bd-comp'); if (cp) cp.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return; }
    if ((b = t.closest('[data-addcol]'))) { S.comp = b.dataset.addcol; return render(); }
    if (t.closest('[data-cancel]')) { S.comp = ''; return render(); }
    if ((b = t.closest('[data-soon]')) && window.crackSoon) return window.crackSoon(b.dataset.soon);
    if ((b = t.closest('.bd-card'))) openPanel(+b.dataset.id);
  });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && S.comp) { S.comp = ''; render(); }
    var c = e.target.closest && e.target.closest('.bd-card'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPanel(+c.dataset.id); }
  });
  root.addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, col = f.dataset.comp, title = f.elements.title.value.trim(); if (!title) { f.elements.title.focus(); return; }
    var d = new Date(2026, 11, 4 + 7), iso = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    var t = T('RBR-' + (next++), title, col, 'Structural', f.elements.pri.value, f.elements.who.value, iso, 0, 0, [], ''); t.id = tasks.length + 1; tasks.push(t);
    render(); toast(t.key + ' created in ' + COLS.filter(function (c) { return c[0] === col; })[0][1]);
  });

  /* ---- drag & drop ---- */
  var dragId = 0, marker = document.createElement('div'); marker.className = 'bd-drop';
  root.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('.bd-card'); if (!c) return; dragId = +c.dataset.id; c.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(dragId)); });
  root.addEventListener('dragend', function () { dragId = 0; marker.remove(); [].forEach.call(root.querySelectorAll('.drag,.over'), function (n) { n.classList.remove('drag', 'over'); }); });
  function after(body, y) { var cs = [].slice.call(body.querySelectorAll('.bd-card:not(.drag)')); for (var i = 0; i < cs.length; i++) { var r = cs[i].getBoundingClientRect(); if (y < r.top + r.height / 2) return cs[i]; } return null; }
  root.addEventListener('dragover', function (e) {
    var col = e.target.closest && e.target.closest('.bd-col'); if (!col || !dragId) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move';
    [].forEach.call(root.querySelectorAll('.over'), function (n) { if (n !== col) n.classList.remove('over'); }); col.classList.add('over');
    var body = col.querySelector('.bd-body'), a = after(body, e.clientY); if (a) body.insertBefore(marker, a); else body.appendChild(marker);
  });
  root.addEventListener('drop', function (e) {
    var col = e.target.closest && e.target.closest('.bd-col'); if (!col || !dragId) return; e.preventDefault();
    var a = after(col.querySelector('.bd-body'), e.clientY), t = tasks.filter(function (x) { return x.id === dragId; })[0], to = col.dataset.col, was = t.st;
    tasks.splice(tasks.indexOf(t), 1); t.st = to;
    if (a) tasks.splice(tasks.indexOf(tasks.filter(function (x) { return x.id === +a.dataset.id; })[0]), 0, t);
    else { var last = tasks.filter(function (x) { return x.st === to; }).pop(); tasks.splice(last ? tasks.indexOf(last) + 1 : tasks.length, 0, t); }
    dragId = 0; render(); if (was !== to) toast(t.key + ' moved to ' + COLS.filter(function (c) { return c[0] === to; })[0][1]);
  });

  /* ---- task details panel ---- */
  var dlg = document.createElement('dialog'); dlg.className = 'bd-panel'; dlg.setAttribute('aria-label', 'Task details'); document.body.appendChild(dlg);
  function tsk() { return tasks.filter(function (t) { return t.id === S.open; })[0]; }
  function opt(list, cur) { return list.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === cur ? ' selected' : '') + '>' + o[1] + '</option>'; }).join(''); }
  function panel() {
    var t = tsk(), lab = LABELS[t.label] || LABELS.Management, done = t.subs.filter(function (s) { return s[1]; }).length;
    dlg.innerHTML = '<div class="bd-ph"><span class="bd-lab" style="background:' + lab[0] + ';color:' + lab[1] + '">' + esc(t.label) + '</span><span class="key">' + t.key + '</span>' + (t.blocked ? '<span class="bd-lab bd-blocked">Blocked</span>' : '') + '<button class="bd-ic" data-x aria-label="Close task">' + ic(I.x) + '</button></div>' +
      '<div class="bd-pb"><input class="bd-title" aria-label="Task title" value="' + esc(t.title) + '" data-f="title">' +
      '<div class="bd-fields"><label>Status<select data-f="st">' + opt(COLS.map(function (c) { return [c[0], c[1]]; }), t.st) + '</select></label>' +
      '<label>Assignee<select data-f="who">' + opt(Object.keys(P).map(function (k) { return [k, P[k][0]]; }), t.who) + '</select></label>' +
      '<label>Priority<select data-f="pri">' + opt(Object.keys(PRI).map(function (k) { return [k, k]; }), t.pri) + '</select></label>' +
      '<label>Due date<input type="date" data-f="due" value="' + t.due + '"></label>' +
      '<label>Label<select data-f="label">' + opt(Object.keys(LABELS).map(function (k) { return [k, k]; }), t.label) + '</select></label>' +
      '<label>Flag<select data-f="blocked">' + opt([['0', 'None'], ['1', 'Blocked']], t.blocked ? '1' : '0') + '</select></label></div>' +
      '<div><h3>Description</h3><textarea class="bd-desc" aria-label="Description" data-f="desc" placeholder="Add a description">' + esc(t.desc) + '</textarea></div>' +
      (t.subs.length ? '<div><h3>Subtasks · ' + done + ' of ' + t.subs.length + '</h3><ul class="bd-subs">' + t.subs.map(function (s, i) { return '<li><label><input type="checkbox" data-sub="' + i + '"' + (s[1] ? ' checked' : '') + '><span class="' + (s[1] ? 'x' : '') + '">' + esc(s[0]) + '</span></label></li>'; }).join('') + '</ul></div>' : '') +
      (t.files ? '<div><h3>Attachments · from Google Drive</h3><div class="bd-files">' + ['Pier-3_Rebar_Rev2.dwg|4.8 MB', 'Site_photos_Dec.zip|18 MB', 'Method_Statement.pdf|1.2 MB'].slice(0, Math.min(3, t.files)).map(function (f) { f = f.split('|'); return '<a class="bd-file" href="#" data-soon="Drive file"><i>' + f[0].split('.').pop().toUpperCase() + '</i>' + f[0] + '<small>' + f[1] + '</small></a>'; }).join('') + '</div></div>' : '') +
      '<div><h3>Comments · ' + (t.cm + t.comments.length) + '</h3><div class="bd-cmlist">' + t.comments.map(function (c) { return '<div class="bd-cm">' + ava(c.w) + '<div><small><b>' + P[c.w][0] + '</b> · ' + c.a + '</small>' + esc(c.t) + '</div></div>'; }).join('') + '</div>' +
      '<form class="bd-cform" data-cform><input class="bd-cin" aria-label="Add a comment" placeholder="Add a comment" autocomplete="off"><button class="bd-btn pri" type="submit">Send</button></form></div></div>' +
      '<div class="bd-pf"><button class="bd-btn" data-x>Close</button><button class="bd-btn" data-del>Delete task</button></div>';
  }
  function openPanel(id) { S.open = id; panel(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.closest('[data-x]')) return dlg.close();
    if (e.target.closest('[data-del]')) { var t = tsk(); tasks.splice(tasks.indexOf(t), 1); dlg.close(); render(); toast(t.key + ' deleted'); return; }
    var s = e.target.closest('[data-soon]'); if (s && window.crackSoon) { e.preventDefault(); window.crackSoon(s.dataset.soon); }
  });
  dlg.addEventListener('change', function (e) {
    var t = tsk(), el = e.target, f = el.dataset.f;
    if (el.dataset.sub !== undefined) { t.subs[+el.dataset.sub][1] = el.checked ? 1 : 0; panel(); return render(); }
    if (!f) return; var v = el.value; if (f === 'blocked') t.blocked = v === '1'; else t[f] = v;
    if (f === 'st' || f === 'label') panel(); render();
  });
  dlg.addEventListener('input', function (e) { var f = e.target.dataset.f; if (f === 'title' || f === 'desc') { tsk()[f] = e.target.value; } });
  dlg.addEventListener('close', render);
  dlg.addEventListener('submit', function (e) {
    e.preventDefault(); var inp = e.target.querySelector('input'), v = inp.value.trim(); if (!v) return;
    tsk().comments.push({ w: me, t: v, a: 'Just now' }); panel(); dlg.querySelector('.bd-cin').focus(); dlg.querySelector('.bd-pb').scrollTop = 1e5;
  });

  render();
})();
