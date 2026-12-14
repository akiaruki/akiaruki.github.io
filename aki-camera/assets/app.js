// Aki Cam landing page. No framework: small modules, each started only when its section is near.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
const idle = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 200));

function near(el, fn, margin = '400px') {
  if (!el) return;
  if (!('IntersectionObserver' in window)) { fn(); return; }
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: margin });
  io.observe(el);
}
function watch(el, fn) {          // fn(visible) whenever the element enters or leaves the viewport, or the tab hides
  let on = false, seen = false;
  const set = () => { const v = seen && !document.hidden; if (v !== on) { on = v; fn(v); } };
  new IntersectionObserver((es) => { seen = es[0].isIntersecting; set(); }).observe(el);
  document.addEventListener('visibilitychange', set);
}
function press(group, btn) { $$('button', group).forEach((b) => b.setAttribute('aria-pressed', String(b === btn))); }
function imageReady(img) {
  if (img.complete && img.naturalWidth) return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
  return new Promise((res, rej) => { img.addEventListener('load', res, { once: true }); img.addEventListener('error', rej, { once: true }); });
}
function loadImage(src, srcset, sizes) { const i = new Image(); i.decoding = 'async'; if (srcset) { i.sizes = sizes || '100vw'; i.srcset = srcset; } i.src = src; return imageReady(i).then(() => i); }
function webgl2() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }

/* ---------- reveal ---------- */
(() => {
  const els = $$('[data-reveal]');
  if (reduced || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach((e) => io.observe(e));
})();

/* ---------- header: mark the section in view ---------- */
(() => {
  const links = $$('.top nav a'); if (!links.length || !('IntersectionObserver' in window)) return;
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const seen = new Set();
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) seen.add(e.target.id); else seen.delete(e.target.id); });
    let cur = null; for (const id of map.keys()) if (seen.has(id)) cur = id;      // the last one in page order that crosses the middle
    links.forEach((a) => { if (a === map.get(cur)) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }, { rootMargin: '-45% 0px -45% 0px' });
  for (const id of map.keys()) { const s = document.getElementById(id); if (s) io.observe(s); }
})();

/* ---------- the 3D stage (WebGL, loaded after first paint; still posters without it) ---------- */
(() => {
  const canvas = $('#stage'); if (!canvas || reduced) return;
  const conn = navigator.connection;
  if (conn && conn.saveData) return;
  const start = () => idle(() => {
    if (!webgl2()) return;
    import('./stage.js?v=20261214r').then((m) => m.initStage({
      canvas, root,
      slots: [
        { el: $('[data-slot="hero"]'), screens: [0, 1, 2, 3], yaw: -0.34, pitch: 0.07, roll: -0.035, sway: 0, cards: 'hero', caption: $('#hero-cap') },
        { el: $('[data-slot="astro"]'), screens: [1], yaw: 0.36, pitch: 0.06, roll: 0.03, sway: -0.5, section: $('#update'), stars: true },
        { el: $('[data-slot="get"]'), screens: [3, 0, 2, 1], yaw: 0, pitch: -0.42, roll: 0, sway: 0.5, cards: 'get' },
      ].filter((s) => s.el),
    })).catch(() => root.classList.remove('gl'));
  });
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
})();

/* ---------- pointer tilt for framed pictures ---------- */
if (finePointer && !reduced) {
  $$('.tilt').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.classList.add('live');
      el.style.setProperty('--ry', (x * 5).toFixed(2) + 'deg'); el.style.setProperty('--rx', (-y * 4).toFixed(2) + 'deg');
    });
    el.addEventListener('pointerleave', () => { el.classList.remove('live'); el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); });
  });
}

