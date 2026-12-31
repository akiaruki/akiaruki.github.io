"""Writes the Aki Cam guides (/aki-camera/<name>/ and /<language>/aki-camera/<name>/), their pictures, their sitemap entries and /llms.txt.
Usage: python tools/aki-camera-guides/build.py, then tools/aki-camera-languages/build.py (it links the guides of a language from its page).
Content: content.py, content_<language>.py. Style: aki-camera/assets/guides/guide.css."""
import html, json, os, re, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, "..", "..")); sys.path.insert(0, HERE)
from content import PAGES, FEATURES
import content_ja
SITE = "https://akiaruki.github.io"; BASE = f"{SITE}/aki-camera/"; DATE, SAID, V = "2026-12-29", "January 1, 2027", "20261230"; MODIFIED = "2027-01-01"   # DATE: first published
OUT = os.path.join(ROOT, "aki-camera", "assets", "guides"); e = lambda s: html.escape(s, quote=True)
def path(*p): return os.path.join(ROOT, *p)
def write(p, s): os.makedirs(os.path.dirname(path(p)), exist_ok=True); open(path(p), "w", encoding="utf-8", newline="\n").write(s)
def read(p): return open(path(p), encoding="utf-8").read()
def text(s): return html.unescape(re.sub(r"<[^>]+>", "", s))
EN = read("aki-camera/index.html")

# ---- the words around a guide, by language; the pictures are shared ---------------------------------------
WORDS = {
 "en": dict(pages=PAGES, date=DATE, said=SAID, skip="Skip to content", home="Aki Cam home", nav="Pages", over="Overview", feat="Features", support="Support", get="Download", store="Download Aki Cam on the App Store", crumbs="Breadcrumb", updated="Updated {}",
   keep="Keep reading", end="Try it on your next walk.", endp="Aki Cam is free to download for iPhone, and has no ads.", foot="Footer", privacy="Privacy", photos="Photographs: ", tm="App Store, iPhone, Apple Log, ProRes and ProRAW are trademarks of Apple Inc.", face="Typeface: Inter, under the SIL Open Font License", dseg=" (date: DSEG, the same license)", stop=".",
   allh="All 86 Looks, on the same photograph", allp="The torii at Miyajima, drawn by the app’s own color engine at full strength and without grain. Your light will change them, as it does with real film.", alt="The torii at Miyajima with the {} Look"),
 "ja": dict(pages=content_ja.PAGES, date="2026-12-30", said="2027年1月1日", skip="本文へスキップ", home="Aki Camのトップページ", nav="ページ", over="トップ", feat="", support="サポート（英語）", get="ダウンロード", store="Aki CamをApp Storeからダウンロード", crumbs="現在の場所", updated="{} 更新",
   keep="ほかの撮り方も見る", end="次の散歩で、撮ってみませんか。", endp="Aki Camは、iPhoneに無料でダウンロードできます。広告はありません。", foot="フッター", privacy="プライバシー（英語）", photos="写真：", tm="App Store、iPhone、Apple Log、ProRes、ProRAWはApple Inc.の商標です。", face="書体：Inter（SIL Open Font License）", dseg="、日付はDSEG（同じライセンス）", stop="。",
   allh="86種のルックを、同じ一枚で", allp="宮島の大鳥居を、アプリと同じ色のエンジンで処理しました。強さは100%、粒子はなしです。本物のフィルムと同じように、撮るときの光で色は変わります。", alt="宮島の大鳥居、{}のルック"),
}
base = lambda L: BASE if L == "en" else f"{SITE}/{L}/aki-camera/"
def alternates(slug):   # only guides that exist in more than one language point at each other
    has = [L for L in WORDS if any(p["slug"] == slug for p in WORDS[L]["pages"])]
    return "".join(f'<link rel="alternate" hreflang="{h}" href="{base(L)}{slug}/">\n' for L in has for h in ([L, "x-default"] if L == "en" else [L])) if len(has) > 1 else ""

# ---- pictures: a wide one for the top, a card, one for sharing ------------------------------------------
def crop(im, ratio, at):
    w, h = im.size; nh = min(h, round(w / ratio)); y = round((h - nh) * at); return im.crop((0, y, w, y + nh))
def pictures(p):
    if not p["hero"]: return
    src, at = p["hero"][:2]; im = Image.open(path("aki-camera/assets", src)).convert("RGB"); wide = crop(im, 16 / 9, at)
    for name, w in (("", 1440), ("-720", 720)):
        t = wide if wide.width <= w else wide.resize((w, round(w * 9 / 16)), Image.LANCZOS); t.save(f'{OUT}/{p["slug"]}{name}.webp', quality=82, method=6); p[f"size{name}"] = t.size
    p["fit"] = " tall" if p.get("tall") else " small" if im.width < 1200 else ""
    if p.get("tall"):
        for name, w in (("", 840), ("-720", 420)): t = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS); t.save(f'{OUT}/{p["slug"]}{name}.webp', quality=84, method=6); p[f"size{name}"] = t.size
    crop(im, 16 / 10, at).resize((480, 300), Image.LANCZOS).save(f'{OUT}/{p["slug"]}-card.webp', quality=80, method=6)
    crop(im, 1200 / 630, at).resize((1200, 630), Image.LANCZOS).save(f'{OUT}/{p["slug"]}-share.jpg', quality=84)
