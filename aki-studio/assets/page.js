(() => {
'use strict';
// Aki Studio's page. Every demo moves between finished pictures: a value on the dial only decides which two are shown.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width: 760px)'), saver = !!(navigator.connection && navigator.connection.saveData);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const press = (group, on) => $$('button', group).forEach((b) => { if (b.hasAttribute('aria-pressed') && !b.hasAttribute('data-date')) b.setAttribute('aria-pressed', String(b === on)); });
const data = JSON.parse($('#ed-data').textContent), lines = JSON.parse($('#curve-data').textContent);
const near = (el, fn, m = '500px') => { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: m }); io.observe(el); };
const seen = (el, fn) => new IntersectionObserver((es) => fn(es[es.length - 1].isIntersecting)).observe(el);

/* the film on the first screen, in pieces of one second (a server that has to look for a large file sends nothing of it for half a minute) */
(() => {
  const box = $('.cine'), film = box && $('video', box), hold = box && $('.cine-hold', box); if (!film || saver) return;
  const base = film.dataset.film, PIECES = 28, KIND = 'video/mp4; codecs="avc1.64002a"', MS = window.ManagedMediaSource || window.MediaSource;
  let held = calm.matches, inView = true;
  const say = () => { hold.classList.toggle('held', held); hold.setAttribute('aria-label', held ? hold.dataset.play : hold.dataset.pause); };
  const go = () => { if (!held && inView && !document.hidden) { const p = film.play(); if (p) p.catch(() => {}); } else film.pause(); };
  const whole = () => { film.src = base + 'aki-studio.mp4'; film.loop = true; film.load(); go(); };
  const pieces = async () => {
    const ms = new MS(); film.disableRemotePlayback = true; film.src = URL.createObjectURL(ms);
    await new Promise((ok) => ms.addEventListener('sourceopen', ok, { once: true })); URL.revokeObjectURL(film.src);
    const sb = ms.addSourceBuffer(KIND), got = [], name = (i) => (i ? String(i - 1).padStart(2, '0') + '.m4s' : 'init.mp4');
    const load = async (i) => { for (let t = 0; ; t++) { try { const r = await fetch(base + 'wide/' + name(i)); if (!r.ok) throw new Error(r.status); return await r.arrayBuffer(); } catch (e) { if (t > 2) throw e; await new Promise((ok) => setTimeout(ok, 400 * (t + 1))); } } };
    const ask = (i) => { if (i <= PIECES && !got[i]) { got[i] = load(i); got[i].catch(() => {}); } };
    for (let i = 0; i <= PIECES; i++) {
      for (let k = i; k < i + 5; k++) ask(k);
      const part = await got[i]; sb.appendBuffer(part); await new Promise((ok, no) => { sb.addEventListener('updateend', ok, { once: true }); sb.addEventListener('error', no, { once: true }); }); got[i] = 1; if (i === 1) go();
    }
    if (ms.readyState === 'open') ms.endOfStream();
  };
  film.addEventListener('ended', () => { if (film.buffered.length && film.buffered.start(0) < .1) { film.currentTime = 0; go(); } else whole(); });
  hold.hidden = false; say(); hold.addEventListener('click', () => { held = !held; if (!held && !film.currentSrc) start(); say(); go(); });
  let begun = false; const start = () => { if (begun) return; begun = true; if (MS && MS.isTypeSupported(KIND)) pieces().catch(whole); else whole(); };
  seen(box, (v) => { inView = v; go(); }); document.addEventListener('visibilitychange', go); if (!held) start();
})();

/* header and reveal */
const nav = $('.top'), menu = $('.menu'), ed = $('.ed');
const open = (v) => { nav.classList.toggle('open', v); menu.setAttribute('aria-expanded', String(v)); };
menu.onclick = () => open(!nav.classList.contains('open'));
document.addEventListener('click', (e) => { if (!menu.contains(e.target)) open(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { open(false); menu.focus(); } });
{
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .06 });
  $$('[data-reveal]').forEach((e) => calm.matches ? e.classList.add('in') : io.observe(e));
  const links = new Map($$('.top nav a').map((a) => [a.getAttribute('href').slice(1), a])), io2 = new IntersectionObserver((es) => es.forEach((e) => { const a = links.get(e.target.id); if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }), { rootMargin: '-45% 0px -50% 0px' });
  for (const id of links.keys()) { const s = document.getElementById(id); if (s) io2.observe(s); }
}

