/* CRACK prototype: shared behaviour (sidebar, drawer, "Coming soon", password toggle) */
(function () {
  var app = document.querySelector('.app');
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-toggle-sidebar],[data-open-drawer],[data-close-drawer],[data-soon],[data-toggle-pw]');
    if (!t) return;
    var drawer = document.querySelector('[data-drawer]');
    if (t.hasAttribute('data-toggle-sidebar') && app) {
      var c = app.classList.toggle('sc');
      t.setAttribute('aria-label', c ? 'Expand sidebar' : 'Collapse sidebar');
      var l = t.querySelector('.lbl'); if (l) l.textContent = c ? 'Expand sidebar' : 'Collapse sidebar';
    } else if (t.hasAttribute('data-open-drawer') && drawer) {
      drawer.hidden = false; document.body.style.overflow = 'hidden';
    } else if (t.hasAttribute('data-close-drawer') && drawer) {
      drawer.hidden = true; document.body.style.overflow = '';
    } else if (t.hasAttribute('data-soon')) {
      e.preventDefault(); soon(t.getAttribute('data-soon'));
    } else if (t.hasAttribute('data-toggle-pw')) {
      var inp = document.querySelector('[data-pw]'); var show = inp.type === 'password';
      inp.type = show ? 'text' : 'password'; t.textContent = show ? 'Hide' : 'Show';
      t.setAttribute('aria-pressed', show ? 'true' : 'false');
    }
  });
  var timer;
  function soon(name) {
    var n = document.querySelector('.soon-toast');
    if (!n) { n = document.createElement('div'); n.className = 'soon-toast'; n.setAttribute('role', 'status'); document.body.appendChild(n); }
    n.textContent = (name ? name + ': ' : '') + 'Coming soon'; n.hidden = false;
    clearTimeout(timer); timer = setTimeout(function () { n.hidden = true; }, 2200);
  }
  window.crackSoon = soon;
  // every placeholder link (href="#") and unbuilt button area says "Coming soon"
  document.querySelectorAll('a[href="#"]:not([data-soon])').forEach(function (a) {
    if (!a.closest('main')) return;
    a.setAttribute('data-soon', (a.textContent || '').trim().slice(0, 24));
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { var d = document.querySelector('[data-drawer]'); if (d && !d.hidden) { d.hidden = true; document.body.style.overflow = ''; } }
  });
  // leaving the mobile width closes the drawer
  window.addEventListener('resize', function () { var d = document.querySelector('[data-drawer]'); if (d && !d.hidden && window.innerWidth > 760) { d.hidden = true; document.body.style.overflow = ''; } });
})();

/* chart / bar animations start when their card scrolls into view */
(function () {
  var cards = document.querySelectorAll('main section');
  if (!cards.length) return;
  if (!('IntersectionObserver' in window)) { cards.forEach(function (c) { c.classList.add('inview'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('inview'); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  cards.forEach(function (c) { io.observe(c); });
})();

/* header "Create": opens the Create project dialog (Projects page) or goes there */
document.addEventListener('click', function (e) {
  var b = e.target.closest('header button[aria-label="Create"]'); if (!b) return;
  if (document.getElementById('dlg-project')) document.dispatchEvent(new Event('crack:new-project'));
  else location.href = '../projects/index.html?new=1';
});

/* page scroll: top progress line + scrollbars light up while scrolling */
(function () {
  var bar = document.createElement('div'); bar.className = 'scroll-prog'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  var t, ticking = false, root = document.documentElement;
  function update() {
    var max = root.scrollHeight - root.clientHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, root.scrollTop / max) : 0) + ')'; ticking = false;
  }
  window.addEventListener('scroll', function () {
    root.classList.add('scrolling'); clearTimeout(t); t = setTimeout(function () { root.classList.remove('scrolling'); }, 700);
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update); update();
})();