os.makedirs(f"{OUT}/looks", exist_ok=True)
for w_ in WORDS.values():
    for p in w_["pages"]: pictures(p)

# ---- all the Looks, from the landing page, each on the same photograph ----------------------------------
COLS = [("Aki", "アキ", "Quiet color from Japan: warm highlights, cool city shade."), ("Ryn", "リン", "Eleven strong characters, each named after a color, a mood or a time of day in Japanese."), ("Film", "Film", "Balanced, nostalgic and vivid prints, with grain."), ("Cinematic", "Cinematic", "Color with a point of view: neon, copper, cobalt, dusk."),
        ("Dark", "Dark", "Deep, velvety shade with one color living in it."), ("Pastel", "Pastel", "Soft color, named after flowers."), ("B&amp;W", "B&amp;W", "Six black and white Looks, free in Basic."), ("Daily", "Daily", "Natural color for every day, free in Basic."),
        ("Spring", "Spring", "Blossom, haze and gentle rain."), ("Summer", "Summer", "Blazing skies, wet moss and short nights."), ("Autumn", "Autumn", "Maples, rice fields and moonlight."), ("Winter", "Winter", "Snow light, camellias and Christmas.")]
def looks(L):
    out, jump, total, w = [], [], 0, WORDS[L]
    for key, name, say in COLS:
        g = re.search(rf'<div class="look-group" data-col="{re.escape(key)}".*?</div>', EN, re.S).group(0); figs = []
        for src, nm, desc in re.findall(r'data-src="([^"]+)"[^>]*?data-name="([^"]+)" data-desc="([^"]+)"', g):
            f = os.path.basename(src); small = f"{OUT}/looks/{f}"
            if not os.path.exists(small): Image.open(path("aki-camera", src)).convert("RGB").resize((420, 280), Image.LANCZOS).save(small, quality=80, method=6)
            if L == "ja": say, desc = content_ja.COLS[key], content_ja.LOOKS[text(nm).split()[-1]]
            jp = re.sub(r"^([^\x00-\u024f]+)", r'<span lang="ja">\1</span>', nm)
            figs.append(f'<figure><img src="../assets/guides/looks/{f}" width="420" height="280" loading="lazy" decoding="async" alt="{e(w["alt"].format(text(nm)))}"><figcaption><b>{jp}</b>{desc}</figcaption></figure>'); total += 1
        idn = "c-" + key.lower().replace("&amp;", ""); lang = ' lang="ja"' if key in ("Aki", "Ryn") else ""
        jump.append(f'<a href="#{idn}"{lang}>{name}</a>'); free = "" if key in ("B&amp;W", "Daily") else ' <i class="pro" style="font-style:normal">Pro</i>'
        out.append(f'<div class="set" id="{idn}"><h3><span{lang}>{name}</span>{free}</h3><p>{say}</p><div class="grid wide">{"".join(figs)}</div></div>')
    assert total == 86, total
    return f'<section id="all"><h2>{w["allh"]}</h2><p>{w["allp"]}</p><div class="jump">{"".join(jump)}</div>{"".join(out)}</section>'
def features():
    return "".join(f'<section id="{i}" class="list"><h2>{h}</h2><dl>{"".join(f"<dt>{a}</dt><dd>{b}</dd>" for a, b in rows)}</dl></section>' for h, i, rows in FEATURES)

CREDITS = {"kyoto": 'pagoda-on-narrow', "train": "a-train-on-the-railway", "stars": "a-lit-house", "x-cat": "orange-tabby", "x-meguro": "river-between-trees", "x-reel76": "red-and-white-train", "lens-star": "illuminated-city", "x-fujimaple": "mount-fuji-framed", "x-teriha": "golden-autumn", "torii": "a-large-body"}
ALL = dict((k, re.search(rf'<a href="https://unsplash.com/photos/{re.escape(v)}[^"]*"[^>]*>[^<]*</a>[^<]*', EN).group(0)) for k, v in CREDITS.items())
def credit(p, body, w):
    k = [n for n in ALL if n != "torii" and n in (p["hero"] or ("",))[0]] + (["torii"] if p.get("looks") else []) + (["train"] if "tape-" in body else [])
    return (w["photos"] + "; ".join(dict.fromkeys(ALL[n] for n in k)) + w["stop"]) if k else ""