/* A stack of finished pictures. show(1.4) shows the second fully and lays the third over it at 40%. */
class Stack {
  constructor(el, cls = '') { this.el = el; this.cls = cls; this.sets = new Map(); this.key = null; this.at = 0; }
  load(key, urls) {
    if (!this.sets.has(key)) {
      const imgs = urls.map((u) => { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.src = u; return i; });
      this.sets.set(key, { imgs, ready: Promise.all(imgs.map((i) => i.decode().then(() => { i.ok = true; if (this.key === key) this.draw(); }).catch(() => {}))) });
    }
    return this.sets.get(key);
  }
  use(key, urls, at) {
    const set = this.load(key, urls), first = set.imgs[Math.round(at)] || set.imgs[0];
    return first.decode().catch(() => {}).then(() => { first.ok = true; this.key = key; this.at = at; const old = [...this.el.children]; this.el.append(...set.imgs); this.draw(); requestAnimationFrame(() => old.forEach((o) => { if (!set.imgs.includes(o)) o.remove(); })); });
  }
  show(at) { this.at = at; this.draw(); }
  draw() {
    const set = this.sets.get(this.key); if (!set) return;
    let i = Math.floor(this.at), f = this.at - i; const { imgs } = set, last = imgs.length - 1; if (i >= last) { i = last; f = 0; }
    if (!imgs[i]) return;
    if (!imgs[i].ok || (f && !imgs[i + 1].ok)) { let b = -1; imgs.forEach((m, k) => { if (m.ok && (b < 0 || Math.abs(k - this.at) < Math.abs(b - this.at))) b = k; }); if (b < 0) return; i = b; f = 0; }
    imgs.forEach((m, k) => { m.style.opacity = k === i ? 1 : k === i + 1 && f ? f : 0; });
  }
}
/* Drag anywhere on a picture: right is more. Up and down still scrolls the page. */
function drag(el, start, move, end) {
  let id = null, x0 = 0, held = false;
  el.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('a,button,input,summary')) return; id = e.pointerId; x0 = e.clientX; held = false; });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return; const dx = e.clientX - x0;
    if (!held) { if (Math.abs(dx) < 5) return; held = true; x0 = e.clientX; try { el.setPointerCapture(id); } catch (_) { /* gone */ } start(); return; }
    move(dx);
  });
  const stop = (e) => { if (e.pointerId !== id) return; id = null; if (held) end && end(); held = false; };
  el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop);
}

