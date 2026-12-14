/* Nusco Home — animazioni: parquet che si posa, anelli di crescita, montaggio di capriata e casetta, doghe, metro a nastro. */
(function () {
  'use strict';
  var D = document, root = D.documentElement;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');
  function $(s, c) { return (c || D).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || D).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function vh() { return window.innerHeight; }

  /* ---------- testata, menu, barra di avanzamento ---------- */
  var burger = $('.burger');
  if (burger) burger.addEventListener('click', function () {
    var o = root.classList.toggle('nav-open'); burger.setAttribute('aria-expanded', o);
  });
  $$('.nav a').forEach(function (a) { a.addEventListener('click', function () { root.classList.remove('nav-open'); }); });

  /* ---------- comparsa allo scorrimento e contatori ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); io.unobserve(e.target);
      $$('[data-count]', e.target).concat(e.target.hasAttribute('data-count') ? [e.target] : []).forEach(count);
    });
  }, { threshold: .16, rootMargin: '0px 0px -6% 0px' }) : null;
  $$('.rv,.rings,.planks').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });
  function count(el) {
    if (el._c) return; el._c = 1;
    var to = +el.dataset.count, suf = el.dataset.suf || '', t0 = performance.now(), dur = 1600;
    if (RM) { el.textContent = to + suf; return; }
    (function step(now) {
      var k = ease(clamp((now - t0) / dur, 0, 1));
      el.textContent = Math.round(to * k) + suf;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- anelli di crescita ---------- */
  $$('svg.rings').forEach(function (s) {
    var n = +s.dataset.rings || 20, h = '', seed = +s.dataset.seed || 1;
    for (var i = 1; i <= n; i++) {
      var r = 5 + i * (186 / n), pts = [];
      for (var k = 0; k < 48; k++) {
        var a = k / 48 * 6.2832;
        var rr = r * (1 + .034 * Math.sin(a * 3 + i * .42 + seed) + .02 * Math.sin(a * 7 + i * 1.1)) + (i > 2 ? 2.4 * Math.sin(a * 2 + i * .8 + seed) : 0);
        pts.push((200 + Math.cos(a) * rr * 1.05).toFixed(1) + ',' + (200 + Math.sin(a) * rr * .95).toFixed(1));
      }
      h += '<polygon points="' + pts.join(' ') + '" pathLength="1" style="--i:' + i + '"' + (i % 5 === 0 ? ' class="t"' : '') + '/>';
    }
    s.innerHTML = h;
  });

  /* ---------- parole che si accendono ---------- */
  var words = $$('[data-words]').map(function (el) {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
    return { el: el, w: $$('.w', el), last: -1 };
  });

  /* ---------- racconti fissati, montaggi, scorrimento orizzontale, parallasse ---------- */
  var stories = $$('.story').map(function (sec) {
    return {
      sec: sec, ps: 0,
      caps: $$('.cap', sec).map(function (c) { var a = c.dataset.at.split(','); return { el: c, a: +a[0], b: +a[1] }; }),
      dots: $$('.dots i', sec),
      parts: $$('[data-in]', sec).map(function (p) { var a = p.dataset.in.split(','); return { el: p, a: +a[0], b: +a[1], k: -1 }; })
    };
  });
  var hss = $$('.hs').map(function (sec) { return { sec: sec, pin: $('.pin', sec), track: $('.track', sec), count: $('.count', sec), n: $$('.fam', sec).length, ps: 0, dist: 0 }; });
  function sizeHs() {
    hss.forEach(function (h) {
      if (innerWidth <= 860) { h.sec.style.height = ''; h.dist = 0; h.track.style.transform = ''; return; }
      h.dist = Math.max(0, h.track.scrollWidth - innerWidth);
      h.sec.style.height = (vh() + h.dist) + 'px';
    });
  }
  var pars = $$('[data-par]').map(function (el) { return { el: el, f: +el.dataset.par }; });
  var tapes = $$('.svcs').map(function (el) { return { el: el, out: $('.tape b', el) }; });
  var slats = $$('.slats').map(function (el) {
    var n = innerWidth < 700 ? 16 : 30, h = ''; for (var i = 0; i < n; i++) h += '<i></i>';
    el.innerHTML = h;
    var o = { el: el, it: $$('i', el), mx: -1 };
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); o.mx = (e.clientX - r.left) / r.width; });
    el.addEventListener('pointerleave', function () { o.mx = -1; });
    return o;
  });

  function frame(now) {
    var H = vh(), sy = window.scrollY, max = D.documentElement.scrollHeight - H;
    root.style.setProperty('--sp', max > 0 ? (sy / max).toFixed(4) : 0);
    root.classList.toggle('scrolled', sy > 30);

    stories.forEach(function (s) {
      var r = s.sec.getBoundingClientRect();
      if (r.bottom < -H || r.top > H * 2) return;
      var p = clamp(-r.top / (r.height - H), 0, 1);
      s.ps += (p - s.ps) * (RM ? 1 : .14); if (Math.abs(p - s.ps) < .0004) s.ps = p;
      var ps = s.ps, act = 0;
      s.caps.forEach(function (c, i) { var on = ps >= c.a && ps < c.b; if (on) act = i; c.el.classList.toggle('on', on); });
      s.dots.forEach(function (d, i) { d.classList.toggle('on', i <= act); });
      s.parts.forEach(function (q) {
        var k = ease(clamp((ps - q.a) / (q.b - q.a), 0, 1));
        if (Math.abs(k - q.k) > .002 || (k !== q.k && (k === 0 || k === 1))) { q.k = k; q.el.style.setProperty('--k', k.toFixed(3)); }
      });
    });

    hss.forEach(function (h) {
      if (!h.dist) return;
      var r = h.sec.getBoundingClientRect(), p = clamp(-r.top / (r.height - H), 0, 1);
      h.ps += (p - h.ps) * (RM ? 1 : .12);
      h.track.style.transform = 'translate3d(' + (-h.ps * h.dist).toFixed(1) + 'px,0,0)';
      if (h.count) h.count.textContent = '0' + (Math.min(h.n, Math.floor(h.ps * h.n) + 1)) + ' / 0' + h.n;
    });

    words.forEach(function (w) {
      var r = w.el.getBoundingClientRect();
      var k = Math.round(clamp((H * .86 - r.top) / (r.height + H * .34), 0, 1) * w.w.length);
      if (k === w.last) return; w.last = k;
      w.w.forEach(function (s, i) { s.classList.toggle('on', i < k); });
    });

    if (!RM && innerWidth > 860) pars.forEach(function (q) {
      var r = q.el.getBoundingClientRect(); if (r.bottom < -100 || r.top > H + 100) return;
      q.el.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - H / 2) * -q.f).toFixed(1) + 'px,0)';
    });

    tapes.forEach(function (t) {
      var r = t.el.getBoundingClientRect(), p = clamp((H * .6 - r.top) / r.height, 0, 1);
      t.el.style.setProperty('--tp', p.toFixed(3));
      if (t.out) t.out.textContent = Math.round(p * 500) + ' cm';
    });

    slats.forEach(function (s) {
      var r = s.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return;
      if (!s.t0) s.t0 = now;
      var open = RM ? 1 : clamp((now - s.t0 - 500) / 1700, 0, 1), n = s.it.length;
      s.it.forEach(function (el, i) {
        var x = i / (n - 1), o = 1 - ease(clamp(open * 1.6 - x * .6, 0, 1));
        var d = s.mx < 0 ? 9 : Math.abs(x - s.mx);
        var wave = Math.sin(now / 420 - i * .55) * (s.mx < 0 ? 3 : 14 * Math.exp(-d * d * 30));
        el.style.setProperty('--o', o.toFixed(3)); el.style.setProperty('--y', (RM ? 0 : wave).toFixed(1) + 'px');
      });
    });

    requestAnimationFrame(frame);
  }
  sizeHs(); addEventListener('resize', sizeHs); addEventListener('load', sizeHs);
  requestAnimationFrame(frame);

  /* ---------- pavimento in legno su canvas (apertura e configuratore) ---------- */
  var PAL = {
    rovere: [[201, 160, 110], [166, 122, 76]], iroko: [[181, 127, 64], [136, 90, 42]],
    ake: [[154, 88, 55], [112, 60, 36]], doussie: [[178, 98, 46], [132, 66, 28]], scuro: [[128, 88, 52], [86, 56, 32]]
  };
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function Floor(cv, pat, pal, unit) {
    var g = cv.getContext('2d'), base = D.createElement('canvas'), bg = base.getContext('2d');
    var W = 0, H = 0, dpr = 1, P = [], t0 = 0, done = false, mx = -9999, my = -9999, heat = 0, vis = true, raf = 0, self = this;
    function add(pts) {
      var cx = (pts[0][0] + pts[1][0] + pts[2][0] + pts[3][0]) / 4, cy = (pts[0][1] + pts[1][1] + pts[2][1] + pts[3][1]) / 4, m = 160;
      if (cx < -m || cx > W + m || cy < -m || cy > H + m) return;
      var r = rnd(P.length * 1.37 + cx * .011 + cy * .017), a = PAL[pal][0], b = PAL[pal][1];
      var v = (rnd(P.length * 7.7 + 3) - .5) * 16;
      P.push({ p: pts, cx: cx, cy: cy, r: r, c: 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * r + v) + ',' + Math.round(a[1] + (b[1] - a[1]) * r + v) + ',' + Math.round(a[2] + (b[2] - a[2]) * r + v * .6) + ')', d: 0 });
    }
    function gen() {
      P = []; var u = unit || (W < 700 ? 20 : 30), L = u * 5, x, y, i, j;
      if (pat === 'spina') {
        var c = Math.SQRT1_2, R = function (px, py) { return [W / 2 + (px - py) * c, H / 2 + (px + py) * c]; };
        var na = Math.ceil(H / (2.8 * u)) + 8, nb = Math.ceil(W / (2.8 * L)) + 3;
        for (i = -na; i <= na; i++) for (j = -nb; j <= nb; j++) {
          x = i * u + j * L; y = i * u - j * L;
          add([R(x, y), R(x + L, y), R(x + L, y + u), R(x, y + u)]);
          add([R(x + L, y + u - L), R(x + L, y + u), R(x + L + u, y + u), R(x + L + u, y + u - L)]);
        }
      } else if (pat === 'ungherese') {
        var cw = L * .62, h = u * 1.3;
        for (i = -1; i * cw < W + cw; i++) for (j = -Math.ceil(cw / h) - 1; j * h < H + cw + h; j++) {
          var dir = i % 2 ? 1 : -1, x0 = i * cw, yy = j * h + (dir > 0 ? -cw : 0);
          add([[x0, yy], [x0 + cw, yy + dir * cw], [x0 + cw, yy + dir * cw + h], [x0, yy + h]]);
        }
      } else if (pat === 'correre') {
        for (j = -1; j * u < H + u; j++) for (x = -L + ((j * 7) % 5) * L / 5 - L; x < W + L; x += L * 1.6)
          add([[x, j * u], [x + L * 1.6, j * u], [x + L * 1.6, j * u + u], [x, j * u + u]]);
      } else {
        for (i = -1; i * L < W + L; i++) for (j = -1; j * L < H + L; j++) for (var k = 0; k < 5; k++) {
          if ((i + j) % 2) add([[i * L, j * L + k * u], [i * L + L, j * L + k * u], [i * L + L, j * L + k * u + u], [i * L, j * L + k * u + u]]);
          else add([[i * L + k * u, j * L], [i * L + k * u, j * L + L], [i * L + k * u + u, j * L + L], [i * L + k * u + u, j * L]]);
        }
      }
      P.forEach(function (q) { q.d = (q.cx * .8 + (H - q.cy) * .55) / (W * .8 + H * .55) * 1.5 + q.r * .22; });
    }
    function plank(ctx, q, k, hi) {
      var p = q.p;
      ctx.save();
      if (k < 1) { ctx.globalAlpha = k; var s = 1 + (1 - k) * .3; ctx.translate(q.cx, q.cy - (1 - k) * 26); ctx.scale(s, s); ctx.translate(-q.cx, -q.cy); }
      ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); ctx.lineTo(p[1][0], p[1][1]); ctx.lineTo(p[2][0], p[2][1]); ctx.lineTo(p[3][0], p[3][1]); ctx.closePath();
      ctx.fillStyle = q.c; ctx.fill();
      if (hi > 0) { ctx.fillStyle = 'rgba(255,226,170,' + (hi * .42).toFixed(3) + ')'; ctx.fill(); }
      ctx.strokeStyle = 'rgba(46,24,8,.5)'; ctx.lineWidth = 1.1; ctx.stroke();
      ctx.strokeStyle = 'rgba(52,28,10,.16)'; ctx.lineWidth = 1; ctx.beginPath();
      [.24 + q.r * .14, .52, .8 - q.r * .12].forEach(function (t, n) {
        var ax = p[0][0] + (p[3][0] - p[0][0]) * t, ay = p[0][1] + (p[3][1] - p[0][1]) * t, bx = p[1][0] + (p[2][0] - p[1][0]) * t, by = p[1][1] + (p[2][1] - p[1][1]) * t;
        var f0 = n === 1 ? .08 : q.r * .3, f1 = n === 1 ? .94 : .6 + q.r * .4;
        ctx.moveTo(ax + (bx - ax) * f0, ay + (by - ay) * f0); ctx.lineTo(ax + (bx - ax) * f1, ay + (by - ay) * f1);
      });
      ctx.stroke(); ctx.restore();
    }
    function size() {
      var r = cv.getBoundingClientRect(); if (!r.width) return;
      dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height;
      cv.width = base.width = Math.round(W * dpr); cv.height = base.height = Math.round(H * dpr);
      gen(); restart();
    }
    function restart() { t0 = performance.now(); done = false; kick(); }
    function kick() { if (!raf && vis) raf = requestAnimationFrame(draw); }
    function draw(now) {
      raf = 0;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!done) {
        var t = RM ? 99 : (now - t0) / 1000, all = true;
        g.fillStyle = '#3a2716'; g.fillRect(0, 0, W, H);
        for (var i = 0; i < P.length; i++) { var k = clamp((t - P[i].d) / .5, 0, 1); if (k < 1) all = false; if (k > 0) plank(g, P[i], ease(k), 0); }
        if (all) { done = true; bg.setTransform(dpr, 0, 0, dpr, 0, 0); bg.fillStyle = '#3a2716'; bg.fillRect(0, 0, W, H); P.forEach(function (q) { plank(bg, q, 1, 0); }); }
        kick(); return;
      }
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (heat > .01) {
        for (var j = 0; j < P.length; j++) {
          var dx = P[j].cx - mx, dy = P[j].cy - my, d2 = dx * dx + dy * dy;
          if (d2 < 32000) plank(g, P[j], 1, heat * (1 - d2 / 32000));
        }
        heat *= .965; kick();
      }
    }
    cv.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; heat = 1; kick(); });
    this.move = function (x, y) { mx = x; my = y; heat = 1; kick(); };
    this.set = function (np, nl) { if (np) pat = np; if (nl) pal = nl; gen(); restart(); };
    if (io) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) kick(); }).observe(cv);
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 180); });
    size();
  }
  var hc = $('#floor');
  if (hc) {
    var hf = new Floor(hc, 'spina', 'scuro');
    var hero = hc.parentNode;
    hero.addEventListener('pointermove', function (e) { var r = hc.getBoundingClientRect(); hf.move(e.clientX - r.left, e.clientY - r.top); });
  }
  var cc = $('#posa');
  if (cc) {
    var cf = new Floor(cc, 'spina', 'rovere', 26), names = $('#posa-name');
    $$('.cfg .opts').forEach(function (grp) {
      $$('button', grp).forEach(function (b) {
        b.addEventListener('click', function () {
          $$('button', grp).forEach(function (o) { o.classList.toggle('on', o === b); });
          cf.set(b.dataset.pat, b.dataset.pal);
          if (names) names.textContent = $$('.cfg .opts button.on').map(function (o) { return o.textContent.trim(); }).join(' · ');
        });
      });
    });
  }

  /* ---------- filtri (galleria progetti, modelli di casette) ---------- */
  $$('.filters').forEach(function (f) {
    var box = D.getElementById(f.dataset.for);
    $$('button', f).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', f).forEach(function (o) { o.classList.toggle('on', o === b); });
        var c = b.dataset.f;
        $$('[data-c]', box).forEach(function (el) { el.classList.toggle('hide', c !== '*' && el.dataset.c.split(' ').indexOf(c) < 0); });
      });
    });
  });

  /* ---------- visore delle foto ---------- */
  var lb, lbi, lbc, set = [], cur = 0;
  function show(i) { cur = (i + set.length) % set.length; lbi.src = set[cur].href; lbc.textContent = set[cur].dataset.cap || ''; }
  D.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-lb]'); if (!a) return;
    e.preventDefault();
    if (!lb) {
      lb = D.createElement('div'); lb.className = 'lb';
      lb.innerHTML = '<img alt=""><p></p><button class="x" aria-label="Chiudi">×</button><button class="pv" aria-label="Precedente">‹</button><button class="nx" aria-label="Successiva">›</button>';
      D.body.appendChild(lb); lbi = $('img', lb); lbc = $('p', lb);
      lb.addEventListener('click', function (ev) {
        if (ev.target.classList.contains('pv')) show(cur - 1); else if (ev.target.classList.contains('nx')) show(cur + 1); else if (ev.target !== lbi) lb.classList.remove('on');
      });
    }
    set = $$('a[data-lb="' + a.dataset.lb + '"]').filter(function (x) { return !x.classList.contains('hide'); });
    show(set.indexOf(a)); lb.classList.add('on');
  });
  D.addEventListener('keydown', function (e) {
    if (!lb || !lb.classList.contains('on')) return;
    if (e.key === 'Escape') lb.classList.remove('on'); if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1);
  });

  /* ---------- scheda dei modelli di casette ---------- */
  var md = $('dialog.md');
  if (md) {
    $$('.mcard').forEach(function (c) {
      c.addEventListener('click', function () {
        $('.md-b', md).innerHTML = $('template', c).innerHTML;
        var big = $('.md-i img', md);
        $$('.th img', md).forEach(function (t) { t.addEventListener('click', function () { big.src = t.src; $$('.th img', md).forEach(function (o) { o.classList.toggle('on', o === t); }); }); });
        md.showModal ? md.showModal() : md.setAttribute('open', '');
      });
    });
    md.addEventListener('click', function (e) { if (e.target === md || e.target.classList.contains('md-x')) md.close(); });
  }

  /* ---------- orari: oggi e aperto adesso ---------- */
  var hrs = $('.hours');
  if (hrs) {
    var now = new Date(), day = now.getDay(), min = now.getHours() * 60 + now.getMinutes(), open = false;
    $$('tr', hrs).forEach(function (tr) {
      if (+tr.dataset.d !== day) return;
      tr.classList.add('today');
      var m = (tr.dataset.h || '').split('-'); if (m.length === 2) open = min >= +m[0] && min < +m[1];
    });
    var pill = $('.open'); if (pill) { pill.classList.toggle('yes', open); pill.textContent = open ? 'Aperto adesso' : 'Chiuso adesso'; }
  }

  /* ---------- modulo: apre il programma di posta ---------- */
  var form = $('form.f');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), body = 'Nome: ' + f.get('nome') + '\nTelefono: ' + f.get('telefono') + '\nInteresse: ' + f.get('interesse') + '\n\n' + f.get('messaggio');
    location.href = 'mailto:' + form.dataset.to + '?subject=' + encodeURIComponent('Richiesta dal sito — ' + f.get('interesse')) + '&body=' + encodeURIComponent(body);
    $('.okmsg', form).classList.add('on');
  });
})();