STORE = lambda slug, L: f"https://apps.apple.com/app/apple-store/id6825324464?pt=129466944&amp;ct=guide-{L + chr(45) if L != chr(101) + chr(110) else str()}{slug[:24]}&amp;mt=8"
ld = lambda *o: '<script type="application/ld+json">\n' + json.dumps({"@context": "https://schema.org", "@graph": list(o)}, ensure_ascii=False, indent=1).replace("</", "<\\/") + "\n</script>"
APP = {"@type": "MobileApplication", "@id": BASE + "#app", "name": "Aki Cam: Film Camera", "url": BASE, "operatingSystem": "iOS 18 or later", "applicationCategory": "MultimediaApplication"}

def page(p, L):
    w_ = WORDS[L]; PAGES = w_["pages"]; DATE = w_["date"]; slug = p["slug"]; url = f"{base(L)}{slug}/"; store = STORE(slug, L); share = f'{BASE}assets/guides/{slug}-share.jpg' if p["hero"] else f"{BASE}assets/share.jpg"
    body = "".join(p["before"]) + (looks(L) if p.get("looks") else "") + (features() if p.get("list") else "") + "".join(p["after"])
    hero = ""
    if p["hero"]:
        _, _, alt, cap = p["hero"]; w, h = p["size"]
        small = p["size-720"][0]; stamp = f'<span class="stamp">{p["stamp"].replace("’", chr(39))}</span>' if p.get("stamp") else ""; hero = f'<figure class="hero{p["fit"]}"><img src="../assets/guides/{slug}.webp" srcset="../assets/guides/{slug}-720.webp {small}w, ../assets/guides/{slug}.webp {w}w" sizes="{dict(tall="(min-width:640px) 560px, 88vw", small="(min-width:960px) 840px, 88vw").get(p["fit"].strip(), "(min-width:1240px) 1112px, 92vw")}" width="{w}" height="{h}" fetchpriority="high" alt="{e(alt)}">{stamp}<figcaption>{cap}</figcaption></figure>'
    others = [q for q in PAGES if q["slug"] != slug and q["hero"]]; i = PAGES.index(p); others = (others[i:] + others[:i])[:4]
    cards = "".join(f'<a href="../{q["slug"]}/"><img src="../assets/guides/{q["slug"]}-card.webp" width="480" height="300" loading="lazy" decoding="async" alt=""><span>{q["card"]}</span></a>' for q in others)
    about = {"@type": p.get("kind", "Article"), "@id": url + "#page", "url": url, "name" if p.get("kind") else "headline": text(p["h1"]), "description": p["desc"], "image": share, "inLanguage": L, "datePublished": DATE, "dateModified": MODIFIED,
             "author": {"@type": "Organization", "name": "Aki", "url": SITE + "/"}, "publisher": {"@type": "Organization", "name": "Aki", "url": SITE + "/"}, "about": APP}
    trail = {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Aki Cam", "item": base(L)}, {"@type": "ListItem", "position": 2, "name": p["crumb"], "item": url}]}
    here = ' aria-current="page"' if slug == "features" else ""
    features_ = f'<a class="keep" href="../features/"{here}>{w_["feat"]}</a>' if w_["feat"] else ""
    out = f'''<!doctype html>
<html lang="{L}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-itunes-app" content="app-id=6825324464">
<meta name="theme-color" content="#070708">
<meta name="color-scheme" content="dark">
<title>{e(p["title"])}</title>
<meta name="description" content="{e(p["desc"])}">
<link rel="canonical" href="{url}">
{alternates(slug)}<meta property="og:type" content="article">
<meta property="og:site_name" content="Aki Cam">
<meta property="og:title" content="{e(p["title"])}">
<meta property="og:description" content="{e(p["desc"])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{share}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="../favicon-tab.svg?v=20261221">
<link rel="apple-touch-icon" href="../app-icon.png?v=341">
<link rel="preload" href="../../shared/fonts/inter-display-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../assets/guides/guide.css?v={V}">
{ld(about, trail)}
</head>
<body style="--glow:{p["glow"]}">
<a class="skip" href="#main">{w_["skip"]}</a>
<header class="top">
  <a class="brand" href="../" aria-label="{w_["home"]}"><img src="../app-icon.webp?v=341" width="32" height="32" alt="">Aki Cam</a>
  <nav aria-label="{w_["nav"]}"><a href="../">{w_["over"]}</a>{features_}<a href="../support.html">{w_["support"]}</a></nav>
  <a class="store" href="{store}" aria-label="{w_["store"]}">{w_["get"]}</a>
</header>
<main id="main">
<div class="open">
  <nav class="crumbs" aria-label="{w_["crumbs"]}"><a href="../">Aki Cam</a><span aria-hidden="true">›</span>{p["crumb"]}</nav>
  <h1>{p["h1"]}</h1>
  <p class="lede">{p["lede"]}</p>
  <a class="badge" href="{store}"><img src="../../badges/download-on-the-app-store.svg" width="156" height="52" alt="{w_["store"]}"></a>
  <p class="date">{w_["updated"].format(f'<time datetime="{MODIFIED}">{w_["said"]}</time>')}</p>
</div>
{hero}
<article>
{body}
</article>
<section class="next" aria-labelledby="next"><h2 id="next">{w_["keep"]}</h2><div class="cards">{cards}</div></section>
<section class="end"><h2>{w_["end"]}</h2><p>{w_["endp"]}</p><a class="badge" href="{store}"><img src="../../badges/download-on-the-app-store.svg" width="156" height="52" loading="lazy" alt="{w_["store"]}"></a></section>
</main>
<footer class="foot"><div>
  <nav aria-label="{w_["foot"]}"><a href="../">Aki Cam</a>{"".join(f'<a href="../{q["slug"]}/">{q["crumb"]}</a>' for q in PAGES if q is not p)}<a href="../support.html">{w_["support"]}</a><a href="../privacy.html">{w_["privacy"]}</a></nav>
  <p>{credit(p, body, w_)}</p>
  <p>{w_["face"]}{w_["dseg"] if p.get("stamp") else ""}{w_["stop"]}{" " if L == "en" else ""}{w_["tm"]}</p>
  <p>&copy; 2026 Aki</p>
</div></footer>
</body>
</html>
'''
    if L != "en":   # shared files live under /aki-camera/, the pages of the language beside this one
        for a in ("assets/", "app-icon", "favicon-tab", "support.html", "privacy.html"): out = out.replace(f'../{a}', f'/aki-camera/{a}')
        out = out.replace('"../../badges/', '"/badges/').replace('"../../shared/', '"/shared/')
    write(f'{"" if L == "en" else L + "/"}aki-camera/{slug}/index.html', out)
for L, w_ in WORDS.items():
    for p in w_["pages"]: page(p, L)
# ---- sitemap and the plain-text summary -----------------------------------------------------------------
sm = read("sitemap.xml")
for L, w_ in WORDS.items():
    names = "|".join(p["slug"] for p in w_["pages"]); sm = re.sub(rf"\n  <url><loc>{re.escape(base(L))}(?:{names})/</loc>.*?</url>", "", sm)
    sm = sm.replace("\n</urlset>", "".join(f'\n  <url><loc>{base(L)}{p["slug"]}/</loc><lastmod>{MODIFIED}</lastmod></url>' for p in w_["pages"]) + "\n</urlset>")
write("sitemap.xml", sm)
write("llms.txt", f"""# Aki

> Aki makes creative apps for iPhone. The best known is Aki Cam, a film camera app: 86 film Looks live in the viewfinder, ten VHS-style camcorder sets, eleven lens effects, star and star-trail photography, and full manual control.

## Aki Cam: facts
- What it is: a camera app for iPhone, for photos and video. Its App Store name is "Aki Cam: Film Camera".
- Needs: iPhone with iOS 18 or later. It is not on Google Play.
- Price: free to download. Basic needs no purchase. Aki Cam Pro is monthly, yearly or a one-time Lifetime purchase; single Look packs are one-time purchases. The App Store shows current prices.
- Free in Basic: the Daily and B&W Looks, the Shoulder '89 VHS-C camcorder, date stamps, panorama, slow motion, time-lapse, burst, manual controls, RAW, ProRes and Apple Log on supported iPhones, the Astro sky guide.
- Needs Pro: the other ten Look collections, imported LUTs, nine camcorder sets, the eleven lens effects, Astro photos, the other grids and the crop frames. Everything can be previewed live first. New users get their first 10 Pro shots free.
- Privacy: no ads, no tracking, no account, no data collected.
- Languages: 37.
- App Store: https://apps.apple.com/app/id6825324464

## Aki Cam: pages
- [Overview]({BASE})
""" + "".join(f'- [{p["card"]}]({BASE}{p["slug"]}/): {p["desc"]}\n' for p in PAGES) + f"""- [Support]({BASE}support.html)
- [Privacy]({BASE}privacy.html)

## Aki Cam: 日本語のガイド
- [Aki Cam（日本語）]({base("ja")})
""" + "".join(f'- [{p["card"]}]({base("ja")}{p["slug"]}/): {p["desc"]}\n' for p in content_ja.PAGES) + f"""
## Other apps
- [Aki Studio]({SITE}/aki-studio/): photo editor for iPhone and iPad
- [Oyasumi]({SITE}/oyasumi/): sleep sounds and white noise for iPhone
""")
print({L: len(w_["pages"]) for L, w_ in WORDS.items()}, "guides")