/* ---------- opening ---------- */
(() => {
  const S = data.scenes, bg = new Stack($('.ed-photo')), shot = new Stack($('.phone.live .shot')), phone = $('.phone.live'), ui = $('.ui', phone), box = $('.shot', phone);
  const ruler = $('.ruler'), input = $('input', ruler), stops = $('.stops'), read = $('.ed-read'), pdial = $('.pdial'), strip = $('.pstrip>div'), picks = $$('.ed-pick button');
  let n = 0, v = 4, auto = !calm.matches && !saver, visible = true, raf = 0, t0 = 0, ticket = 0, glide = 0, loaded = false;
  const files = (s, sm) => (s.files || Array.from({ length: s.kind === 'strip' ? s.names.length : 5 }, (_, i) => `open/${s.key}-${i}`)).map((f) => data.base + f + (sm ? '-sm' : '') + '.webp');
  const count = (s) => s.kind === 'strip' ? s.names.length : 5, part = (s, x) => s.kind === 'strip' ? x / (count(s) - 1) : (x - s.min) / (s.max - s.min);
  const text = (s, x) => { const r = s.ev ? x.toFixed(2) : String(Math.round(x)); return (Number(r) > 0 ? '+' : '') + (Number(r) === 0 ? '0' : r); };
  function paint() {
    const s = S[n], p = clamp(part(s, v)), at = p * (count(s) - 1);
    bg.show(at); shot.show(at);
    ruler.style.setProperty('--p', p); input.value = Math.round(p * 1000);
    let label, value;
    if (s.kind === 'strip') {
      const k = Math.round(at); label = s.names[k]; value = s.key === 'flower' ? '100' : '';
      strip.style.setProperty('--k', at.toFixed(3)); [...strip.children].forEach((f, i) => f.classList.toggle('on', i === k)); [...stops.children].forEach((f, i) => f.classList.toggle('on', i === k));
      pdial.style.setProperty('--p', .667); pdial.style.setProperty('--d', .667);
    } else {
      label = s.label; value = text(s, v); const q = (v / s.full + 1) / 2;
      pdial.style.setProperty('--p', q); pdial.style.setProperty('--d', .5);
    }
    for (const b of [read, $('p', pdial)]) { b.children[0].textContent = label; b.children[1].textContent = value; }
    input.setAttribute('aria-valuetext', label + ' ' + value);
  }
  async function scene(i, by) {
    const my = ++ticket, s = S[i], start = s.start; cancelAnimationFrame(glide); if (by) auto = false;
    const pic = files(s, small.matches), mini = files(s, true), screen = new Image(); screen.src = data.ui + s.ui + '.webp';
    await Promise.all([bg.load(s.key, pic).imgs[Math.round(part(s, start) * (count(s) - 1))].decode().catch(() => {}), screen.decode().catch(() => {})]);
    if (my !== ticket) return;
    n = i; v = start; t0 = performance.now(); ed.dataset.scene = i; ed.dataset.kind = s.kind; press($('.ed-pick'), picks[i]);
    const at = part(s, v) * (count(s) - 1);
    await Promise.all([bg.use(s.key, pic, at), shot.use(s.key, mini, at)]); if (my !== ticket) return;
    ui.src = screen.src; const [x, y, w, h] = s.rect; Object.assign(box.style, { left: x / 12.06 + '%', top: y / 26.22 + '%', width: w / 12.06 + '%', height: h / 26.22 + '%' });
    ruler.style.setProperty('--d', s.kind === 'strip' ? 0 : .5);
    stops.replaceChildren(...(s.kind === 'strip' ? (s.short || s.names).map((name, k, a) => { const e = document.createElement('span'); e.textContent = name; e.style.left = k / (a.length - 1) * 100 + '%'; return e; }) : []));
    strip.replaceChildren(...(s.kind === 'strip' ? s.names.map((name, k, a) => { const f = document.createElement('figure'), i2 = document.createElement('i'), c = document.createElement('span'); i2.style.cssText = s.tiles ? `background:url(${data.base + s.tiles}) ${k / (a.length - 1) * 100}% 0/${a.length * 100}% 100%` : `background-image:url(/aki-studio/assets/fx/${s.art[k]}.svg)`; c.textContent = s.short ? s.short[k] : name; f.append(i2, c); return f; }) : []));
    if (!calm.matches && box.animate) phone.animate([{ filter: 'brightness(1.5)' }, { filter: 'none' }], { duration: 520, easing: 'ease-out' });
    paint(); loaded = true; run();
  }
  function settle() { // a strip rests on a Look, never between two
    const s = S[n]; if (s.kind !== 'strip') return; const from = v, to = Math.round(v), t = performance.now(); if (calm.matches) { v = to; paint(); return; }
    const go = (now) => { const u = clamp((now - t) / 260), k = 1 - (1 - u) ** 3; v = from + (to - from) * k; paint(); if (u < 1) glide = requestAnimationFrame(go); }; glide = requestAnimationFrame(go);
  }
  let v0 = 0;
  const take = () => { auto = false; cancelAnimationFrame(glide); v0 = v; ed.classList.add('held'); };
  drag(ed, take, (dx) => { const s = S[n], span = ruler.clientWidth * (small.matches ? 1.1 : .8), a = s.kind === 'strip' ? 0 : s.min, b = s.kind === 'strip' ? count(s) - 1 : s.max; v = clamp(v0 + dx / span * (b - a), a, b); paint(); }, () => { ed.classList.remove('held'); settle(); });
  input.addEventListener('input', () => { auto = false; const s = S[n], p = input.value / 1000; v = s.kind === 'strip' ? p * (count(s) - 1) : s.min + p * (s.max - s.min); paint(); });
  input.addEventListener('keydown', (e) => { const s = S[n], d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); auto = false; v = s.kind === 'strip' ? clamp(Math.round(v) + d, 0, count(s) - 1) : clamp(v + d * (s.max - s.min) / 24, s.min, s.max); paint(); });
  input.addEventListener('change', settle);
  picks.forEach((b, i) => { b.onclick = () => scene(i, true); });
  // Until someone takes over, the page plays: it turns the dial, then moves on to the next photograph.
  const ease = (u) => u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
  function step(now) {
    raf = 0; if (!auto || !visible || document.hidden || !loaded) return; const s = S[n], t = (now - t0) / 1000;
    if (s.kind === 'strip') {
      const order = s.key === 'flower' ? [4, 5, 6, 7, 6, 3, 2, 1] : [4, 5, 6, 7, 3, 2, 1, 0], k = Math.floor(t / 1.5), u = clamp((t - k * 1.5 - .75) / .75);
      if (k >= order.length - 1) { scene((n + 1) % S.length); return; } v = order[k] + (order[k + 1] - order[k]) * ease(u);
    } else { const path = [s.start, s.max * .92, s.min * .92, s.start], k = Math.floor(t / 2.4), u = clamp((t - k * 2.4) / 2.1); if (k >= 3) { scene((n + 1) % S.length); return; } v = path[k] + (path[k + 1] - path[k]) * ease(u); }
    paint(); if (t > 4 && !bg.sets.has(S[(n + 1) % S.length].key)) bg.load(S[(n + 1) % S.length].key, files(S[(n + 1) % S.length], small.matches));
    raf = requestAnimationFrame(step);
  }
  function run() { if (auto && visible && !raf) { raf = requestAnimationFrame(step); } }
  let hidden = 0; const pause = (on) => { if (on === visible) return; visible = on; if (!on) hidden = performance.now(); else { t0 += performance.now() - hidden; run(); } };
  let inView = true; seen(ed, (x) => { inView = x; pause(x && !document.hidden); }); document.addEventListener('visibilitychange', () => pause(inView && !document.hidden));
  // tilt with the pointer, lean with the scroll
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !calm.matches) ed.addEventListener('pointermove', (e) => { phone.style.setProperty('--mx', (e.clientX / innerWidth * 2 - 1).toFixed(3)); phone.style.setProperty('--my', (e.clientY / innerHeight * 2 - 1).toFixed(3)); });
  const roll = () => { nav.classList.toggle('solid', scrollY > 24); if (scrollY < innerHeight * 1.2 && !calm.matches) ed.style.setProperty('--s', clamp(scrollY / innerHeight).toFixed(4)); };
  addEventListener('scroll', roll, { passive: true }); roll();
  const go = () => scene(0); if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
})();

