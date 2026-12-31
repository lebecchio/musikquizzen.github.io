/* Swipeable category carousel: touch swipe (native scroll-snap), mouse drag, arrows, keyboard, live centre-focus effect. */
(function () {
  var wired = new WeakSet(), ui = null;
  function items(m) { return Array.prototype.slice.call(m.querySelectorAll('.carousel-item')); }
  function centreIndex(m) {
    var c = m.scrollLeft + m.clientWidth / 2, best = 0, bd = 1e9;
    items(m).forEach(function (it, i) { var d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - c); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  function paint(m) {
    var c = m.scrollLeft + m.clientWidth / 2, list = items(m);
    list.forEach(function (it) {
      var a = it.firstElementChild; if (!a) return;
      var d = (it.offsetLeft + it.offsetWidth / 2 - c) / (it.offsetWidth + 24); // -1..1 per card
      var k = Math.min(Math.abs(d), 1.6);
      a.style.setProperty('--s', (1 - 0.16 * Math.min(k, 1)).toFixed(3));
      a.style.setProperty('--o', (1 - 0.5 * Math.min(k, 1)).toFixed(3));
      a.style.setProperty('--r', (-Math.max(-1, Math.min(1, d)) * 16).toFixed(1) + 'deg');
    });
    if (ui) {
      var i = centreIndex(m);
      ui.count.innerHTML = '<b>' + (i + 1) + '</b> / ' + list.length;
      Array.prototype.forEach.call(ui.dots.children, function (dot, j) { dot.className = j === i ? 'on' : ''; });
    }
  }
  function go(m, i) {
    var list = items(m); i = Math.max(0, Math.min(list.length - 1, i)); var it = list[i]; if (!it) return;
    m.scrollTo({ left: it.offsetLeft + it.offsetWidth / 2 - m.clientWidth / 2, behavior: 'smooth' });
  }
  function buildUI(m) {
    if (ui && ui.root.isConnected) { ui.root.remove(); ui.dotsWrap.remove(); }
    var root = document.createElement('div'); root.className = 'carousel-ui';
    var prev = document.createElement('button'); prev.type = 'button'; prev.setAttribute('aria-label', 'Previous'); prev.textContent = '\u2190';
    var next = document.createElement('button'); next.type = 'button'; next.setAttribute('aria-label', 'Next'); next.textContent = '\u2192';
    var count = document.createElement('div'); count.className = 'count';
    root.appendChild(prev); root.appendChild(count); root.appendChild(next);
    var dotsWrap = document.createElement('div'); dotsWrap.className = 'carousel-dots';
    items(m).forEach(function (_, i) { var d = document.createElement('i'); d.onclick = function () { go(m, i); }; dotsWrap.appendChild(d); });
    m.after(root); root.after(dotsWrap);
    prev.onclick = function () { go(m, centreIndex(m) - 1); }; next.onclick = function () { go(m, centreIndex(m) + 1); };
    ui = { root: root, dotsWrap: dotsWrap, dots: dotsWrap, count: count };
  }
  function wire(m) {
    if (wired.has(m)) return; wired.add(m);
    var raf = 0; m.addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { paint(m); }); }, { passive: true });
    // mouse drag (touch uses native swipe)
    var down = false, sx = 0, sl = 0, moved = 0;
    m.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; moved = 0; sx = e.clientX; sl = m.scrollLeft; m.classList.add('dragging'); });
    window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); m.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', function () { if (!down) return; down = false; m.classList.remove('dragging'); go(m, centreIndex(m)); });
    m.addEventListener('click', function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
    // wheel: vertical wheel scrolls sideways
    m.addEventListener('wheel', function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); m.scrollBy({ left: e.deltaY, behavior: 'auto' }); } }, { passive: false });
    buildUI(m); paint(m); window.addEventListener('resize', function () { paint(m); });
  }
  document.addEventListener('keydown', function (e) {
    var m = document.querySelector('main.carousel'); if (!m || /input|textarea/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') go(m, centreIndex(m) + 1); else if (e.key === 'ArrowLeft') go(m, centreIndex(m) - 1);
  });
  function scan() {
    var m = document.querySelector('main.carousel');
    if (m && items(m).length && !wired.has(m)) wire(m);
    if (!m && ui) { ui.root.remove(); ui.dotsWrap.remove(); ui = null; }
  }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();

/* "Quiz master" button on the home screen -> answer sheet (behind a spoiler warning). Separate from React's tree. */
(function () {
  var a = document.createElement('a');
  a.href = '/answers.html'; a.className = 'host-link'; a.textContent = 'Quiz master';
  a.setAttribute('aria-label', 'Quiz master answer sheet (spoilers)');
  function sync() { var h = location.hash; a.style.display = (!h || h === '#' || h === '#/') ? '' : 'none'; }
  window.addEventListener('hashchange', sync); window.addEventListener('popstate', sync); setInterval(sync, 250); sync();
  (document.body ? Promise.resolve() : new Promise(function (r) { document.addEventListener('DOMContentLoaded', r); })).then(function () { document.body.appendChild(a); });
})();
