// tiny mustache-like engine: {{x}} {{#if x}}..{{/if}} {{#each l as v}}..{{/each}}
(function (root) {
  var TOK = /\{\{#each ([\w.]+) as (\w+)\}\}|\{\{#if (!?[\w.]+)\}\}|\{\{\/each\}\}|\{\{\/if\}\}|\{\{([\w.]+)\}\}/g;
  function parse(s) {
    var root = { k: 'root', c: [] }, stack = [root], last = 0, m;
    TOK.lastIndex = 0;
    while ((m = TOK.exec(s))) {
      var top = stack[stack.length - 1];
      if (m.index > last) top.c.push({ k: 't', v: s.slice(last, m.index) });
      last = TOK.lastIndex;
      if (m[1]) { var n = { k: 'each', l: m[1], a: m[2], c: [] }; top.c.push(n); stack.push(n); }
      else if (m[3]) { var n2 = { k: 'if', e: m[3], c: [] }; top.c.push(n2); stack.push(n2); }
      else if (m[0] === '{{/each}}' || m[0] === '{{/if}}') stack.pop();
      else top.c.push({ k: 'v', p: m[4] });
    }
    if (last < s.length) stack[0].c.push({ k: 't', v: s.slice(last) });
    return root;
  }
  function get(scope, p) { var parts = p.split('.'), v = scope[parts[0]]; for (var i = 1; i < parts.length && v != null; i++) v = v[parts[i]]; return v; }
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function run(n, scope, hs) {
    if (n.k === 't') return n.v;
    if (n.k === 'v') { var v = get(scope, n.p); if (typeof v === 'function') { hs.push(v); return hs.length - 1; } return esc(v); }
    var out = '', i;
    if (n.k === 'if') { var neg = n.e[0] === '!', val = get(scope, neg ? n.e.slice(1) : n.e); if (neg ? !val : val) for (i = 0; i < n.c.length; i++) out += run(n.c[i], scope, hs); return out; }
    if (n.k === 'each') { var list = get(scope, n.l) || []; list.forEach(function (it) { var sc = Object.create(scope); sc[n.a] = it; for (var j = 0; j < n.c.length; j++) out += run(n.c[j], sc, hs); }); return out; }
    for (i = 0; i < n.c.length; i++) out += run(n.c[i], scope, hs);
    return out;
  }
  root.Tpl = { compile: parse, render: function (ast, ctx, hs) { return run(typeof ast === 'string' ? parse(ast) : ast, ctx, hs || []); } };
  if (typeof module !== 'undefined') module.exports = root.Tpl;
})(typeof window !== 'undefined' ? window : globalThis);
/* Messages: WhatsApp-style chat. Tabs, open a chat, send a message, mobile back button. */
(function () {
  var app = document.querySelector('.app'), host = document.querySelector('main'), ast = Tpl.compile(document.getElementById('tpl-main').innerHTML);
  var C = { AR: '#172B4D', AM: '#943D73', SK: '#A84A05', UT: '#1F6A5E', BH: '#5E4DB2', ZA: '#0055CC', OF: '#7F5F01', HJ: '#A54800', FI: '#44546F' };
  var N = { AM: 'Ayesha Malik', ZA: 'Zainab Ali', FI: 'Faisal Iqbal', SK: 'Sara Khan', BH: 'Bilal Hussain', UT: 'Usman Tariq', OF: 'Omar Farooq', HJ: 'Hina Javed', AR: 'Ahmed Raza' };
  function msg(who, text, time, file) { return { from: N[who], ini: who, color: C[who], text: text, time: time, me: who === 'AR', file: file }; }
  function person(who, role) { return { ini: who, name: N[who], bg: C[who], role: role }; }
  var chats = [
    { id: 'ravi', name: 'Ravi Bridge Retrofit', ini: 'RB', bg: '#A84A05', group: true, kind: 'Project', members: '14', unread: 0,
      sub: 'Usman, Sara, Bilal, you and 10 others', about: 'Project chat · members come from the project',
      people: [person('UT', 'Project manager'), person('SK', 'Lead engineer'), person('BH', 'Site engineer'), person('AR', 'Project manager (you)')],
      files: ['Pier3_site_photos.zip', 'Bearing_Pad_Spec.pdf'],
      msgs: [msg('BH', 'Reached site. Scaffolding on Pier 3 is complete.', '09:40'), msg('SK', 'Please check the bearing pads before the pour.', '09:44'),
        msg('AR', 'Bilal, share photos once the inspection is done.', '09:50'), msg('BH', '', '09:58', { name: 'Pier3_site_photos.zip', meta: '18 MB · Google Drive' })] },
    { id: 'fin', name: 'Finance team', ini: 'FT', bg: '#A84A05', group: true, kind: 'Group', members: '8', unread: 3,
      sub: 'Ayesha, Zainab, Faisal, you and 4 others', about: 'Group created by Ayesha Malik',
      people: [person('AM', 'Group admin'), person('ZA', 'Member'), person('FI', 'Member'), person('AR', 'Member (you)')],
      files: ['PO-1042_Northline_Steel.pdf', 'March_Expense_Summary.xlsx', 'Vendor_Rates_2026.pdf'],
      msgs: [msg('AM', 'Morning team. March procurement for DHA Tower B is ready for review.', '09:12'),
        msg('ZA', 'I have added the Northline Steel invoices to the project finance sheet.', '09:20'),
        msg('AR', 'Thanks. Is PO-1042 within the approved budget?', '09:31'),
        msg('AM', 'Yes, $48.2k against $52k allocated. Approving now.', '09:35'),
        msg('AM', '', '09:36', { name: 'PO-1042_Northline_Steel.pdf', meta: '312 KB · Google Drive' }),
        msg('AM', 'PO-1042 approved and sent to the vendor.', '10:42')] },
    { id: 'sara', name: 'Sara Khan', ini: 'SK', bg: C.SK, group: false, online: true, unread: 1, sub: 'Online',
      about: 'Structural engineer', dept: 'Engineer', email: 'sara@prosolutors.com', project: 'Ravi Bridge Retrofit', files: ['Pier-3_Rebar_Rev2.dwg', 'Pier-3_Rebar_Rev1.dwg'],
      msgs: [msg('SK', 'Hi Ahmed, the Pier 3 rebar drawings are revised.', '10:02'), msg('AR', 'Great. Did you close the lap length comments?', '10:05'),
        msg('SK', 'Yes, all 6 comments are closed. Rev 2 is on Drive.', '10:14'), msg('SK', '', '10:15', { name: 'Pier-3_Rebar_Rev2.dwg', meta: '4.8 MB · Google Drive' })] },
    { id: 'dha', name: 'DHA Tower B Structure', ini: 'DT', bg: '#01245A', group: true, kind: 'Project', members: '18', unread: 5,
      sub: 'Usman, Ayesha, you and 15 others', about: 'Project chat · members come from the project',
      people: [person('UT', 'Project manager'), person('AM', 'Approver'), person('AR', 'Project manager (you)')], files: ['Level9_Pour_Plan.pdf'],
      msgs: [msg('UT', 'Level 9 pour moved to Saturday 7am.', '08:30')] },
    { id: 'omar', name: 'Omar Farooq', ini: 'OF', bg: C.OF, group: false, online: false, unread: 0, sub: 'Last seen yesterday',
      about: 'Design engineer', dept: 'Engineer', email: 'omar@prosolutors.com', project: 'Gulberg Office Fit-out', files: ['MEP_Layout_v4.pdf'],
      msgs: [msg('AR', 'Review of the MEP layout at 1pm tomorrow?', 'Yesterday'), msg('OF', 'Can we move the review to 3pm?', 'Yesterday')] },
    { id: 'site', name: 'Site coordination', ini: 'SC', bg: '#1F6A5E', group: true, kind: 'Group', members: '11', unread: 0,
      sub: 'Bilal, Usman, you and 8 others', about: 'Group created by Usman Tariq', people: [person('UT', 'Group admin'), person('BH', 'Member')], files: ['Safety_Checklist.pdf'],
      msgs: [msg('UT', 'Weekly safety audit is on Thursday.', 'Mon')] },
    { id: 'ayesha', name: 'Ayesha Malik', ini: 'AM', bg: C.AM, group: false, online: true, unread: 0, sub: 'Online',
      about: 'Finance manager', dept: 'Finance manager', email: 'ayesha@prosolutors.com', project: 'DHA Tower B Structure', files: [],
      msgs: [msg('AR', 'Please share the monthly finance summary.', 'Mon'), msg('AM', 'Sure, by Friday.', 'Mon')] }
  ];
  var S = { tab: 'all', active: 'ravi', extra: {}, mList: false, read: {}, draft: '' };
  function all(c) { return c.msgs.concat(S.extra[c.id] || []); }
  function preview(c) { var l = all(c).slice(-1)[0]; var who = l.me ? 'You: ' : (c.group ? l.from.split(' ')[0] + ': ' : '');
    return { text: who + (l.file && !l.text ? 'File · ' + l.file.name : l.text), time: l.time }; }
  var FILTERS = [['all', 'All', function () { return true; }], ['projects', 'Projects', function (c) { return c.kind === 'Project'; }],
    ['groups', 'Groups', function (c) { return c.kind === 'Group'; }], ['private', 'Private', function (c) { return !c.group; }]];
  var scroll = true;
  function render() {
    var hs = [];
    var tabs = FILTERS.map(function (f) { return { label: f[1], count: chats.filter(f[2]).length, pick: function () { S.tab = f[0]; render(); },
      style: f[0] === S.tab ? 'background:#FFFFFF;color:#A84A05;box-shadow:0 1px 2px rgba(9,30,66,0.2)' : 'background:transparent;color:#44546F' }; });
    var filt = FILTERS.filter(function (f) { return f[0] === S.tab; })[0][2];
    var list = chats.filter(filt).map(function (c) { var p = preview(c); var unread = c.id !== S.active && c.unread > 0 && !S.read[c.id];
      return Object.assign({}, c, { online: !!c.online, kind: c.kind === 'Project' ? 'Project chat' : 'Group', kindColor: c.kind === 'Project' ? '#0055CC' : '#5E4DB2',
        radius: c.group ? '8px' : '50%', last: p.text, lastTime: p.time, hasUnread: unread, timeColor: unread ? '#A84A05' : '#626F86',
        rowStyle: c.id === S.active ? 'background:#FFF1E6' : 'background:transparent', pick: function () { S.active = c.id; S.read[c.id] = true; S.mList = false; scroll = true; render(); } }); });
    var c0 = chats.filter(function (c) { return c.id === S.active; })[0];
    var cur = Object.assign({}, c0, { private: !c0.group, radius: c0.group ? '8px' : '50%', people: c0.people || [], files: c0.files || [], members: c0.members || '', leaveLabel: c0.group ? 'Leave group' : 'Block user' });
    var messages = all(c0).map(function (m) { return Object.assign({}, m, { mine: m.me, showName: c0.group && !m.me, showAvatar: c0.group && !m.me,
      isFile: !!m.file, hasText: !!m.text, fileName: m.file ? m.file.name : '', fileMeta: m.file ? m.file.meta : '',
      rowStyle: m.me ? 'justify-content:flex-end' : 'justify-content:flex-start',
      bubble: m.me ? 'background:#FFF1E6;border-bottom-right-radius:2px' : 'background:#FFFFFF;border:1px solid #DCDFE4;border-bottom-left-radius:2px' }); });
    var ctx = { tabs: tabs, list: list, cur: cur, messages: messages, draft: '', send: send, showList: function () { S.mList = true; render(); },
      onKey: function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } } };
    var q = host.querySelector('input[aria-label="Search chats"]'), qv = q ? q.value : '';
    host.innerHTML = Tpl.render(ast, ctx, hs); host._hs = hs;
    app.classList.toggle('ml', S.mList);
    markInfo();
    var qn = host.querySelector('input[aria-label="Search chats"]'); if (qn && qv) qn.value = qv;
    var box = host.querySelector('.msgs') || findScroller(); if (box && scroll) box.scrollTop = box.scrollHeight; scroll = false;
  }
  // chat header: the user's icon, name and the details button open / close the right info panel
  function setInfo(on) { app.classList.toggle('info-open', on); host.querySelectorAll('[data-info]').forEach(function (n) { n.setAttribute('aria-expanded', on ? 'true' : 'false'); }); }
  function markInfo() {
    var head = host.querySelector('section.chatpane > div'); if (!head) return;
    var avatar = head.querySelector('span'), name = head.querySelector('div'), details = head.querySelector('button[aria-label="Chat details"]');
    [avatar, name, details].forEach(function (n) { if (!n) return; n.setAttribute('data-info', ''); if (n.tagName !== 'BUTTON') { n.setAttribute('role', 'button'); n.setAttribute('tabindex', '0'); n.setAttribute('aria-label', 'Show chat details'); } });
    setInfo(app.classList.contains('info-open'));
  }
  document.addEventListener('click', function (e) {
    var on = app.classList.contains('info-open'), t = e.target.closest('[data-info]');
    if (t && host.contains(t)) { setInfo(!on); return; }
    if (on && !e.target.closest('main aside')) setInfo(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setInfo(false);
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-info][role="button"]')) { e.preventDefault(); setInfo(!app.classList.contains('info-open')); }
  });
  function findScroller() { var el = host.querySelector('input[aria-label="Type a message"]'); var pane = el && el.closest('section'); if (!pane) return null;
    var kids = pane.children; for (var i = 0; i < kids.length; i++) if (getComputedStyle(kids[i]).overflowY === 'auto') return kids[i]; return null; }
  function send() {
    var inp = host.querySelector('input[aria-label="Type a message"]'); var d = inp.value.trim(); if (!d) return;
    var t = new Date(), time = ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2);
    (S.extra[S.active] = S.extra[S.active] || []).push(msg('AR', d, time)); scroll = true; render();
    var n = host.querySelector('input[aria-label="Type a message"]'); if (n && matchMedia('(min-width:761px)').matches) n.focus();
  }
  host.addEventListener('click', function (e) { var t = e.target.closest('[data-click]'); if (t) host._hs[+t.getAttribute('data-click')](e); });
  host.addEventListener('keydown', function (e) { var t = e.target.closest('[data-keydown]'); if (t) host._hs[+t.getAttribute('data-keydown')](e); });
  render();
})();