/* ---------- Looks viewfinder ---------- */
(() => {
  const finder = $('#finder'); if (!finder) return;
  const base = $('.base', finder), next = $('.next', finder), wipe = $('.wipe', finder);
  const col = $('#look-col'), name = $('#look-name'), desc = $('#look-desc');
  const list = $('#look-list'), tabs = $('#look-tabs');
  let token = 0, anim = null;
  function show(btn) {
    const src = btn.dataset.src, my = ++token;
    press(list, btn);
    col.textContent = btn.dataset.col; name.textContent = btn.dataset.name; desc.textContent = btn.dataset.desc;
    base.alt = btn.dataset.alt;
    loadImage(src).then(() => {
      if (my !== token) return;
      if (anim) { anim.forEach((a) => a.cancel()); anim = null; }
      if (reduced || !next.animate) { base.src = src; return; }
      next.src = src;
      const o = { duration: 620, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' };
      const a1 = next.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], o);
      const a2 = wipe.animate([{ left: '0%', opacity: 1 }, { left: '100%', opacity: 1, offset: .96 }, { left: '100%', opacity: 0 }], o);
      anim = [a1, a2];
      a1.finished.then(() => { if (my !== token) return; base.src = src; return imageReady(base); }).then(() => { if (my === token && anim) { anim.forEach((a) => a.cancel()); anim = null; } }).catch(() => {});
    }).catch(() => {});
  }
  list.addEventListener('click', (e) => { const b = e.target.closest('button.look'); if (b) show(b); });
  if (finePointer) list.addEventListener('pointerover', (e) => { const b = e.target.closest('button.look'); if (b && !b.dataset.warm) { b.dataset.warm = 1; new Image().src = b.dataset.src; } });
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    press(tabs, b);
    $$('.look-group', list).forEach((g) => { g.hidden = g.dataset.col !== b.dataset.col; });
    if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
  });
})();

/* ---------- rails: pictures on a 3D arc ---------- */
$$('.rail').forEach((rail) => {
  const figs = $$('figure', rail); if (!figs.length) return;
  const nav = $(`.rail-nav[data-for="${rail.id}"]`), prev = nav && $('[data-dir="prev"]', nav), next = nav && $('[data-dir="next"]', nav);
  const step = () => figs[0].getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap || 20);
  const ends = () => { if (!nav) return; const max = rail.scrollWidth - rail.clientWidth; prev.disabled = rail.scrollLeft < 8; next.disabled = rail.scrollLeft > max - 8; };
  if (nav) nav.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) rail.scrollBy({ left: step() * (b.dataset.dir === 'next' ? 1 : -1), behavior: reduced ? 'auto' : 'smooth' }); });
  // wide screens open on the third picture, so the arc is full on both sides
  const first = figs[rail.clientWidth > 900 ? 2 : 0];
  const prevBehavior = rail.style.scrollBehavior; rail.style.scrollBehavior = 'auto';
  rail.scrollLeft = first.offsetLeft - (rail.clientWidth - first.offsetWidth) / 2;
  rail.style.scrollBehavior = prevBehavior;
  ends();
  if (reduced) { rail.addEventListener('scroll', ends, { passive: true }); return; }
  let raf = 0, active = false;
  function paint() {
    raf = 0; ends();
    const w = figs[0].offsetWidth, mid = rail.scrollLeft + rail.clientWidth / 2, half = rail.clientWidth / 2 + w;
    for (const f of figs) {
      const c = f.offsetLeft + w / 2 - mid;
      if (Math.abs(c) > half + 200) continue;
      const d = Math.max(-3, Math.min(3, c / w)), a = Math.abs(d);
      f.style.transform = `perspective(1300px) translate3d(0,${(-18 * Math.max(0, 1 - a)).toFixed(1)}px,${(-70 * Math.min(a, 2)).toFixed(1)}px) rotateY(${(-d * 13).toFixed(2)}deg)`;
      f.style.zIndex = String(10 - Math.round(a * 2));
      f.style.opacity = (1 - Math.min(.55, Math.max(0, a - .5) * .3)).toFixed(2);
      const cap = f.querySelector('figcaption'); if (cap) cap.style.opacity = (1 - Math.min(1, a * .8)).toFixed(2);
    }
  }
  const req = () => { if (!raf && active) raf = requestAnimationFrame(paint); };
  rail.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req, { passive: true });
  watch(rail, (v) => { active = v; req(); });
});

