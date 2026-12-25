// The case page shell, shared by both styles: the document scrolls as
// a document, and every section names a scene for the background. This
// works out which scene is up and how far into it the reader is, runs the
// tabs, the screen viewer and the journey maps, and hands each frame to
// the renderer: Depth, or Matter when the sandbox asks for it (?v=matter).
(function () {
  var params = new URLSearchParams(location.search);
  var style = params.get('v') === 'matter' ? 'matter' : 'depth';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  root.classList.add('style-' + style);

  // ——— chrome ———
  // back to the home page the case was opened from
  var from = params.get('from');
  document.getElementById('home').href = from === 'matter' ? '../../lab/directions/matter.html' : from === 'depth' ? '../../lab/directions/depth.html' : '../../';
  // the style pill compares the sandbox's two looks; opened from Dive the case simply is what it is
  var pill = document.querySelector('.nav .style');
  if (pill && from !== 'matter' && from !== 'depth') pill.style.display = 'none';
  var sM = document.getElementById('sMatter'), sD = document.getElementById('sDepth');
  if (pill) (style === 'depth' ? sD : sM).setAttribute('aria-current', 'page');
  // switching style keeps your place: it lands on the same chapter
  if (pill) [sM, sD].forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var cur = sections[Math.min(sections.length - 1, Math.round(env.scene))];
      location.href = a.getAttribute('href') + (from ? '&from=' + from : '') + (cur && cur.id && cur.id !== 'top' ? '#' + cur.id : '');
    });
  });

  // a phone keeps its own scroll: iOS momentum is smoother than anything layered on top of it.
  // A wheel gets Lenis once it has loaded; until then (and if it never does) the page scrolls natively
  var touch = window.Perf && Perf.touch;
  var lenis = null;
  if (window.Perf) Perf.smooth({ lerp: 0.16 }, function (l) { lenis = l; if (window.__case) __case.lenis = l; });
  function scrollPos() { return lenis ? lenis.animatedScroll : scrollY; }
  function goTo(el) { if (lenis) lenis.scrollTo(el, { offset: -20, duration: reduce ? 0 : 1.4 }); else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }

  var sections = [].slice.call(document.querySelectorAll('[data-scene]'));
  var chapters = sections.filter(function (s) { return s.dataset.title; }).map(function (s) {
    return { id: s.id, n: s.querySelector('.num').textContent.slice(0, 2), t: s.dataset.title };
  });
  var rail = document.getElementById('rail');
  rail.innerHTML = chapters.map(function (c) { return '<a href="#' + c.id + '" data-id="' + c.id + '">' + c.n + ' <span>' + c.t + '</span></a>'; }).join('');
  rail.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    e.preventDefault(); goTo(document.getElementById(a.dataset.id));
  });

  // ——— contents: a pill at the bottom names the chapter in hand and opens on all of them, any one a tap away ———
  var toc = document.createElement('div');
  toc.className = 'toc';
  toc.innerHTML = '<nav class="toc-menu" id="tocMenu" aria-label="Contents">' +
    chapters.map(function (c) { return '<a href="#' + c.id + '" data-id="' + c.id + '"><i>' + c.n + '</i>' + c.t + '</a>'; }).join('') + '</nav>' +
    '<button class="toc-btn" type="button" aria-expanded="false" aria-controls="tocMenu"><span class="toc-n"></span><span class="toc-t">Contents</span>' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg></button>';
  document.body.appendChild(toc);
  var tocBtn = toc.querySelector('.toc-btn'), tocN = toc.querySelector('.toc-n'), tocT = toc.querySelector('.toc-t');
  var tocLinks = [].slice.call(toc.querySelectorAll('.toc-menu a'));
  function tocOpen(on) { toc.classList.toggle('open', on); tocBtn.setAttribute('aria-expanded', on ? 'true' : 'false'); }
  tocBtn.addEventListener('click', function () { tocOpen(!toc.classList.contains('open')); });
  toc.querySelector('.toc-menu').addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    e.preventDefault(); tocOpen(false); goTo(document.getElementById(a.dataset.id));
  });
  document.addEventListener('click', function (e) { if (!toc.contains(e.target)) tocOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && toc.classList.contains('open')) { tocOpen(false); tocBtn.focus(); } });
  // the chapter in hand (k counts the hero too: above the first chapter the pill just says Contents)
  function tocShow(k) {
    var c = chapters[k - 1];
    tocN.textContent = c ? c.n : ''; tocT.textContent = c ? c.t : 'Contents';
    for (var i = 0; i < tocLinks.length; i++) tocLinks[i].classList.toggle('on', i === k - 1);
  }

  // ——— reveal ———
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });

  // ——— tabs ———
  // only the chosen tab is in the Tab order; the arrow keys move between them (Home and End to the ends)
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = [].slice.call(list.querySelectorAll('[role="tab"]')), strip = list.parentNode.classList.contains('tb');
    // along the edge of a block the names stay on one line: where they do not fit, the chosen one is brought
    // to the middle and the edge that still hides some of them fades
    function fade() {
      var x = list.scrollLeft, m = list.scrollWidth - list.clientWidth;
      list.classList.toggle('more-l', x > 2); list.classList.toggle('more-r', x < m - 2);
    }
    if (strip) {
      list.addEventListener('scroll', fade, { passive: true }); addEventListener('resize', fade); fade();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fade);
    }
    function choose(b) {
      tabs.forEach(function (t) {
        var on = t === b;
        t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) { p.hidden = !on; if (on) p.querySelectorAll('.rv').forEach(function (r) { r.classList.add('in'); }); }
      });
      if (strip && list.scrollWidth > list.clientWidth) list.scrollTo({ left: b.offsetLeft - (list.clientWidth - b.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
      measure();
    }
    tabs.forEach(function (t) { t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1; });
    list.addEventListener('click', function (e) { var b = e.target.closest('[role="tab"]'); if (b) choose(b); });
    list.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(document.activeElement); if (i < 0) return;
      var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
      if (j === null) return;
      e.preventDefault(); j = (j + tabs.length) % tabs.length; tabs[j].focus(); choose(tabs[j]);
    });
  });

  // ——— journeys ———
  // A journey map is a table: stages across, lanes down. The emotion lane is one cell across every
  // stage, so its curve can run from stage to stage, a point under each one.
  var CASE = window.CASE || {};
  function esc(v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function cell(v) { return Array.isArray(v) ? '<ul>' + v.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : esc(v); }
  // emotion, 1 (worst) to 4 (best): its height in the lane, and its colour
  var LEVEL = { 1: [76, '#E5484D'], 2: [57, '#F2A07B'], 3: [36, '#C9CED8'], 4: [14, '#8FE3AE'] };
  function f2(v) { return v.toFixed(2); }
  // through every point, smoothly (Catmull-Rom as cubic Béziers), held inside the lane (0…h)
  function smooth(p, h) {
    var d = 'M' + f2(p[0][0]) + ' ' + f2(p[0][1]);
    for (var i = 0; i < p.length - 1; i++) {
      var a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      var c1y = Math.max(h * 0.04, Math.min(h * 0.96, b[1] + (c[1] - a[1]) / 6)), c2y = Math.max(h * 0.04, Math.min(h * 0.96, c[1] - (e[1] - b[1]) / 6));
      d += ' C' + f2(b[0] + (c[0] - a[0]) / 6) + ' ' + f2(c1y) + ' ' + f2(c[0] - (e[0] - b[0]) / 6) + ' ' + f2(c2y) + ' ' + f2(c[0]) + ' ' + f2(c[1]);
    }
    return d;
  }
  var jmEl = document.getElementById('journeys');
  if (jmEl && CASE.journeys) jmEl.innerHTML = CASE.journeys.map(function (g, gi) {
    var st = g[2], n = st.length, id = 'j' + (gi + 1);
    function row(cls, name, k) {
      return '<tr class="' + cls + '"><th scope="row" class="lane"><span>' + name + '</span></th>' +
        st.map(function (s, c) { return '<td data-c="' + c + '">' + cell(s[k]) + '</td>'; }).join('') + '</tr>';
    }
    // the curve is drawn in the lane's own pixels (jmLayout), so it never stretches and its colour runs true
    var plot = '<div class="jm-plot" data-lv="' + st.map(function (s) { return s[3]; }).join('') + '"><span class="jm-band"></span>' +
      '<svg aria-hidden="true"><defs><linearGradient id="jmg' + gi + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100">' +
      '<stop offset=".14" stop-color="#8FE3AE"/><stop offset=".4" stop-color="#E9ECF2"/><stop offset=".76" stop-color="#E5484D"/></linearGradient></defs>' +
      '<line stroke="rgba(233,236,242,.14)" stroke-dasharray="2 5"/>' +
      '<path fill="none" stroke="url(#jmg' + gi + ')" stroke-width="2" stroke-linecap="round"/></svg>' +
      st.map(function (s, c) {
        return '<span class="jm-pt" data-c="' + c + '" style="left:' + f2(c / n * 100) + '%;top:' + LEVEL[s[3]][0] + '%;--c:' + LEVEL[s[3]][1] + ';--d:' + (0.35 + c * 0.16).toFixed(2) + 's"><i></i><em>' + esc(s[4]) + '</em></span>';
      }).join('') + '</div>';
    return '<div class="jm-panel" role="tabpanel" id="' + id + '" aria-labelledby="t-' + id + '"' + (gi ? ' hidden' : '') + '>' +
      '<div class="jm-sheet" tabindex="0" role="group" data-hxs="thead th" aria-label="' + esc(g[0]) + ' journey map, ' + n + ' stages — scrollable">' +
      '<table class="jm" style="--n:' + n + '"><caption class="sr-only">' + esc(g[0]) + ' — current journey, ' + n + ' stages.</caption>' +
      '<colgroup><col class="lc"><col span="' + n + '"></colgroup>' +
      '<thead><tr><td class="lane"><span>Stage</span></td>' + st.map(function (s, c) { return '<th scope="col" data-c="' + c + '"><b>0' + (c + 1) + '</b>' + esc(s[0]) + '</th>'; }).join('') + '</tr></thead>' +
      '<tbody>' + row('act', 'Actions', 1) + row('think', 'Thinking', 2) +
      '<tr class="emo"><th scope="row" class="lane"><span>Emotion</span></th><td colspan="' + n + '">' + plot + '</td></tr>' +
      row('pain', 'Pain point', 5) + row('opp', 'Opportunity', 6) + '</tbody></table></div></div>';
  }).join('');
  function jmLayout() {
    [].forEach.call(document.querySelectorAll('.jm-plot'), function (plot) {
      var w = plot.offsetWidth, h = plot.offsetHeight;
      if (!w || plot._w === w && plot._h === h) return;
      plot._w = w; plot._h = h;
      var lv = plot.dataset.lv.split(''), n = lv.length;
      var pts = lv.map(function (l, c) { return [(c + 0.5) / n * w, LEVEL[l][0] / 100 * h]; });
      var svg = plot.querySelector('svg'), g = svg.querySelector('linearGradient'), mid = svg.querySelector('line');
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      g.setAttribute('y2', h);
      mid.setAttribute('x1', 0); mid.setAttribute('x2', w); mid.setAttribute('y1', h * 0.36); mid.setAttribute('y2', h * 0.36);
      svg.querySelector('path').setAttribute('d', smooth([[0, pts[0][1]]].concat(pts, [[w, pts[n - 1][1]]]), h));
    });
  }
  // one stage at a time is lit: under the pointer, or (on a phone) the one swiped into view
  var jmPanels = [].slice.call(document.querySelectorAll('.jm-panel'));
  jmPanels.forEach(function (panel) {
    var n = panel.querySelectorAll('thead th').length, cells = [].slice.call(panel.querySelectorAll('[data-c]'));
    var band = panel.querySelector('.jm-band'), plot = panel.querySelector('.jm-plot'), on = -1;
    panel.light = function (c) {
      if (c === on) return; on = c;
      cells.forEach(function (el) { el.classList.toggle('on', +el.dataset.c === c); });
      band.classList.toggle('on', c >= 0);
      if (c >= 0) band.style.left = (c / n * 100) + '%';
    };
    var sheet = panel.querySelector('.jm-sheet');
    sheet.addEventListener('pointerover', function (e) {
      if (e.pointerType !== 'mouse') return;
      var el = e.target.closest('[data-c]'); if (el) panel.light(+el.dataset.c);
    });
    plot.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = plot.getBoundingClientRect(); panel.light(Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.left) / r.width * n))));
    });
    sheet.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') panel.light(-1); });
  });
  // the curve draws itself the first time its map is seen (and again for each map a tab brings up)
  var drawIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('drawn'); drawIO.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -15% 0px' });
  jmPanels.forEach(function (p) { drawIO.observe(p.querySelector('.jm-plot').parentNode); });
  [].forEach.call(document.querySelectorAll('.cmp'), function (t) { drawIO.observe(t); });

  // ——— the screens: all of them on the page, any one full size ———
  // A gallery with a Light/Dark switch carries both looks of every screen (img.d, img.l); the
  // full-size view steps through the gallery it was opened from.
  var gals = [].slice.call(document.querySelectorAll('.gal'));
  var galTheme = 'dark', lbGal = null;
  function shotsOf(g) { return [].slice.call(g.querySelectorAll('.shot')); }
  function setPressed(group, t) { [].forEach.call(group.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', b.dataset.t === t); }); }
  function shotSrc(shot, t) { var im = shot.querySelector(t === 'light' ? 'img.l' : 'img.d') || shot.querySelector('img'); return im.getAttribute('src') || im.dataset.src; }
  // the second look of each screen (img.l) waits in data-src until someone reaches for the switch
  function loadLight(g) { [].forEach.call(g.querySelectorAll('img.l[data-src]'), function (im) { im.loading = 'eager'; im.src = im.dataset.src; im.removeAttribute('data-src'); }); }
  gals.forEach(function (g) {
    var theme = g.querySelector('.theme');
    if (theme) {
      theme.addEventListener('pointerenter', function () { loadLight(g); });
      theme.addEventListener('focusin', function () { loadLight(g); });
      theme.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        galTheme = b.dataset.t; g.classList.toggle('light', galTheme === 'light'); setPressed(this, galTheme);
        loadLight(g);
      });
    }
    g.addEventListener('click', function (e) { var b = e.target.closest('.shot-f'); if (b) openShot(g, +b.dataset.i, b); });
  });
  // the full-size view grows out of the picture that was clicked and goes back into it
  var lb = null, lbI = 0, lbFrom = null;
  function lbBuild() {
    lb = document.createElement('div');
    lb.className = 'lb'; lb.hidden = true; lb.tabIndex = -1;
    lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Screen, full size');
    lb.innerHTML = '<div class="lb-top"><span class="lb-n"></span><div class="lb-r">' +
      '<div class="theme" role="group" aria-label="Theme"><button type="button" data-t="light">Light</button><button type="button" data-t="dark">Dark</button></div>' +
      '<button type="button" class="lb-b lb-x" aria-label="Close">✕</button></div></div>' +
      '<div class="lb-stage"><img class="lb-img" alt=""></div>' +
      '<div class="lb-bot"><p class="lb-cap"></p><div class="lb-nav"><button type="button" class="lb-b" data-d="-1" aria-label="Previous screen">←</button><button type="button" class="lb-b" data-d="1" aria-label="Next screen">→</button></div></div>';
    document.body.appendChild(lb);
    lb.querySelector('.lb-x').addEventListener('click', closeShot);
    lb.querySelector('.lb-nav').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) stepShot(+b.dataset.d); });
    lb.querySelector('.theme').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      // the page's screens follow, so closing lands on the same look
      lbGal.querySelector('.theme [data-t="' + b.dataset.t + '"]').click(); lbShow();
    });
    lb.querySelector('.lb-stage').addEventListener('click', function (e) { if (e.target === this) closeShot(); });
  }
  // while it is open, its keys work wherever focus has gone (a click on the picture leaves it on the body)
  function lbKeys(e) {
    if (e.key === 'Escape') closeShot();
    else if (e.key === 'ArrowRight') stepShot(1);
    else if (e.key === 'ArrowLeft') stepShot(-1);
    else if (e.key === 'Tab') {
      // focus stays inside while it is open
      var f = [].slice.call(lb.querySelectorAll('button')).filter(function (b) { return b.offsetParent; }), k = f.indexOf(document.activeElement);
      e.preventDefault(); f[(k + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
    }
  }
  function lbShow() {
    var shots = shotsOf(lbGal), shot = shots[lbI], cap = shot.querySelector('figcaption'), themed = !!lbGal.querySelector('.theme');
    var img = lb.querySelector('.lb-img');
    img.src = shotSrc(shot, galTheme);
    img.alt = shot.querySelector('img').alt + (themed ? ', ' + galTheme + ' theme' : '');
    lb.querySelector('.lb-cap').innerHTML = cap ? cap.innerHTML.replace(/<span>\d+<\/span>/, '') : '';
    lb.querySelector('.lb-n').textContent = shots.length > 1 ? pad(lbI + 1) + ' / ' + pad(shots.length) : '';
    lb.querySelector('.lb-r .theme').hidden = !themed;
    lb.querySelector('.lb-nav').hidden = shots.length < 2;
    // a phone screen stands at full height; a desktop one is as wide as the view allows
    var im0 = shot.querySelector('img');
    lb.classList.toggle('tall', +im0.getAttribute('height') > +im0.getAttribute('width'));
    if (themed) setPressed(lb.querySelector('.theme'), galTheme);
    lb.querySelector('.lb-stage').scrollLeft = 0;
  }
  function rectOf(el) { var r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }
  // a picture moved and scaled from one box onto another, as a transform on the full-size picture
  function flip(img, from, to, back, done) {
    var dx = from.x + from.w / 2 - (to.x + to.w / 2), dy = from.y + from.h / 2 - (to.y + to.h / 2), s = from.w / to.w;
    var a = 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')', b = 'none';
    if (reduce || !img.animate) { if (done) done(); return; }
    var an = img.animate([{ transform: back ? b : a }, { transform: back ? a : b }], { duration: back ? 420 : 560, easing: 'cubic-bezier(.3,0,.12,1)', fill: 'both' });
    an.onfinish = function () { if (done) done(); else an.cancel(); };
  }
  // the picture inside a frame: a phone screen sits in its frame with room round it
  function picOf(from) { return rectOf(from.querySelector('img') || from); }
  var closing = false;
  function openShot(g, i, from) {
    if (!lb) lbBuild();
    if (closing) return;
    lbGal = g; lbI = i; lbFrom = from; lbShow();
    lb.hidden = false;
    document.addEventListener('keydown', lbKeys);
    root.style.overflow = 'hidden'; if (lenis) lenis.stop();
    var img = lb.querySelector('.lb-img');
    requestAnimationFrame(function () {
      lb.classList.add('open');
      // on a phone a wide picture is wider than the screen and starts at its left edge
      if ((!env.mobile || lb.classList.contains('tall')) && img.complete) flip(img, picOf(from), rectOf(img));
      lb.querySelector('.lb-x').focus();
    });
  }
  function stepShot(d) { var shots = shotsOf(lbGal); if (closing || shots.length < 2) return; lbI = (lbI + d + shots.length) % shots.length; lbFrom = shots[lbI].querySelector('.shot-f'); lbShow(); }
  function closeShot() {
    if (closing || lb.hidden) return;
    closing = true;
    document.removeEventListener('keydown', lbKeys);
    var img = lb.querySelector('.lb-img'), to = lbFrom;
    function gone() { closing = false; lb.hidden = true; root.style.overflow = ''; if (lenis) lenis.start(); img.getAnimations && img.getAnimations().forEach(function (a) { a.cancel(); }); to.focus({ preventScroll: true }); }
    lb.classList.remove('open');
    var r = picOf(to);
    if ((!env.mobile || lb.classList.contains('tall')) && r.y > -r.h && r.y < innerHeight && r.x > -r.w && r.x < innerWidth) flip(img, r, rectOf(img), true, gone); else setTimeout(gone, 350);
  }

  // ——— before and after: one screen in two passes, a handle between them ———
  [].forEach.call(document.querySelectorAll('[data-ba]'), function (box) {
    var before = box.querySelector('.ba-b'), after = box.querySelector('.ba-a'), range = box.querySelector('input'), sw = box.parentNode.querySelector('.ba-sw');
    var drag = false, moved = false, sx = 0, sy = 0, down = false;
    function set(v) { v = Math.max(0, Math.min(100, v)); box.style.setProperty('--x', v + '%'); range.value = Math.round(v); }
    function at(e) { var r = box.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; }
    function grab(e) { drag = true; moved = true; box.setPointerCapture(e.pointerId); set(at(e)); box.classList.add('held'); }
    // a mouse takes the handle at once; a finger only once it moves sideways, so a vertical swipe is still the page's
    box.addEventListener('pointerdown', function (e) { down = true; sx = e.clientX; sy = e.clientY; if (e.pointerType === 'mouse') grab(e); });
    box.addEventListener('pointermove', function (e) {
      if (drag) set(at(e));
      else if (down && Math.abs(e.clientX - sx) > 6 && Math.abs(e.clientX - sx) > Math.abs(e.clientY - sy)) grab(e);
    });
    function up() { drag = down = false; box.classList.remove('held'); }
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    range.addEventListener('input', function () { moved = true; set(+range.value); });
    // the screens: each button names one, and both passes change together
    if (sw) sw.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      [].forEach.call(sw.querySelectorAll('button'), function (o) { o.setAttribute('aria-pressed', o === b); });
      before.src = b.dataset.b; after.src = b.dataset.a;
      before.alt = b.textContent + ', first pass'; after.alt = b.textContent + ', as shipped';
    });
    // data-sway="from,to": the line goes on its own from one side of what changed
    // to the other while it is on the screen, and stands still for good once a person has taken it
    if (box.dataset.sway) {
      var r = box.dataset.sway.split(',').map(Number), tm = 0.9, last = 0, seen = false;
      var sway = function () { var s = reduce ? 0 : Math.cos(tm / 9 * Math.PI * 2); set(r[0] + (r[1] - r[0]) * (0.5 + 0.5 * s * (1.5 - 0.5 * s * s))); };
      var step = function (now) { if (!seen || moved) return; if (last) tm += Math.min(50, now - last) / 1000; last = now; sway(); requestAnimationFrame(step); };
      sway();
      new IntersectionObserver(function (es) {
        var was = seen; seen = es[es.length - 1].isIntersecting;
        if (!seen || was) return;
        // the other screens load now, so a tab opens on a picture and not on an empty frame
        [].forEach.call(box.closest('section').querySelectorAll('.ba img'), function (i) { i.loading = 'eager'; });
        if (!reduce && !moved) { last = 0; requestAnimationFrame(step); }
      }, { threshold: 0.3 }).observe(box);
      return;
    }
    // the first time it is seen, the handle shows what it does: across, back, and home to the middle
    if (!reduce) new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting) return; o.disconnect();
      var t0 = performance.now();
      (function f(now) {
        if (moved) return;
        var k = Math.min(1, (now - t0) / 2200);
        set(50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k * 0.3));
        if (k < 1) requestAnimationFrame(f); else set(50);
      })(t0);
    }, { rootMargin: '0px 0px -30% 0px' }).observe(box);
    set(50);
  });

  // ——— the token graph ———
  // three columns, a line from each token to the ones made of it; touch one and its whole chain lights
  var tgEl = document.getElementById('tg'), T = CASE.tokens, tgTheme = 'light';
  var tgOf = {}, tgLinks = [], tgPin = null;
  if (tgEl && T) {
    var semOf = {};
    T.edges.forEach(function (e) { if (e[1].indexOf('comp-') === 0) semOf[e[1]] = e[0]; });
    var col = function (title, count, items) {
      return '<div class="tg-col"><h4>' + title + '<span>' + count + '</span></h4><ul>' + items.map(function (t) {
        return '<li><button type="button" class="tk" data-id="' + t[0] + '"><i></i><b>' + esc(t[1]) + '</b><em></em></button></li>';
      }).join('') + '</ul></div>';
    };
    var n = T.counts || [];
    tgEl.innerHTML = '<svg class="tg-lines" aria-hidden="true"></svg>' + col('Primitives', n[0] || '', T.prim) + col('Semantic', n[1] || '', T.sem) + col('Component', n[2] || '', T.comp);
    [].forEach.call(tgEl.querySelectorAll('.tk'), function (b) { tgOf[b.dataset.id] = b; });
    var svgNS = 'http://www.w3.org/2000/svg', lines = tgEl.querySelector('.tg-lines');
    tgLinks = T.edges.map(function (e) {
      var p = document.createElementNS(svgNS, 'path');
      p.setAttribute('pathLength', '1');
      if (e[1].indexOf('comp-') === 0) p.setAttribute('class', 't2');
      lines.appendChild(p);
      return { a: e[0], b: e[1], el: p };
    });
    var hint = tgEl.parentNode.previousElementSibling.querySelector('.eyebrow');
    if (hint) hint.textContent = (touch ? 'Tap' : 'Hover') + ' a token to follow its chain';
  }
  function tgValue(id) {
    for (var k = 0; k < T.prim.length; k++) if (T.prim[k][0] === id) return T.prim[k][2];
    for (k = 0; k < T.sem.length; k++) if (T.sem[k][0] === id) return T.sem[k][tgTheme === 'light' ? 2 : 3];
    return tgValue(semOf[id]);
  }
  function tgPaint() {
    Object.keys(tgOf).forEach(function (id) {
      var v = tgValue(id), b = tgOf[id];
      b.querySelector('i').style.background = v;
      if (id.indexOf('comp-') !== 0) b.querySelector('em').textContent = v;
    });
    // in the dark theme a semantic token takes another primitive: the light one lets go of it
    tgLinks.forEach(function (l) { l.el.classList.toggle('off', l.a.indexOf('prim-') === 0 && tgValue(l.a) !== tgValue(l.b)); });
  }
  function tgLayout() {
    if (!tgEl || !T) return;
    var svg = tgEl.querySelector('.tg-lines'), w = tgEl.scrollWidth, h = tgEl.offsetHeight;
    svg.setAttribute('width', w); svg.setAttribute('height', h); svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    tgLinks.forEach(function (l) {
      var a = tgOf[l.a], b = tgOf[l.b];
      var x1 = a.offsetLeft + a.offsetWidth, y1 = a.offsetTop + a.offsetHeight / 2, x2 = b.offsetLeft, y2 = b.offsetTop + b.offsetHeight / 2, m = (x2 - x1) / 2;
      l.el.setAttribute('d', 'M' + x1 + ' ' + y1 + ' C' + (x1 + m) + ' ' + y1 + ' ' + (x2 - m) + ' ' + y2 + ' ' + x2 + ' ' + y2);
    });
  }
  function tgLight(id) {
    if (!tgEl) return;
    var seen = {};
    if (id) {
      // everything joined to it, both ways
      var q = [id]; seen[id] = 1;
      while (q.length) {
        var n = q.shift();
        tgLinks.forEach(function (l) {
          // a link the theme has let go of joins nothing
          var o = l.el.classList.contains('off') ? null : l.a === n ? l.b : l.b === n ? l.a : null;
          if (o && !seen[o]) { seen[o] = 1; q.push(o); }
        });
      }
    }
    tgEl.classList.toggle('hl', !!id);
    Object.keys(tgOf).forEach(function (k) { tgOf[k].classList.toggle('on', !!seen[k]); tgOf[k].classList.toggle('me', k === id); });
    tgLinks.forEach(function (l) { l.el.classList.toggle('on', !!(seen[l.a] && seen[l.b])); });
  }
  if (tgEl && T) {
    tgPaint();
    tgEl.addEventListener('pointerover', function (e) { var b = e.target.closest('.tk'); if (b && e.pointerType === 'mouse' && !tgPin) tgLight(b.dataset.id); });
    tgEl.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !tgPin) tgLight(null); });
    tgEl.addEventListener('focusin', function (e) { var b = e.target.closest('.tk'); if (b && !tgPin) tgLight(b.dataset.id); });
    tgEl.addEventListener('focusout', function () { if (!tgPin) tgLight(null); });
    // a tap (or a click) holds the chain until the next one
    tgEl.addEventListener('click', function (e) {
      var b = e.target.closest('.tk'); if (!b) return;
      tgPin = tgPin === b.dataset.id ? null : b.dataset.id; tgLight(tgPin || (touch ? null : b.dataset.id));
      Object.keys(tgOf).forEach(function (id) { tgOf[id].setAttribute('aria-pressed', id === tgPin); });
    });
    document.addEventListener('pointerdown', function (e) { if (tgPin && !e.target.closest('#tg')) { tgPin = null; tgLight(null); } });
    document.getElementById('tgTheme').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      tgTheme = b.dataset.t; setPressed(this, tgTheme); tgPaint(); tgLight(tgPin);
    });
    var tgIO = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { tgLayout(); tgEl.classList.add('in'); tgIO.disconnect(); } }, { rootMargin: '0px 0px -20% 0px' });
    tgIO.observe(tgEl);
    if (document.fonts) document.fonts.ready.then(tgLayout);
  }

  // ——— the iteration loop comes round while it is on screen ———
  var cyc = document.getElementById('cyc');
  if (cyc && !reduce) {
    var cycI = 0, cycOn = false, cycLis = [].slice.call(cyc.children);
    new IntersectionObserver(function (es) { cycOn = es[0].isIntersecting; }).observe(cyc);
    setInterval(function () {
      if (!cycOn) return;
      cycLis.forEach(function (li, k) { li.classList.toggle('on', k === cycI); });
      cycI = (cycI + 1) % cycLis.length;
    }, 1500);
  }

  // ——— scene bookkeeping ———
  var tops = [], heights = [], stepEls = [].slice.call(document.querySelectorAll('#steps li'));
  // the groups of the research (personas, or the research's own cards): each has its world in the scene
  var personaEls = [].slice.call(document.querySelectorAll('[data-g]')), hoverPersona = -1;
  var personaSec = personaEls.length ? sections.indexOf(personaEls[0].closest('[data-scene]')) : -1;
  personaEls.forEach(function (p, i) {
    p.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hoverPersona = i; });
    p.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hoverPersona = -1; });
  });
  // Everything the frame needs from the layout is read here, on resize and when
  // content changes — never per frame. A read after the frame's style writes
  // forces a reflow, and on a phone that is the stutter.
  var stepY = [], personaY = [], heroAbs = { x: 0, y: 0, w: 1, h: 1 }, maxS = 1;

  // ——— on a phone the long lists run sideways (.hx): a counter, a track, and a nudge until first swiped ———
  // A wide sheet that scrolls sideways ([data-hxs]) counts the parts its attribute names instead of its children;
  // a diagram on one line (.uf-x) counts screenfuls, on any width.
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function railItems(el) { return el.dataset.hxs ? el.querySelectorAll(el.dataset.hxs) : el.children; }
  // The sheet itself goes into a shade that darkens whichever edge still hides more of it (the left one starts
  // where its pinned column ends), so a table cut at the screen's edge reads as one to swipe.
  var rails = [].slice.call(document.querySelectorAll('.hx, [data-hxs], .uf-x')).map(function (el) {
    var shade = null, pages = el.classList.contains('uf-x');
    if (el.dataset.hxs || pages) {
      shade = document.createElement('div');
      shade.className = 'hx-shade' + (el.classList.contains('tg-wrap') ? ' bleed' : '');
      el.parentNode.insertBefore(shade, el);
      shade.appendChild(el);
      shade.insertAdjacentHTML('beforeend', '<i class="hx-sl"></i><i class="hx-sr"></i>');
    }
    var bar = document.createElement('div');
    bar.className = 'hx-bar' + (pages && !touch ? ' by' : ''); bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<span class="hx-n"></span><i><b></b></i><span class="hx-go">' + (pages && !touch ? 'next' : 'swipe') + '</span>';
    var box = shade || el;
    box.parentNode.insertBefore(bar, box.nextSibling);
    var r = { el: el, bar: bar, n: railItems(el).length, idx: -1, on: false, step: 1, max: 1, num: bar.querySelector('.hx-n'), go: bar.querySelector('.hx-go'), thumb: bar.querySelector('b'),
      shade: shade, pages: pages, pin: el.querySelector('.who, .lane'), l: null, rt: null };
    put(r.thumb, 'width', (100 / r.n) + '%');
    if (pages) drag(el);
    el.addEventListener('scroll', function () { railUpdate(r); if (r.el.scrollLeft > 8) bar.classList.add('used'); }, { passive: true });
    // the bar itself steps to the next card, and wraps to the first after the last
    bar.addEventListener('click', function () { el.scrollTo({ left: r.idx >= r.n - 1 ? 0 : (r.idx + 1) * r.step, behavior: reduce ? 'auto' : 'smooth' }); });
    return r;
  });
  // a wide diagram on a computer: a sideways wheel is its own (the page's smoothing layer would hold it
  // back), and a mouse with no such wheel can pull it
  function drag(el) {
    var x0 = null, s0 = 0, on = false;
    el.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation(); }, { passive: true });
    el.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button === 0) { x0 = e.clientX; s0 = el.scrollLeft; } });
    el.addEventListener('pointermove', function (e) {
      if (x0 === null) return;
      if (!on && Math.abs(e.clientX - x0) > 4) { on = true; el.classList.add('drag'); el.setPointerCapture(e.pointerId); }
      if (on) el.scrollLeft = s0 - (e.clientX - x0);
    });
    function end() { x0 = null; if (on) { on = false; el.classList.remove('drag'); } }
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (k) { el.addEventListener(k, end); });
  }
  function railMeasure() {
    rails.forEach(function (r) {
      var was = r.on;
      r.on = r.el.scrollWidth > r.el.clientWidth + 2;
      // a rail that has just come up (a tab shown) tells its listener where it stands
      if (was !== r.on) r.idx = -1;
      var it = railItems(r.el);
      r.step = r.on && it[1] ? it[1].offsetLeft - it[0].offsetLeft : 1;
      r.max = Math.max(1, r.el.scrollWidth - r.el.clientWidth);
      r.x = r.el.scrollLeft;
      if (r.pages) {
        // each screenful keeps a little of the one before; the last ends where the line does
        var w = r.el.clientWidth, n = r.on ? Math.ceil(r.max / (w - Math.min(80, w * 0.12))) + 1 : 1;
        if (n !== r.n) { r.n = n; r.idx = -1; }
        r.step = r.max / Math.max(1, n - 1);
      }
      if (r.shade) r.shade.style.setProperty('--hx-l', (r.pin ? r.pin.offsetWidth : 0) + 'px');
    });
    rails.forEach(function (r) {
      if (r.pages) { put(r.thumb, 'width', (100 / r.n) + '%'); r.bar.classList.toggle('off', !r.on); r.el.classList.toggle('can', r.on); }
      railShow(r, r.x);
    });
  }
  function railUpdate(r) { railShow(r, r.el.scrollLeft); }
  function railShow(r, x) {
    var i = !r.on ? 0 : x >= r.max - 2 ? r.n - 1 : Math.min(r.n - 1, Math.round(x / r.step));
    put(r.thumb, 'transform', 'translateX(' + (Math.min(1, x / r.max) * (r.n - 1) * 100).toFixed(1) + '%)');
    if (i !== r.idx) { r.idx = i; r.num.textContent = pad(i + 1) + ' / ' + pad(r.n); if (r.onIdx) r.onIdx(i);
      // on a computer the bar's word is a button: on to the next screenful, and from the last back to the start
      if (r.pages && !touch) { var end = r.on && i === r.n - 1; r.go.textContent = end ? 'start' : 'next'; r.bar.classList.toggle('end', end); }
    }
    if (r.shade) {
      var l = r.on && x > 2, rt = r.on && x < r.max - 2;
      if (l !== r.l) { r.l = l; r.shade.classList.toggle('more-l', l); }
      if (rt !== r.rt) { r.rt = rt; r.shade.classList.toggle('more-r', rt); }
    }
  }
  // a journey map, swiped: the stage in view is the lit one
  rails.forEach(function (r) {
    var panel = r.el.classList.contains('jm-sheet') && r.el.closest('.jm-panel');
    if (panel) r.onIdx = function (i) { if (r.on && (touch || innerWidth <= 860)) panel.light(i); };
  });
  function railOf(el) { for (var k = 0; k < rails.length; k++) if (rails[k].el === el) return rails[k]; return null; }
  var stepRail = railOf(document.getElementById('steps')), personaRail = railOf(document.getElementById('personas'));
  var stepOn = -1, stepX = [];
  // sideways, the axis fills up to the dot of the step in view
  // (and on a computer, where the steps stand in one row)
  function inRow() { return stepX.length > 1 && stepX[1] > stepX[0]; }
  function fillTo(i) { if (stepRail && i >= 0 && (stepRail.on || inRow())) stepRail.el.style.setProperty('--tl', (stepX[i] + 5) + 'px'); }
  function centre(el, y) { var r = el.getBoundingClientRect(); return r.top + y + r.height / 2; }
  function measure() {
    var y = scrollY;
    tops = sections.map(function (s) { return s.getBoundingClientRect().top + y; });
    heights = sections.map(function (s) { return s.offsetHeight; });
    stepY = stepEls.map(function (el) { return centre(el, y); });
    stepX = stepEls.map(function (el) { return el.offsetLeft; });
    personaY = personaEls.map(function (el) { return centre(el, y); });
    var hr = heroFig.getBoundingClientRect();
    heroAbs = { x: hr.left, y: hr.top + y, w: hr.width, h: hr.height };
    maxS = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    railMeasure();
    fillTo(stepOn);
    tgLayout();
    jmLayout();
  }
  function put(el, k, v) { var c = el._s || (el._s = {}); if (c[k] !== v) { c[k] = v; el.style[k] = v; } }
  new ResizeObserver(function () { measure(); }).observe(document.querySelector('main'));

  var env = {
    W: innerWidth, H: (window.Perf ? Perf.vh() : innerHeight), dpr: window.Perf ? Perf.dpr : Math.min(window.devicePixelRatio || 1, 2), mobile: innerWidth < 860, reduce: reduce,
    t: 0, dt: 16, scene: 0, sub: 0, step: 0, persona: 0, heroRect: { x: 0, y: 0, w: 1, h: 1 }, heroVis: 1,
    mouse: { x: -9999, y: -9999, on: 0 }
  };
  var tx = -9999, ty = -9999, lastMove = 0;
  addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; lastMove = performance.now(); });
  document.addEventListener('pointerleave', function () { tx = ty = -9999; });
  addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') tx = ty = -9999; });
  addEventListener('pointercancel', function () { tx = ty = -9999; });

  var heroImg = document.getElementById('heroImg'), heroFig = document.getElementById('heroFig');
  var nav = document.getElementById('nav'), progress = document.getElementById('progress');
  var railLinks = [].slice.call(rail.querySelectorAll('a'));

  function update(now) {
    var y = scrollPos(), vh = innerHeight;
    // a section takes over as its top climbs from 80% to 25% of the screen
    var sc = 0;
    for (var i = 1; i < sections.length; i++) sc += Math.max(0, Math.min(1, (y - (tops[i] - vh * 0.8)) / (vh * 0.55)));
    env.scene = sc;
    var k = Math.min(sections.length - 1, Math.round(sc));
    env.sub = Math.max(0, Math.min(1, (y + vh * 0.5 - tops[k]) / Math.max(1, heights[k])));

    // the roadmap step nearest the middle of the screen, from cached positions
    var mid = y + vh * 0.5, best = 0, bd = 1e9, d;
    for (i = 0; i < stepY.length; i++) { d = Math.abs(stepY[i] - mid); if (d < bd) { bd = d; best = i; } }
    // sideways, the card in view is the step
    if (stepRail && stepRail.on) best = stepRail.idx;
    // in one row they are all at the same height: the row lights up step by step on its way from the foot of the screen to past its middle
    else if (inRow()) best = Math.max(0, Math.min(stepY.length - 1, Math.floor((y + vh * 0.95 - stepY[0]) / (vh * 0.36) * stepY.length)));
    if (best !== stepOn) {
      stepEls.forEach(function (li, i) { li.classList.toggle('on', i === best); li.classList.toggle('past', i < best); });
      stepOn = best;
      // sideways, the axis fills up to the dot of the step in view (read only when the step changes)
      fillTo(best);
    }
    env.step = best;
    // and the persona: the hovered one, or the one in view
    var bp = 0; bd = 1e9;
    for (i = 0; i < personaY.length; i++) { d = Math.abs(personaY[i] - mid); if (d < bd) { bd = d; bp = i; } }
    if (personaRail && personaRail.on) bp = personaRail.idx;
    var pOn = hoverPersona >= 0 ? hoverPersona : bp, inRes = personaSec > 0 && Math.abs(env.scene - personaSec) < 0.5;
    if (pOn !== env.persona || inRes !== env.inRes) personaEls.forEach(function (p, i) { p.classList.toggle('on', i === pOn && inRes); });
    env.persona = pOn; env.inRes = inRes;

    var hr = env.heroRect; hr.x = heroAbs.x; hr.y = heroAbs.y - y; hr.w = heroAbs.w; hr.h = heroAbs.h;
    // the picture scrolls away with the page and fades as it leaves the top (the figure whole, its dark
    // ground too); in the Matter look on a wide screen it gives way to the scene, which takes it apart
    env.heroVis = env.mobile || style === 'depth'
      ? Math.max(0, Math.min(1, (heroAbs.y - y + heroAbs.h * 0.5) / (vh * 0.3)))
      : 1 - Math.max(0, Math.min(1, (sc - 0.02) / 0.16));
    put(style === 'depth' ? heroFig : heroImg, 'opacity', env.heroVis.toFixed(3));

    put(progress, 'transform', 'scaleX(' + (y / maxS).toFixed(4) + ')');
    var solid = y > 24;
    if (solid !== env.solid) { nav.classList.toggle('solid', solid); env.solid = solid; }
    if (k !== env.k) {
      for (i = 0; i < railLinks.length; i++) { var cur = i === k - 1; railLinks[i].classList.toggle('on', cur); if (cur) railLinks[i].setAttribute('aria-current', 'true'); else railLinks[i].removeAttribute('aria-current'); }
      tocShow(k);
      env.k = k;
    }

    var m = env.mouse, kk = Math.min(1, env.dt / 16.7);
    if (tx < -9000) m.on += (0 - m.on) * 0.08 * kk;
    else {
      if (m.x < -9000 || m.on < 0.05) { m.x = tx; m.y = ty; }
      m.x += (tx - m.x) * 0.3 * kk; m.y += (ty - m.y) * 0.3 * kk;
      m.on += ((now - lastMove < 1200 ? 1 : 0.3) - m.on) * 0.08 * kk;
    }
  }

  // (arriving from the home page, the cover lands in the hero's place: handoff.js, called from the page itself)

  // ——— run ———
  var R = (window.CaseRenderers || {})[style];
  var canvas = document.getElementById('gl');
  var t0 = performance.now(), prev = t0, running = false;
  function frame(raf) {
    if (lenis) lenis.raf(raf);
    var now = performance.now();
    if (window.Perf) Perf.frame(now - prev);
    env.dt = Math.min(50, now - prev); prev = now; env.t = (now - t0) / 1000;
    update(now);
    if (running) R.frame(env);
    requestAnimationFrame(frame);
  }
  measure();
  var target = null;
  try { target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
  if (target) { setTimeout(function () { if (lenis) lenis.scrollTo(target, { immediate: true, offset: -20 }); else target.scrollIntoView(); measure(); }, 60); }
  requestAnimationFrame(frame);
  if (R && window.Perf) Perf.onChange = function (d) { env.dpr = d; if (running) { if (R.setDpr) R.setDpr(env); else R.build(env); } };
  if (R) {
    var ok = false;
    try { ok = R.init(canvas, env); } catch (e) { console.error(e); }
    // iOS takes the GL context back under memory pressure or in the background: when it is returned,
    // the world is built again rather than left black
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); running = false; });
    canvas.addEventListener('webglcontextrestored', function () {
      try { if (R.init(canvas, env)) { R.build(env); running = true; } } catch (e) { console.error(e); }
    });
    if (ok) Promise.resolve(R.load()).then(function () {
      R.build(env); running = true;
      var to, lw = innerWidth, lh = innerHeight;
      addEventListener('resize', function () {
        if (innerWidth < 50 || innerHeight < 50) return;
        // a phone's toolbar sliding away changes the height a little; only rebuild for a real resize
        if (innerWidth === lw && (innerHeight === lh || touch && Math.abs(innerHeight - lh) < 120)) return;
        lw = innerWidth; lh = innerHeight;
        clearTimeout(to);
        to = setTimeout(function () { env.W = innerWidth; env.H = (window.Perf ? Perf.vh() : innerHeight); env.mobile = innerWidth < 860; measure(); R.build(env); }, 200);
      });
    }).catch(function (e) { console.error(e); });
  }
  // ——— a hero that plays: the home card's film over its poster. The cut is the first one as wide as
  // the figure is seen in device px; it loads when the figure is near, plays only while it is on the
  // screen, and with reduced motion the poster stays
  var film = document.querySelector('.hero-film[data-film]');
  if (film && !reduce) {
    var cuts = film.getAttribute('data-film').split(',').map(function (s) { s = s.trim().split(/\s+/); return { src: s[0], w: +s[1] }; });
    var seenW = heroFig.getBoundingClientRect().width * Math.min(2, devicePixelRatio || 1), cut = cuts[cuts.length - 1];
    for (var ci = 0; ci < cuts.length; ci++) if (cuts[ci].w >= seenW * 0.95) { cut = cuts[ci]; break; }
    var filmIn = false, filmBlocked = false;
    var filmPlay = function () {
      if (!film.getAttribute('src')) film.src = cut.src;
      var pr = film.play();
      if (pr && pr.catch) pr.catch(function () { filmBlocked = true; });
    };
    film.addEventListener('playing', function () { film.classList.add('on'); });
    new IntersectionObserver(function (es) {
      filmIn = es[es.length - 1].isIntersecting;
      if (filmIn) filmPlay(); else film.pause();
    }, { rootMargin: '200px 0px' }).observe(heroFig);
    // with autoplay off (a phone in Low Power Mode) the next touch starts it, inside the touch's own handler
    var filmWake = function () { if (filmBlocked && filmIn) { filmBlocked = false; filmPlay(); } };
    addEventListener('touchend', filmWake, { passive: true });
    addEventListener('click', filmWake);
    document.addEventListener('visibilitychange', function () { if (document.hidden) film.pause(); else if (filmIn) filmPlay(); });
  }

  window.__case = { env: env, lenis: lenis, measure: measure };
  if (window.Perf) Perf.info = function () { return 'scene ' + env.scene.toFixed(2) + '  hero ' + env.heroVis.toFixed(2) + (env.solid ? '  nav' : ''); };
})();
