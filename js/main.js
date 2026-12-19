/* =========================================================
   Happy Birthday, Sadia  ·  made with love by Reshad
   No libraries, no build step: plain JS that works on
   iPhone (Safari) and desktop browsers.
   ========================================================= */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isSmall = function () { return window.innerWidth < 700; };
  var hasIO = 'IntersectionObserver' in window;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------------------------------------------------------
     FX canvas: confetti + little hearts (one canvas, runs only
     while something is on screen)
     --------------------------------------------------------- */
  var FX = (function () {
    var cv = $('#fx');
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1, parts = [], running = false, last = 0;
    var COLORS = ['#ff86ad', '#f8608f', '#ffd0e2', '#ffffff', '#ffb3cc', '#e2437a', '#ffd166', '#d9b8ff'];
    var sprites = {};
    var HEART = 'M32 56C12 42 4 30 4 19 4 10 11 4 19 4c6 0 10 3 13 8 3-5 7-8 13-8 8 0 15 6 15 15 0 11-8 23-28 37z';

    function heartSprite(color) {
      if (sprites[color]) return sprites[color];
      var c = document.createElement('canvas');
      c.width = c.height = 64;
      var g = c.getContext('2d');
      g.fillStyle = color;
      g.fill(new Path2D(HEART));
      sprites[color] = c;
      return c;
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    function add(p) {
      if (parts.length > 650) return;
      parts.push(p);
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
    }
    function pick() { return COLORS[(Math.random() * COLORS.length) | 0]; }

    function confetti(o) {
      o = o || {};
      var x = o.x != null ? o.x : W / 2, y = o.y != null ? o.y : H * 0.4;
      var count = Math.round((o.count || 120) * (isSmall() ? 0.65 : 1) * (reduceMotion ? 0.3 : 1));
      var spread = o.spread || Math.PI * 2, power = o.power || 1;
      for (var i = 0; i < count; i++) {
        var a = o.up ? (-Math.PI / 2 + (Math.random() - 0.5) * spread) : Math.random() * Math.PI * 2;
        var v = (3.5 + Math.random() * 7) * power;
        var heart = Math.random() < 0.35;
        add({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5, g: 0.15 + Math.random() * 0.08, drag: 0.985,
          rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3, s: heart ? 11 + Math.random() * 10 : 6 + Math.random() * 6,
          c: pick(), heart: heart, life: 0, ttl: 150 + Math.random() * 80, flip: Math.random() * 6.28 });
      }
    }
    function rain(n) {
      n = Math.round((n || 120) * (isSmall() ? 0.6 : 1) * (reduceMotion ? 0.3 : 1));
      for (var i = 0; i < n; i++) {
        var heart = Math.random() < 0.4;
        add({ x: Math.random() * W, y: -20 - Math.random() * H * 0.7, vx: (Math.random() - 0.5) * 1.4, vy: 1.8 + Math.random() * 2.4,
          g: 0.025, drag: 0.996, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.12,
          s: heart ? 11 + Math.random() * 10 : 6 + Math.random() * 6, c: pick(), heart: heart, life: 0, ttl: 420, flip: Math.random() * 6.28 });
      }
    }
    function hearts(x, y, n) {
      for (var i = 0; i < (n || 6); i++) {
        var a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7, v = 2 + Math.random() * 3;
        add({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: -0.02, drag: 0.965, rot: (Math.random() - 0.5) * 0.6,
          vr: (Math.random() - 0.5) * 0.04, s: 12 + Math.random() * 12, c: COLORS[(Math.random() * 3) | 0], heart: true,
          life: 0, ttl: 65 + Math.random() * 30, fade: true });
      }
    }
    function tick(now) {
      var dt = Math.min(2.5, (now - last) / 16.667);
      last = now;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      var alive = 0;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.life += dt;
        p.vx *= Math.pow(p.drag, dt);
        p.vy = p.vy * Math.pow(p.drag, dt) + p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        if (p.life > p.ttl || p.y > H + 40) continue;
        parts[alive++] = p;
        var a = p.fade ? Math.max(0, 1 - p.life / p.ttl) : Math.min(1, (p.ttl - p.life) / 30);
        var cs = Math.cos(p.rot) * dpr, sn = Math.sin(p.rot) * dpr;
        ctx.globalAlpha = a;
        ctx.setTransform(cs, sn, -sn, cs, p.x * dpr, p.y * dpr);
        if (p.heart) {
          ctx.drawImage(heartSprite(p.c), -p.s / 2, -p.s / 2, p.s, p.s);
        } else {
          var sy = Math.abs(Math.cos(p.flip + p.life * 0.15));
          ctx.fillStyle = p.c;
          ctx.fillRect(-p.s / 2, -p.s * 0.3 * sy, p.s, p.s * 0.6 * sy + 0.5);
        }
      }
      parts.length = alive;
      ctx.globalAlpha = 1;
      if (alive) requestAnimationFrame(tick);
      else { running = false; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); }
    }
    return { confetti: confetti, rain: rain, hearts: hearts };
  })();

  /* ---------------------------------------------------------
     Music: a soft music-box "Happy Birthday", made live with
     the Web Audio API (no audio file needed)
     --------------------------------------------------------- */
  var Music = (function () {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    var ctx = null, out = null, enabled = false, ducked = false, timer = null, nextT = 0, loops = [];
    var B = 60 / 92; // seconds per beat
    var MEL = [[67, .75], [67, .25], [69, 1], [67, 1], [72, 1], [71, 2],
               [67, .75], [67, .25], [69, 1], [67, 1], [74, 1], [72, 2],
               [67, .75], [67, .25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 1],
               [77, .75], [77, .25], [76, 1], [72, 1], [74, 1], [72, 3]];
    var BASS = [[1, 48], [4, 43], [7, 43], [10, 48], [13, 48], [16, 41], [19, 48], [21, 43], [22, 48]];
    var LOOP_BEATS = 29;
    var btn = $('#musicBtn');

    function init() {
      if (ctx || !Ctx) return;
      ctx = new Ctx();
      out = ctx.createGain(); out.gain.value = 0;
      var comp = ctx.createDynamicsCompressor();
      var delay = ctx.createDelay(1); delay.delayTime.value = B * 0.75;
      var fb = ctx.createGain(); fb.gain.value = 0.28;
      var wet = ctx.createGain(); wet.gain.value = 0.22;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3000;
      out.connect(comp);
      out.connect(delay); delay.connect(fb); fb.connect(delay);
      delay.connect(lp); lp.connect(wet); wet.connect(comp);
      comp.connect(ctx.destination);
      // iOS unlock: play one silent sample inside the tap
      var b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource();
      s.buffer = b; s.connect(ctx.destination); s.start(0);
    }
    function tone(dest, t, m, vol, len) {
      var f = 440 * Math.pow(2, (m - 69) / 12);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      g.connect(dest);
      var o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = f; o1.connect(g);
      var o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 3.01;
      var g2 = ctx.createGain(); g2.gain.value = 0.07; o2.connect(g2); g2.connect(g);
      o1.start(t); o2.start(t); o1.stop(t + len + 0.05); o2.stop(t + len + 0.05);
    }
    function scheduleLoop(t0) {
      var lg = ctx.createGain(); lg.connect(out);
      var b = 0;
      MEL.forEach(function (n) { tone(lg, t0 + b * B, n[0] + 12, 0.16, Math.max(1.1, n[1] * B * 1.8)); b += n[1]; });
      BASS.forEach(function (n) {
        tone(lg, t0 + n[0] * B, n[1] + 12, 0.06, 2.4);
        tone(lg, t0 + n[0] * B + 0.02, n[1] + 19, 0.04, 2.2);
      });
      loops.push(lg);
      if (loops.length > 3) loops.shift();
      return t0 + LOOP_BEATS * B;
    }
    function pump() { if (ctx) while (nextT < ctx.currentTime + 1.5) nextT = scheduleLoop(nextT); }
    function play() {
      if (!ctx) return;
      if (ctx.resume) ctx.resume();
      var now = ctx.currentTime;
      out.gain.cancelScheduledValues(now);
      out.gain.setValueAtTime(out.gain.value, now);
      out.gain.linearRampToValueAtTime(0.5, now + 0.8);
      nextT = now + 0.2;
      pump();
      clearInterval(timer);
      timer = setInterval(pump, 400);
    }
    function stop() {
      if (!ctx) return;
      clearInterval(timer); timer = null;
      var now = ctx.currentTime;
      out.gain.cancelScheduledValues(now);
      out.gain.setValueAtTime(out.gain.value, now);
      out.gain.linearRampToValueAtTime(0, now + 0.35);
      var old = loops; loops = [];
      setTimeout(function () { old.forEach(function (g) { try { g.disconnect(); } catch (e) {} }); }, 450);
    }
    function ui() {
      btn.classList.toggle('on', enabled);
      btn.classList.toggle('off', !enabled);
      btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      btn.setAttribute('aria-label', enabled ? 'Turn music off' : 'Turn music on');
    }
    function start() { init(); if (!ctx) return; enabled = true; if (!ducked) play(); ui(); }
    function toggle() {
      if (!ctx) { start(); return; }
      enabled = !enabled;
      if (enabled && !ducked) play(); else stop();
      ui();
    }
    function duck(on) {
      if (ducked === on) return;
      ducked = on;
      if (!ctx || !enabled) return;
      if (on) stop(); else play();
    }
    document.addEventListener('visibilitychange', function () {
      if (!ctx) return;
      if (document.hidden) { if (ctx.suspend) ctx.suspend(); }
      else if (enabled && !ducked && ctx.resume) ctx.resume();
    });
    btn.addEventListener('click', toggle);
    if (!Ctx) btn.style.display = 'none'; // browser without Web Audio: no music button
    ui();
    return { start: start, duck: duck };
  })();

  /* ---------------------------------------------------------
     Intro envelope
     --------------------------------------------------------- */
  var opened = false;
  var intro = $('#intro'), env = $('#envelope'), openBtn = $('#openBtn');
  window.scrollTo(0, 0);

  function openSurprise(withSound) {
    if (opened) return;
    opened = true;
    if (withSound) Music.start();
    openBtn.disabled = true;
    env.classList.add('open');
    setTimeout(function () {
      intro.classList.add('gone');
      root.classList.remove('locked');
      root.classList.add('opened');
      window.scrollTo(0, 0);
      FX.confetti({ x: window.innerWidth / 2, y: window.innerHeight * 0.42, count: 170, power: 1.1 });
      setTimeout(function () { FX.rain(90); }, 450);
    }, withSound === false ? 0 : 1150);
    setTimeout(function () { intro.style.display = 'none'; }, 2200);
  }
  openBtn.addEventListener('click', function () { openSurprise(true); });
  if (/[?&]nointro\b/.test(location.search)) openSurprise(false);

  /* ---------------------------------------------------------
     Floating background hearts (pure CSS animation)
     --------------------------------------------------------- */
  (function () {
    if (reduceMotion) return;
    var box = $('#bgHearts'), n = isSmall() ? 9 : 15, frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      var size = 14 + Math.random() * 24, dur = 18 + Math.random() * 16;
      s.className = 'fh c' + (i % 3);
      s.style.cssText = 'left:' + (Math.random() * 96).toFixed(1) + '%;width:' + size.toFixed(0) + 'px;height:' + size.toFixed(0) +
        'px;animation-duration:' + dur.toFixed(1) + 's;animation-delay:' + (-Math.random() * dur).toFixed(1) + 's;opacity:' +
        (0.22 + Math.random() * 0.32).toFixed(2);
      frag.appendChild(s);
    }
    box.appendChild(frag);
  })();

  /* ---------------------------------------------------------
     Masonry: split items into columns (keeps every photo at
     its real shape, nothing is cropped)
     --------------------------------------------------------- */
  var masonries = $$('.masonry');
  function layoutMasonry(el) {
    if (!el._items) el._items = Array.prototype.slice.call(el.children);
    var bp = (el.getAttribute('data-cols') || '2,3,4').split(',').map(Number);
    var w = el.clientWidth || window.innerWidth;
    var k = w < 520 ? bp[0] : (w < 860 ? bp[1] : bp[2]);
    k = Math.max(1, Math.min(k, el._items.length));
    if (el._k !== k) {
      el._k = k;
      var cols = [], h = [];
      for (var i = 0; i < k; i++) { var c = document.createElement('div'); c.className = 'mcol'; cols.push(c); h.push(0); }
      // columns planned ahead (even heights, look-alikes kept apart): data-c<k>="column:position"
      var plan = el._items.map(function (it) { var v = it.getAttribute('data-c' + k); return v ? v.split(':').map(Number) : null; });
      if (plan.every(function (p) { return p && p[0] < k; })) {
        el._items.map(function (it, n) { return { it: it, c: plan[n][0], o: plan[n][1] }; })
          .sort(function (a, b) { return a.c - b.c || a.o - b.o; })
          .forEach(function (x) { cols[x.c].appendChild(x.it); });
      } else {
        el._items.forEach(function (it) {
          var j = 0;
          for (var i = 1; i < k; i++) if (h[i] < h[j] - 0.01) j = i;
          cols[j].appendChild(it);
          h[j] += parseFloat(it.getAttribute('data-ratio') || 1) + (it.querySelector('figcaption') ? 0.3 : 0.08) + 0.12;
        });
      }
      while (el.firstChild) el.removeChild(el.firstChild);
      cols.forEach(function (c) { el.appendChild(c); });
      el.classList.add('laid');
    }
    evenBottoms(el);
  }
  // Make every column end on the same line by nudging column widths a few percent.
  // Photos and videos keep their exact shape; any last few pixels become spacing.
  function colHeight(col) {
    var kids = col.children, s = 0;
    if (!kids.length) return 0;
    for (var i = 0; i < kids.length; i++) s += kids[i].offsetHeight;
    return s + (parseFloat(getComputedStyle(col).rowGap) || 0) * (kids.length - 1);
  }
  function evenBottoms(el) {
    var cols = Array.prototype.slice.call(el.children);
    cols.forEach(function (c) { c.style.flexGrow = ''; });
    if (cols.length < 2) return;
    var g = cols.map(function () { return 1; });
    for (var n = 0; n < 6; n++) {
      var hs = cols.map(colHeight);
      var avg = hs.reduce(function (a, b) { return a + b; }, 0) / hs.length;
      if (Math.max.apply(null, hs) - Math.min.apply(null, hs) < 3) break;
      g = g.map(function (x, i) { return x * avg / hs[i]; });
      var m = g.reduce(function (a, b) { return a + b; }, 0) / g.length;
      g = g.map(function (x) { return Math.min(1.14, Math.max(0.88, x / m)); });
      cols.forEach(function (c, i) { c.style.flexGrow = g[i].toFixed(4); });
    }
  }
  masonries.forEach(layoutMasonry);
  // caption fonts change heights a little once they load: even the columns again
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { masonries.forEach(evenBottoms); });
  window.addEventListener('load', function () { masonries.forEach(evenBottoms); });

  /* ---------------------------------------------------------
     Scroll reveal
     --------------------------------------------------------- */
  var revealIO = hasIO ? new IntersectionObserver(function (entries) {
    var k = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      el.style.transitionDelay = Math.min(k++ * 90, 450) + 'ms';
      el.classList.add('in');
      revealIO.unobserve(el);
      setTimeout(function () { el.style.transitionDelay = ''; }, 1600);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }) : null;
  $$('.reveal').forEach(function (el) { if (revealIO) revealIO.observe(el); else el.classList.add('in'); });

  /* ---------------------------------------------------------
     Lazy loading for the film strips + flipbook (data-src)
     --------------------------------------------------------- */
  function loadIn(scope) {
    $$('img[data-src]', scope).forEach(function (img) {
      img.src = img.getAttribute('data-src');
      img.removeAttribute('data-src');
    });
  }
  var lazyIO = hasIO ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { loadIn(e.target); lazyIO.unobserve(e.target); } });
  }, { rootMargin: '900px 0px' }) : null;
  $$('[data-lazy]').forEach(function (s) { if (lazyIO) lazyIO.observe(s); else loadIn(s); });

  /* things that animate only while on screen (saves battery) */
  var runIO = hasIO ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      e.target.classList.toggle('run', e.isIntersecting);
      if (e.target._onView) e.target._onView(e.isIntersecting);
    });
  }, { rootMargin: '80px 0px' }) : null;
  function whileVisible(el, fn) { if (!el) return; if (fn) el._onView = fn; if (runIO) runIO.observe(el); else { el.classList.add('run'); if (fn) fn(true); } }

  /* ---------------------------------------------------------
     Friends film strips
     --------------------------------------------------------- */
  var strips = $$('.strip');
  function setStripSpeed() {
    strips.forEach(function (s) {
      var t = $('.strip-track', s);
      var half = t.scrollWidth / 2;
      t.style.setProperty('--dur', Math.max(25, half / (isSmall() ? 32 : 42)).toFixed(1) + 's');
    });
  }
  setStripSpeed();
  strips.forEach(function (s) { whileVisible(s); });

  /* ---------------------------------------------------------
     Cap-toss flipbook: the frames play one at a time, like a tiny stop-motion
     --------------------------------------------------------- */
  (function () {
    var fb = $('#flipbook');
    if (!fb) return;
    var frames = $$('img', fb), cur = 0, playing = false;
    var DELAY = [420, 360, 340, 300, 300, 320];
    function show(n) { frames[cur].classList.remove('on'); cur = n; frames[cur].classList.add('on'); }
    function ready() { return frames.every(function (f) { return !f.hasAttribute('data-src') && f.complete && f.naturalWidth > 0; }); }
    function play(tries) {
      if (playing) return;
      if (!ready()) {
        loadIn(fb);
        if ((tries || 0) < 40) setTimeout(function () { play((tries || 0) + 1); }, 250);
        return;
      }
      playing = true;
      show(0);
      var n = 0;
      (function step() {
        n++;
        if (n >= frames.length) { playing = false; return; }
        show(n);
        if (n === frames.length - 1) {
          var r = fb.getBoundingClientRect();
          FX.confetti({ x: r.left + r.width * 0.5, y: r.top + r.height * 0.25, count: 50, up: true, spread: 1.4, power: 0.8 });
        }
        setTimeout(step, DELAY[Math.min(n, DELAY.length - 1)]);
      })();
    }
    $('#flipBtn').addEventListener('click', function () { play(); });
    var played = false;
    whileVisible(fb, function (vis) { if (vis && !played) { played = true; setTimeout(play, 500); } });
  })();

  /* ---------------------------------------------------------
     Dhaka / London clocks
     --------------------------------------------------------- */
  (function () {
    var clocks = $$('.clock'), labels = $$('.clock-time'), timer = null;
    function partsIn(tz) {
      try {
        var s = new Date().toLocaleString('en-US', { timeZone: tz, hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
        var p = s.split(':').map(function (x) { return parseInt(x, 10); });
        return { h: p[0] % 24, m: p[1], s: p[2] };
      } catch (e) { var d = new Date(); return { h: d.getHours(), m: d.getMinutes(), s: d.getSeconds() }; }
    }
    function tick() {
      clocks.forEach(function (c) {
        var p = partsIn(c.getAttribute('data-tz'));
        $('.hh', c).style.transform = 'rotate(' + ((p.h % 12 + p.m / 60) * 30) + 'deg)';
        $('.mm', c).style.transform = 'rotate(' + ((p.m + p.s / 60) * 6) + 'deg)';
        $('.ss', c).style.transform = 'rotate(' + (p.s * 6) + 'deg)';
      });
      labels.forEach(function (l) {
        try { l.textContent = new Date().toLocaleTimeString('en-US', { timeZone: l.getAttribute('data-tz'), hour: 'numeric', minute: '2-digit' }); } catch (e) {}
      });
    }
    try {
      var now = new Date();
      var a = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Dhaka' }));
      var b = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/London' }));
      var diff = Math.round((a - b) / 36e5);
      if (diff > 0) $('#hoursApart').textContent = diff + ' hours';
    } catch (e) {}
    tick();
    whileVisible($('#clocks'), function (vis) {
      clearInterval(timer);
      if (vis) { tick(); timer = setInterval(tick, 1000); }
    });
  })();

  /* ---------------------------------------------------------
     Lightbox (tap a photo to see it big, swipe / arrows)
     --------------------------------------------------------- */
  var LB = (function () {
    var lb = $('#lb'), img = $('#lbImg'), cap = $('#lbCap'), cnt = $('#lbCount'), fig = $('#lbFig');
    var list = [], idx = 0, lastFocus = null;
    function show() {
      var b = list[idx];
      var thumb = $('img', b);
      var full = b.getAttribute('data-full');
      img.src = thumb.hasAttribute('data-src') ? full : (thumb.getAttribute('src') || full);
      img.alt = thumb.alt || '';
      var f = b.closest('figure'), fc = f && $('figcaption', f);
      cap.textContent = fc ? fc.textContent : (b.getAttribute('data-cap') || '');
      cnt.textContent = list.length > 1 ? (idx + 1) + ' / ' + list.length : '';
      var hi = new Image();
      hi.onload = function () { if (list[idx] === b) img.src = full; };
      hi.src = full;
      [idx + 1, idx - 1].forEach(function (j) {
        var n = list[(j + list.length) % list.length];
        if (n) { var p = new Image(); p.src = n.getAttribute('data-full'); }
      });
    }
    function open(btn) {
      var g = btn.getAttribute('data-group');
      list = $$('.ph[data-group="' + g + '"]').filter(function (b) { return !b.hasAttribute('data-dup'); });
      var full = btn.getAttribute('data-full');
      idx = Math.max(0, list.findIndex(function (b) { return b.getAttribute('data-full') === full; }));
      lastFocus = document.activeElement;
      show();
      var single = list.length < 2;
      $('#lbPrev').style.display = single ? 'none' : '';
      $('#lbNext').style.display = single ? 'none' : '';
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
      root.classList.add('lb-open');
      $('#lbClose').focus({ preventScroll: true });
    }
    function close() {
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
      root.classList.remove('lb-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    function go(d) { if (list.length < 2) return; idx = (idx + d + list.length) % list.length; show(); }
    $('#lbClose').addEventListener('click', close);
    $('#lbPrev').addEventListener('click', function () { go(-1); });
    $('#lbNext').addEventListener('click', function () { go(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === fig) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    });
    var sx = 0, sy = 0;
    lb.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5) close();
    }, { passive: true });
    return { open: open };
  })();

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.ph');
    if (b) { LB.open(b); return; }
    // a little burst of hearts wherever you tap on the page
    if (opened && !e.target.closest('button, a, video, .lb, .pass')) FX.hearts(e.clientX, e.clientY, 5);
  });

  /* ---------------------------------------------------------
     Videos: only one plays at a time, music pauses meanwhile
     --------------------------------------------------------- */
  var vids = $$('video');
  function anyPlaying() { return vids.some(function (v) { return !v.paused && !v.ended; }); }
  vids.forEach(function (v) {
    v.addEventListener('play', function () {
      vids.forEach(function (o) { if (o !== v && !o.paused) o.pause(); });
      Music.duck(true);
    });
    v.addEventListener('pause', function () { setTimeout(function () { if (!anyPlaying()) Music.duck(false); }, 150); });
    v.addEventListener('ended', function () { if (!anyPlaying()) Music.duck(false); });
  });

  /* ---------------------------------------------------------
     Wish cards
     --------------------------------------------------------- */
  $$('.wish').forEach(function (w) {
    w.addEventListener('click', function (e) {
      var on = w.classList.toggle('flipped');
      w.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) FX.hearts(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, 6);
    });
  });

  /* ---------------------------------------------------------
     Cake: tap to blow out the candles
     --------------------------------------------------------- */
  (function () {
    var cake = $('#cake'), done = $('#cakeDone'), tip = $('#cakeTip');
    cake.addEventListener('click', function () {
      if (cake.classList.contains('blown')) {
        cake.classList.remove('blown');
        done.textContent = '';
        tip.textContent = 'tap the cake ✨';
        cake.setAttribute('aria-label', 'Blow out the candles');
        return;
      }
      cake.classList.add('blown');
      cake.setAttribute('aria-label', 'Light the candles again');
      var r = cake.getBoundingClientRect();
      FX.confetti({ x: r.left + r.width / 2, y: r.top + 30, count: 160, up: true, spread: 1.7, power: 1.2 });
      setTimeout(function () { FX.rain(80); }, 400);
      done.innerHTML = 'Yay! 🎉 Your wish is on its way.<br>It\u2019s flying to London with you. ✨';
      tip.textContent = 'tap again to relight 🕯️';
    });
  })();

  /* ---------------------------------------------------------
     Finale
     --------------------------------------------------------- */
  whileVisible($('#finale'));
  $('#againBtn').addEventListener('click', function (e) {
    FX.confetti({ x: e.clientX || window.innerWidth / 2, y: e.clientY || window.innerHeight / 2, count: 180, up: true, spread: 2.2, power: 1.3 });
    setTimeout(function () { FX.rain(110); }, 350);
  });

  /* ---------------------------------------------------------
     Resize handling (debounced)
     --------------------------------------------------------- */
  var rt = null, lastW = window.innerWidth;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      if (window.innerWidth === lastW) return; // ignore iOS toolbar show/hide
      lastW = window.innerWidth;
      masonries.forEach(layoutMasonry);
      setStripSpeed();
    }, 180);
  }, { passive: true });
})();
