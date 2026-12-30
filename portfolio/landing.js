/* The header is clear over the opening photograph and turns to dark glass once the page has moved; the phone's menu. */
(() => {
  const header = document.querySelector('body > header'), nav = header.querySelector('nav'), toggle = document.createElement('button');
  toggle.type = 'button'; toggle.className = 'nav-toggle'; toggle.textContent = 'Menu'; toggle.setAttribute('aria-expanded', 'false'); nav.id = nav.id || 'main-nav'; toggle.setAttribute('aria-controls', nav.id);
  nav.before(toggle); document.body.classList.add('has-menu');
  const open = on => { document.body.classList.toggle('menu-open', on); toggle.setAttribute('aria-expanded', String(on)); toggle.textContent = on ? 'Close' : 'Menu'; };
  toggle.addEventListener('click', () => open(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => { if (event.target.closest('a')) open(false); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && document.body.classList.contains('menu-open')) { open(false); toggle.focus(); } });
  window.addEventListener('hashchange', () => open(false));
  const moved = () => document.body.classList.toggle('is-moved', scrollY > 24); addEventListener('scroll', moved, { passive: true }); moved();
})();

/* The opening: the photographs chosen as the Showcase, each for a while, melting into the next. The first is in the page itself. */
(() => {
  const host = document.querySelector('.opening-photos'); if (!host || !window.PORTFOLIO) return;
  const map = new Map(window.PORTFOLIO.photos.map(p => [p.id, p])), chosen = (window.PORTFOLIO.showcaseIds || []).map(id => map.get(id)).filter(p => p && /^photos\/[\w.-]+\.(jpe?g|png|webp|avif)$/i.test(p.src));
  if (!chosen.length) return;
  const first = host.querySelector('img'), frames = [first]; if (first.getAttribute('src') !== chosen[0].src) { first.src = chosen[0].src; first.alt = chosen[0].title || ''; }
  const still = matchMedia('(prefers-reduced-motion: reduce)'); if (chosen.length < 2) return;
  let at = 0, paused = still.matches, timer = 0;
  const load = i => { if (!frames[i]) { const img = new Image(); img.decoding = 'async'; img.alt = ''; img.src = chosen[i].src; frames[i] = img; host.append(img); } return frames[i]; };
  const wait = () => { clearTimeout(timer); if (!paused) timer = setTimeout(next, 6500); };
  const next = async () => {
    if (paused || document.hidden || scrollY > innerHeight || document.body.dataset.view !== 'home') return wait();
    const to = (at + 1) % chosen.length, img = load(to); try { await img.decode(); } catch { return wait(); }
    if (paused) return; frames[at].classList.remove('is-shown'); img.classList.add('is-shown'); at = to; load((at + 1) % chosen.length); wait();
  };
  still.addEventListener('change', () => { paused = still.matches; wait(); });
  addEventListener('load', () => { load(1); wait(); }, { once: true }); if (document.readyState === 'complete') { load(1); wait(); }
})();

/* No menu on right click or long press, no dragging a picture out, no saving or printing by keyboard. */
(() => {
  const stop = event => { event.preventDefault(); event.stopPropagation(); };
  for (const type of ['contextmenu', 'dragstart']) document.addEventListener(type, stop, { capture: true });
  document.addEventListener('copy', event => { if (!String(getSelection()).trim()) stop(event); }, { capture: true });
  document.addEventListener('keydown', event => { if ((event.ctrlKey || event.metaKey) && ['s', 'p'].includes(event.key.toLowerCase())) stop(event); }, { capture: true });
})();
