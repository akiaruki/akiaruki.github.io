/* Oyasumi: the phones move through the scenes, and the cats like to be petted. No sound, nothing is sent anywhere. */
(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---- the phones
  const trio = $('.trio'), main = $('.phone.main'), glow = $('.glow img');
  const all = $$('.tile').map((t) => ({
    live: $('img', t).getAttribute('src'), still: $('source', t).getAttribute('srcset'), alt: $('img', t).alt,
    name: $('b', t).textContent, presets: $('figcaption span', t).textContent.split(' \u00b7 '),
  }));
  const order = [3, 10, 11, 4, 8, 12, 6, 13, 7, 5, 0, 9, 1, 2], phones = $$('.phone', trio);
  let at = 1, timer = 0, playing = !calm.matches, seen = true, busy = false;
  const pick = (k) => all[order[(k + order.length * 9) % order.length]];
  const src = (s) => (calm.matches ? s.still : s.live);
  const load = (u) => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); };
  async function go(step) {
    if (busy) return; busy = true;
    const next = at + step, set = [pick(next - 1), pick(next), pick(next + 1)];
    await Promise.race([Promise.all(set.map((s) => load(src(s)))), new Promise((r) => setTimeout(r, 4000))]);
    trio.classList.add('swap');
    await new Promise((r) => setTimeout(r, calm.matches ? 0 : 420));
    phones.forEach((p, k) => { const s = set[k], i = $('img', p); $('source', p).srcset = s.still; i.src = s.live; i.alt = s.alt; });
    main.style.backgroundImage = 'none'; glow.src = set[1].still;
    $('.now b', main).textContent = set[1].name;
    const box = $('.presets', main); box.classList.toggle('one', set[1].presets.length < 2);
    box.replaceChildren(...(set[1].presets.length < 2 ? ['Tick volume'] : set[1].presets).map((n, k) => { const s = document.createElement('span'); s.textContent = n; if (k === 1) s.className = 'on'; return s; }));
    at = next; trio.classList.remove('swap'); busy = false;
  }
  const plan = () => { clearInterval(timer); if (playing && seen && !document.hidden) timer = setInterval(() => go(1), 8000); };
  const button = $('.play', main);
  const label = () => { main.classList.toggle('paused', !playing); button.setAttribute('aria-label', playing ? 'Pause the scenes' : 'Play the scenes'); };
  $$('[data-go]', main).forEach((b) => b.addEventListener('click', () => { const d = +b.dataset.go; if (d) go(d); else { playing = !playing; label(); } plan(); }));
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; plan(); }).observe(trio);
  document.addEventListener('visibilitychange', plan);
  label();

  // ---- the cats
  const cats = $$('.cat'), count = $('.count'), met = new Set();
  cats.forEach((c) => c.addEventListener('click', () => {
    met.add(c); c.classList.add('met'); c.classList.remove('pet'); void c.offsetWidth; c.classList.add('pet');
    count.textContent = met.size === cats.length ? 'All fifteen are purring. Good night.' : `${met.size} of ${cats.length} cats petted`;
  }));
})();
