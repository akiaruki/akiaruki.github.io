/* Written by tools/aki-camera-languages/build.py from languages.src.js. */
(() => {
'use strict';
// The language button remembers a choice. Someone whose phone speaks another language is offered that page, never sent to it.
const LANGS = {"ca":["Mostra en català","Tanca","ca"],"cs":["Zobrazit v češtině","Zavřít","cs"],"da":["Vis på dansk","Luk","da"],"de":["Auf Deutsch ansehen","Schließen","de"],"el":["Προβολή στα ελληνικά","Κλείσιμο","el"],"es":["Ver en español","Cerrar","es"],"fi":["Näytä suomeksi","Sulje","fi"],"fr":["Voir en français","Fermer","fr"],"hi":["हिन्दी में देखें","बंद करें","hi"],"hr":["Prikaži na hrvatskom","Zatvori","hr"],"hu":["Megtekintés magyarul","Bezárás","hu"],"id":["Lihat dalam bahasa Indonesia","Tutup","id"],"it":["Vedi in italiano","Chiudi","it"],"ja":["日本語で見る","閉じる","ja"],"ko":["한국어로 보기","닫기","ko"],"ms":["Lihat dalam bahasa Melayu","Tutup","ms"],"nl":["Bekijk in het Nederlands","Sluit","nl"],"no":["Vis på norsk","Lukk","nb"],"pl":["Zobacz po polsku","Zamknij","pl"],"pt-br":["Ver em português","Fechar","pt-BR"],"pt-pt":["Ver em português","Fechar","pt-PT"],"ro":["Vezi în română","Închide","ro"],"ru":["Смотреть на русском","Закрыть","ru"],"sk":["Zobraziť v slovenčine","Zavrieť","sk"],"sv":["Visa på svenska","Stäng","sv"],"th":["ดูเป็นภาษาไทย","ปิด","th"],"tr":["Türkçe görüntüle","Kapat","tr"],"uk":["Переглянути українською","Закрити","uk"],"vi":["Xem bằng tiếng Việt","Đóng","vi"],"zh-hans":["查看简体中文版","关闭","zh-Hans"],"zh-hant":["查看繁體中文版","關閉","zh-Hant"],"es-mx":["Ver en español","Cerrar","es-419"],"fr-ca":["Voir en français","Fermer","fr-CA"],"en":["View in English","Close","en"]};
const KEY = 'aki-lang', store = {
  get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
};
const list = document.querySelector('.langs'), here = (list && list.querySelector('[aria-current]') || { dataset: {} }).dataset.lang || 'en';
const links = list || document.querySelector('.cam-languages');      // the main address has the plain list only
const link = (slug) => links && links.querySelector(`[data-lang="${slug}"]`);
function match(tag) {
  const t = tag.toLowerCase(), base = t.split('-')[0];
  if (base === 'zh') return /hant|tw|hk|mo/.test(t) ? 'zh-hant' : 'zh-hans';
  if (base === 'es') return t === 'es' || t === 'es-es' ? 'es' : 'es-mx';
  if (base === 'fr') return t === 'fr-ca' ? 'fr-ca' : 'fr';
  if (base === 'pt') return t === 'pt-pt' ? 'pt-pt' : 'pt-br';
  if (base === 'nb' || base === 'nn') return 'no';
  if (base === 'in') return 'id';
  return LANGS[base] ? base : null;
}
if (links) links.addEventListener('click', (e) => { const a = e.target.closest('a'); if (a) store.set(KEY, a.dataset.lang); });
if (list) {
  document.addEventListener('click', (e) => { if (!list.contains(e.target)) list.open = false; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && list.open) { list.open = false; list.querySelector('summary').focus(); } });
}
const chosen = store.get(KEY);
// A language someone picked here before opens again from the main address.
if (list && chosen && chosen !== here && here === 'en' && LANGS[chosen] && link(chosen) && !document.referrer.startsWith(location.origin)) { location.replace(link(chosen).href + location.hash); return; }
if (chosen) return;
let want = null;
for (const tag of navigator.languages || [navigator.language || 'en']) { want = match(tag); if (want) break; }
if (!want || want === here || !link(want)) return;
const [text, close, code] = LANGS[want], bar = document.createElement('div');
bar.className = 'lang-bar'; bar.lang = code;
const a = document.createElement('a'), x = document.createElement('button');
a.href = link(want).href; a.textContent = text; a.onclick = () => store.set(KEY, want);
x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', close); x.onclick = () => { store.set(KEY, here); bar.remove(); };
bar.append(a, x); document.body.append(bar);
})();