/* ---------- Looks ---------- */
(() => {
  const sec = $('#looks'), paper = $('.paper', sec), a = $('.a', paper), b = $('.b', paper), cap = $('figcaption', sec), cols = $('.cols', sec), shelf = $('.shelf', sec); let job = 0;
  async function show(tile) {
    const my = ++job, src = data.base + 'looks/' + tile.dataset.f + '.webp'; press(shelf, tile); const im = new Image(); im.src = src; await im.decode().catch(() => {}); if (my !== job) return;
    const col = $('.col[aria-pressed=true] b', cols); $('em', cap).textContent = col.textContent; $('span', cap).textContent = tile.dataset.n;
    if (calm.matches) { a.src = src; return; }
    if (!b.hidden && b.src) a.src = b.src; paper.classList.remove('go'); b.src = src; b.hidden = false; void paper.offsetWidth; paper.classList.add('go');
    clearTimeout(show.t); show.t = setTimeout(() => { if (my === job) { a.src = src; a.alt = tile.dataset.n; b.hidden = true; paper.classList.remove('go'); } }, 900);
  }
  shelf.addEventListener('click', (e) => { const t = e.target.closest('.tile'); if (!t) return; const row = t.parentElement; row.scrollTo({ left: t.offsetLeft - (row.clientWidth - t.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' }); show(t); });
  shelf.addEventListener('pointerover', (e) => { const t = e.target.closest('.tile'); if (t && !t.warm) { t.warm = new Image(); t.warm.src = data.base + 'looks/' + t.dataset.f + '.webp'; } });
  cols.addEventListener('click', (e) => { const c = e.target.closest('.col'); if (!c) return; press(cols, c); $$('.tiles', shelf).forEach((r) => { r.hidden = r.dataset.col !== c.dataset.col; }); const row = $('.tiles:not([hidden])', shelf); row.scrollLeft = 0; show($('.tile', row)); });
})();

/* ---------- a picture with a dial: tools and color ---------- */
function dial(root, group, frames, info) {
  const pull = $('.pull', root), stack = new Stack($('.stack', pull)), gauge = $('.gauge', root), ticks = $('.ticks', gauge), input = $('input', gauge), out = $('b', gauge), label = $('span', gauge); let key, v = 0, v0 = 0;
  const paint = () => { const p = (v + 1) / 2; stack.show(p * (frames - 1)); ticks.style.setProperty('--p', p); input.value = Math.round(p * 1000); const x = Math.round(v * info.max(key)); out.textContent = (x > 0 ? '+' : '') + x; };
  const files = (k) => Array.from({ length: frames }, (_, i) => `${data.base}${info.dir}/${k}-${i}.webp`);
  const use = async (btn, to) => { press(group, btn); key = btn.dataset.t; const mine = key; if (info.name) { label.textContent = btn.textContent.trim(); input.setAttribute('aria-label', label.textContent); const g = $('.grab', pull); if (g) g.innerHTML = $('svg', btn).outerHTML.replace(/width="24" height="24"/, 'width="18" height="18"'); } v = to; await stack.use(key, files(key), (v + 1) / 2 * (frames - 1)); if (mine === key) paint(); };
  const glide = (to) => { if (calm.matches) { v = to; paint(); return; } const from = v, t = performance.now(), my = ++glide.n; const go = (now) => { if (my !== glide.n) return; const u = clamp((now - t) / 900); v = from + (to - from) * (1 - (1 - u) ** 3); paint(); if (u < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }; glide.n = 0;
  group.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) use(b, 0).then(() => glide(.7)); });
  drag(pull, () => { glide.n++; v0 = v; pull.classList.add('held'); }, (dx) => { v = clamp(v0 + dx / pull.clientWidth * 1.7, -1, 1); if (Math.abs(v) < .03) v = 0; paint(); }, () => pull.classList.remove('held'));
  input.addEventListener('input', () => { glide.n++; v = input.value / 500 - 1; paint(); });
  input.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); glide.n++; v = clamp(v + d * .1, -1, 1); paint(); });
  near(root, () => use($('[aria-pressed=true]', group), 0).then(() => { const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); if (!v) glide(.6); } }, { threshold: .6 }); io.observe(pull); }));
}
dial($('.bench'), $('.tools'), 5, { dir: 'tools', name: true, max: () => 100 });
dial($('#color .half'), $('.swatches'), 3, { dir: 'mixer', max: (k) => ({ red: 85, orange: 80, yellow: 80, green: 85, blue: 60 })[k] });