/* ---------- camcorder ---------- */
near($('#vhs'), () => {
  const box = $('#vhs'), hud = $('.hud', box), img = $('img', box), sets = $('#sets'), tc = $('.tc', hud), date = $('.br', hud);
  const now = new Date(), MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], p2 = (n) => String(n).padStart(2, '0');
  const DATES = {
    mon: `${MON[now.getMonth()]} ${now.getDate()} ${now.getFullYear()}`,
    dotted: `${now.getFullYear()}.${p2(now.getMonth() + 1)}.${p2(now.getDate())}`,
    time: `${p2(now.getHours())}:${p2(now.getMinutes())}:${p2(now.getSeconds())}`,
    film: `’${p2(now.getFullYear() % 100)} ${p2(now.getMonth() + 1)} ${p2(now.getDate())}`,
  };
  date.textContent = DATES[hud.dataset.date || 'mon'];
  let secs = 0, tick = 0;
  watch(box, (v) => {
    box.classList.toggle('run', v && !reduced);        // the REC light and the grain move only while in view
    clearInterval(tick);
    if (v && !reduced) tick = setInterval(() => { secs++; tc.textContent = `${Math.floor(secs / 3600)}:${p2(Math.floor(secs / 60) % 60)}:${p2(secs % 60)}`; }, 1000);
  });
  // Each set is a prepared still in two sizes; the chosen one is decoded before it is shown.
  let token = 0;
  sets.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    press(sets, b); const my = ++token, base = b.dataset.img;
    const src = `${base}-960.webp`, srcset = `${base}-640.webp 640w, ${base}-960.webp 960w`;
    loadImage(src, srcset, img.sizes).then(() => {
      if (my !== token) return;
      hud.dataset.font = b.dataset.font; hud.dataset.tone = b.dataset.tone || ''; date.textContent = DATES[b.dataset.date];
      img.srcset = srcset; img.src = src; img.alt = b.dataset.alt;
    }).catch(() => {});
  });
});

/* ---------- date stamp ---------- */
(() => {
  const stamp = $('#stamp'), opts = $('#stamp-opts'); if (!stamp || !opts) return;
  const now = new Date(), p2 = (n) => String(n).padStart(2, '0');
  stamp.textContent = `’${p2(now.getFullYear() % 100)} ${p2(now.getMonth() + 1)} ${p2(now.getDate())}`;
  opts.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    press(b.parentElement, b); stamp.dataset[b.dataset.k] = b.dataset.v;
  });
})();

/* ---------- lens effects ---------- */
near($('#lens-fx-wrap'), () => {
  const box = $('#lens-fx-wrap'), top = $('.fx-top', box), ui = $('#lens-chips'), sub = $('#lens-sub'), label = $('#lens-name');
  const pressed = (g) => $('button[aria-pressed="true"]', g);
  let token = 0, fade = null;
  // Each effect is a prepared picture laid over the photograph and faded in. "None" shows the photograph alone.
  function show(base) {
    const my = ++token;
    if (fade) { fade.cancel(); fade = null; }
    if (!base) { top.style.opacity = 0; return; }
    const src = `${base}-840.webp`, srcset = `${base}-420.webp 420w, ${base}-840.webp 840w`;
    loadImage(src, srcset, top.sizes).then(() => {
      if (my !== token) return;
      top.srcset = srcset; top.src = src;
      return imageReady(top).then(() => {
        if (my !== token) return;
        top.style.opacity = 1;
        if (!reduced && top.animate) fade = top.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' });
      });
    }).catch(() => {});
  }
  const chosen = () => { const b = pressed(ui); return b.dataset.mode === 'fish' ? pressed(sub).dataset.img : b.dataset.img; };
  let started = false;
  watch(box, (v) => { if (v && !started) { started = true; show(chosen()); } });
  ui.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    press(ui, b);
    sub.hidden = b.dataset.mode !== 'fish';
    label.innerHTML = ''; const st = document.createElement('b'); st.textContent = b.dataset.name; label.append(st, ' ' + b.dataset.desc);
    started = true; show(chosen());
  });
  sub.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; press(sub, b); show(chosen()); });
});

