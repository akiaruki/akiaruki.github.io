(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav = $('.top'), menu = $('.menu'), row = $('.row'), worlds = $$('.world');
const open = (v) => { nav.classList.toggle('open', v); menu.setAttribute('aria-expanded', String(v)); };
menu.onclick = () => open(!nav.classList.contains('open'));
document.addEventListener('click', (e) => { if (!menu.contains(e.target)) open(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { open(false); menu.focus(); } });
addEventListener('scroll', () => nav.classList.toggle('solid', scrollY > 24), { passive: true });

/* the windows: one is open; until someone chooses, they take turns */
let at = 0, mine = false, seen = true, left = 0;
function show(i) { at = i; left = 0; worlds.forEach((w, k) => { const on = k === i; w.classList.toggle('open', on); $('.tap', w).setAttribute('aria-expanded', String(on)); }); alive(worlds[i]); }
/* Oyasumi's scenes start to move when its window opens (silent pictures, loaded only then) */
function alive(w) {
  if (w.dataset.w !== 'oyasumi' || w.dataset.live || matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
  w.dataset.live = '1';
  w.querySelectorAll('img[src*="/scene-"]').forEach((m) => { const n = new Image(); n.onload = () => { m.src = n.src; }; n.src = m.getAttribute('src').replace('/scene-', '/live-'); });
}
worlds.forEach((w, i) => { $('.tap', w).onclick = () => { mine = true; show(i); }; });
let x0 = null; row.addEventListener('pointerdown', (e) => { x0 = e.pointerType === 'touch' ? e.clientX : null; }); row.addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 60) { mine = true; show((at + (e.clientX < x0 ? 1 : worlds.length - 1)) % worlds.length); } x0 = null; });
new IntersectionObserver((es) => { seen = es[0].isIntersecting; }, { threshold: .4 }).observe(row);
if (!calm) setInterval(() => { if (mine || !seen || document.hidden || row.matches(':focus-within')) return; if (++left >= 7) show((at + 1) % worlds.length); }, 1000);

/* reveal, and pictures that move with the page */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
$$('[data-reveal]').forEach((e) => calm ? e.classList.add('in') : io.observe(e));
const same = $('.same'); let raf = 0;
const paint = () => { raf = 0; const r = same.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) same.style.setProperty('--p', ((innerHeight - r.top) / (innerHeight + r.height)).toFixed(4)); };
if (!calm) { addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true }); paint(); }
})();