/* ---------- Find ---------- */
(() => {
  const says = $('.says'), out = $('.ask output'), list = $('.answers'), btns = $$('button', says); let run = 0, mine = false, k = 0;
  async function ask(i) {
    const my = ++run, [q, hits] = data.find[i]; press(says, btns[i]);
    if (!calm.matches) { const chars = [...(window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(q), (s) => s.segment) : q)]; for (let j = 0; j <= chars.length; j++) { out.textContent = chars.slice(0, j).join(''); await new Promise((r) => setTimeout(r, 42)); if (my !== run) return; } }
    out.textContent = q;
    list.replaceChildren(...hits.map(([name, why, icon]) => { const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); li.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>`; b.textContent = name; s.textContent = why; li.append(b, s); return li; }));
    if (!calm.matches) [...list.children].forEach((li, j) => li.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: j * 70, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)' }));
  }
  btns.forEach((b, i) => { b.onclick = () => { mine = true; ask(i); }; });
  let on = false; seen($('.finder-card'), (x) => { on = x; }); if (!calm.matches) setInterval(() => { if (on && !mine && !document.hidden) ask(k = (k + 1) % btns.length); }, 4200);
})();

/* ---------- curves, effects, frame ---------- */
const fade = (host, src, alt) => { const my = host.job = (host.job || 0) + 1, i = new Image(); i.src = src; i.alt = alt || ''; return i.decode().catch(() => {}).then(() => { if (my !== host.job) return; const old = [...host.children]; i.className = 'on'; host.append(i); const done = () => old.forEach((o) => o.remove()); if (calm.matches || !i.animate) return done(); i.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease' }).finished.then(done, done); }); };
$('.shapes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; press(e.currentTarget, b); const c = $('.curve .c'); c.setAttribute('d', lines[b.dataset.t]); if (CSS.supports('d', 'path("M0 0")')) c.style.setProperty('d', `path("${lines[b.dataset.t]}")`); fade($('.curves'), `${data.base}curve/${b.dataset.t}.webp`); });
(() => { const host = $('.night-photo'), group = $('.fx'), size = () => small.matches ? '-sm' : ''; const set = (b) => { press(group, b); return fade(host, `${data.base}fx/${b.dataset.f}${size()}.webp`); }; group.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) set(b); }); near($('.night'), () => { if (!small.matches) set($('[data-f=star]', group)); }); })();
(() => { const sheet = $('.sheet'), group = $('#frame .chips'); group.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if ('date' in b.dataset) { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); sheet.classList.toggle('undated', !on); } else { press(group, b); sheet.dataset.frame = b.dataset.frame; } }); })();

/* ---------- nine together ---------- */
(() => {
  const sec = $('.table'), nine = $('.nine'), cells = $$('div', nine), group = $('.chips', sec); let raf = 0, job = 0;
  const paint = () => { raf = 0; const r = sec.getBoundingClientRect(), p = clamp((innerHeight * .55 - r.top) / (r.height - innerHeight * .75)); nine.style.setProperty('--p', p.toFixed(4)); };
  if (!calm.matches) { addEventListener('scroll', () => { const r = sec.getBoundingClientRect(); if (!raf && r.top < innerHeight && r.bottom > 0) raf = requestAnimationFrame(paint); }, { passive: true }); paint(); }
  group.addEventListener('click', async (e) => { const b = e.target.closest('button'); if (!b) return; press(group, b); const my = ++job, set = cells.map((_, i) => { const im = new Image(); im.alt = ''; im.src = `${data.base}batch/${b.dataset.t}-${i}.webp`; return im; }); await Promise.all(set.map((i) => i.decode().catch(() => {}))); if (my !== job) return;
    cells.forEach((c, i) => { const old = [...c.children]; if (!calm.matches) set[i].className = 'in'; c.append(set[i]); setTimeout(() => old.forEach((o) => o.remove()), calm.matches ? 0 : 1200); }); });
})();

/* ---------- the row of pictures ---------- */
$$('.rail').forEach((rail) => {
  const figs = $$('figure', rail), box = $(`.rail-nav[data-for="${rail.id}"]`), step = () => figs[0].offsetWidth + 20; let raf = 0;
  const paint = () => { raf = 0; const max = rail.scrollWidth - rail.clientWidth; $('[data-dir=prev]', box).disabled = rail.scrollLeft < 8; $('[data-dir=next]', box).disabled = rail.scrollLeft > max - 8; if (calm.matches) return; const w = figs[0].offsetWidth, mid = rail.scrollLeft + rail.clientWidth / 2; for (const f of figs) { const d = clamp((f.offsetLeft + w / 2 - mid) / w, -3, 3), a = Math.abs(d); f.style.transform = `perspective(1300px) translate3d(0,${(-18 * Math.max(0, 1 - a)).toFixed(1)}px,${(-70 * Math.min(a, 2)).toFixed(1)}px) rotateY(${(-d * 13).toFixed(2)}deg)`; f.style.opacity = (1 - Math.min(.55, Math.max(0, a - .5) * .3)).toFixed(2); } };
  box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) rail.scrollBy({ left: step() * (b.dataset.dir === 'next' ? 1 : -1), behavior: calm.matches ? 'auto' : 'smooth' }); });
  if (rail.clientWidth > 900) { rail.style.scrollBehavior = 'auto'; const f = figs[2]; rail.scrollLeft = f.offsetLeft - (rail.clientWidth - f.offsetWidth) / 2; rail.style.scrollBehavior = ''; }
  rail.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true }); addEventListener('resize', paint); paint();
});
})();