/* ---------- manual controls ---------- */
near($('#pro-card'), async () => {
  const card = $('#pro-card'), stack = $('.pro-stack', card), img = $('img', stack), histo = $('.histo', card), level = $('.level', card);
  const wbCast = $('[data-cast="wb"]', stack), tintCast = $('[data-cast="tint"]', stack);
  const tabs = $('.pro-tabs', card), read = $('#pro-read'), dial = $('#pro-dial'), reset = $('#pro-reset');
  const sig = (n) => { const d = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.round(n / d) * d; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const P = {
    iso: { name: 'ISO', auto: 151, val: (t) => sig(32 * Math.pow(2, t * 6.64)), fmt: (v) => String(v) },
    s: { name: 'S', auto: 551, val: (t) => sig(8000 * Math.pow(2, -t * 11)), fmt: (v) => '1/' + v },
    wb: { name: 'WB', auto: 415, val: (t) => Math.round((2500 + t * 6500) / 50) * 50, fmt: (v) => v + 'K' },
    tint: { name: 'TINT', auto: 540, val: (t) => Math.round(-50 + t * 100), fmt: (v) => (v > 0 ? '+' : '') + v },
    focus: { name: 'FOCUS', auto: 620, val: (t) => Math.round(t * 100), fmt: (v) => String(v) },
  };
  const state = {}; for (const k in P) state[k] = P[k].auto;
  let cur = 'iso';
  const value = (k) => P[k].val(state[k] / 1000);

  // The picture is eight prepared frames of one photograph, from darkest to brightest. STOPS is each frame's
  // exposure in stops from Auto (frame 5, the one in the page). Two neighbors are cross-faded for the values between.
  // White balance and tint are a color wash over the frames; focus softens the whole stack.
  const STOPS = [-4.64, -3, -2, -1, 0, 1, 2, 3.17], AUTO = 4;
  const WASH = { warm: '#ffe2c0', cool: '#c0e2ff', green: '#e7ffe7', magenta: '#ffe6ff' }, LIFT = { wb: .38, green: .31 };
  const frames = STOPS.map(() => null); frames[AUTO] = img;
  let asked = false;
  function loadFrames() {
    if (asked) return; asked = true;
    const first = $('.cast', stack);
    STOPS.forEach((_, i) => {
      if (i === AUTO) return;
      const f = document.createElement('img'), base = `assets/img/manual-${i + 1}`;
      f.alt = ''; f.setAttribute('aria-hidden', 'true'); f.decoding = 'async'; f.width = 840; f.height = 1120; f.style.visibility = 'hidden';
      f.sizes = img.sizes; f.srcset = `${base}-420.webp 420w, ${base}-840.webp 840w`; f.src = `${base}-840.webp`;
      stack.insertBefore(f, i < AUTO ? img : first);                        // brighter frames sit above darker ones
      imageReady(f).then(() => { frames[i] = f; paint(); }).catch(() => {});
    });
  }
  function look() {
    const k = clamp((value('wb') - 5200) / 3800, -1, 1), tn = value('tint') - 4;
    const green = tn < 0 ? Math.min(1, -tn / 54) : 0, magenta = tn > 0 ? Math.min(1, tn / 46) : 0;
    const lo = STOPS[0], hi = STOPS[STOPS.length - 1];
    const ev = clamp(clamp(Math.log2(value('iso') / 64) + Math.log2(120 / value('s')), lo, hi) + LIFT.wb * Math.abs(k) + LIFT.green * green, lo, hi);
    let i = 0; while (i < STOPS.length - 2 && ev >= STOPS[i + 1]) i++;
    let t = (ev - STOPS[i]) / (STOPS[i + 1] - STOPS[i]);
    if (!frames[i] || (t > 0 && !frames[i + 1])) { i = AUTO; t = 0; }       // frames still loading: stay on the Auto frame
    return { i, t, wb: k > 0 ? 'warm' : 'cool', wbAmt: Math.abs(k), tint: green ? 'green' : 'magenta', tintAmt: green || magenta, soft: Math.abs(value('focus') - 62) / 62 };
  }
  const hc = document.createElement('canvas'); hc.width = 60; hc.height = 80;
  const hx = hc.getContext('2d', { willReadFrequently: true });
  function drawHisto(g) {                                                    // read from the same layers the picture shows
    let pix;
    try {
      hx.globalCompositeOperation = 'source-over'; hx.globalAlpha = 1; hx.drawImage(frames[g.i], 0, 0, 60, 80);
      if (g.t > 0) { hx.globalAlpha = g.t; hx.drawImage(frames[g.i + 1], 0, 0, 60, 80); }
      hx.globalCompositeOperation = 'multiply';
      if (g.wbAmt) { hx.globalAlpha = g.wbAmt; hx.fillStyle = WASH[g.wb]; hx.fillRect(0, 0, 60, 80); }
      if (g.tintAmt) { hx.globalAlpha = g.tintAmt; hx.fillStyle = WASH[g.tint]; hx.fillRect(0, 0, 60, 80); }
      pix = hx.getImageData(0, 0, 60, 80).data;
    } catch (e) { return; }
    const bins = new Float32Array(64);
    for (let i = 0; i < pix.length; i += 4) bins[Math.min(63, Math.floor((.299 * pix[i] + .587 * pix[i + 1] + .114 * pix[i + 2]) / 255 * 64))]++;
    let max = 0; for (let i = 1; i < 63; i++) max = Math.max(max, bins[i]); max = Math.max(max, bins[0] * .35, bins[63] * .35, 1);
    const c = histo.getContext('2d'), w = histo.width, h = histo.height, pad = 12;
    c.clearRect(0, 0, w, h); c.beginPath(); c.moveTo(pad, h - pad);
    for (let i = 0; i < 64; i++) c.lineTo(pad + (i / 63) * (w - pad * 2), h - pad - Math.min(1, bins[i] / max) * (h - pad * 2));
    c.lineTo(w - pad, h - pad); c.closePath(); c.fillStyle = 'rgba(255,255,255,.86)'; c.fill();
  }
  function paint() {
    const g = look();
    frames.forEach((f, j) => { if (!f) return; const o = j === g.i ? 1 : j === g.i + 1 ? g.t : 0; f.style.opacity = o; f.style.visibility = o ? '' : 'hidden'; });
    wbCast.style.background = WASH[g.wb]; wbCast.style.opacity = g.wbAmt.toFixed(3);
    tintCast.style.background = WASH[g.tint]; tintCast.style.opacity = g.tintAmt.toFixed(3);
    const w = card.clientWidth || 1, px = w * (Math.pow(32, g.soft) - 1) / 1550;
    stack.style.filter = px > .05 ? `blur(${px.toFixed(2)}px)` : '';
    stack.style.transform = px > .05 ? `scale(${(1 + 6 * px / w).toFixed(4)})` : '';   // keeps the soft edge outside the frame
    drawHisto(g);
    for (const b of $$('button', tabs)) {
      const k = b.dataset.k, a = state[k] === P[k].auto, sp = b.lastElementChild; sp.textContent = '';
      if (a) { const i = document.createElement('i'); i.className = 'a'; i.textContent = 'A '; sp.append(i); }
      sp.append(P[k].fmt(value(k)));
    }
    const a = state[cur] === P[cur].auto;
    read.textContent = `${P[cur].name} ${a ? 'AUTO ' : ''}${P[cur].fmt(value(cur))}`;
    dial.setAttribute('aria-valuetext', P[cur].fmt(value(cur)));
  }
  await imageReady(img).catch(() => {});
  ['pointerenter', 'focusin', 'touchstart'].forEach((t) => card.addEventListener(t, loadFrames, { once: true, passive: true }));
  tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; press(tabs, b); cur = b.dataset.k; dial.value = state[cur]; dial.setAttribute('aria-label', b.dataset.label); paint(); });
  dial.addEventListener('input', () => { loadFrames(); let v = +dial.value; if (Math.abs(v - P[cur].auto) < 14) v = P[cur].auto; state[cur] = v; paint(); });
  reset.addEventListener('click', () => { for (const k in P) state[k] = P[k].auto; dial.value = state[cur]; paint(); });
  dial.value = state[cur]; paint();
  window.addEventListener('resize', paint, { passive: true });
  if (finePointer && !reduced) {
    card.addEventListener('pointermove', (e) => { const r = card.getBoundingClientRect(); const d = ((e.clientX - r.left) / r.width - .5) * 7; level.style.transform = `rotate(${d.toFixed(2)}deg)`; level.classList.toggle('ok', Math.abs(d) < .5); });
    card.addEventListener('pointerleave', () => { level.style.transform = ''; level.classList.add('ok'); });
  }
});
