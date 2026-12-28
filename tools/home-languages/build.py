"""Writes the page at the main address in every language: `/` in English and `/<language>/`.
Words: text.json here, the Aki Cam and Aki Studio headlines and names from their own text.json. Design: shared/home.css, shared/home.js.
Aki Gazette is off this page until its update after Christmas 2026 (owner, 23 Dec): set GAZETTE = True, which also brings back its words.
The portfolio is not part of this page (owner, 23 Dec 2026). No version numbers. Usage: python tools/home-languages/build.py"""
import html, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, "..", "..")); SITE = "https://akiaruki.github.io"; DATE = "2026-12-28"; V = "20261228"; GAZETTE = False
load = lambda p: json.load(open(os.path.join(HERE, p), encoding="utf-8"))
T, C, D, HL = load("text.json"), load("../aki-camera-languages/text.json"), load("../aki-studio-languages/text.json"), load("../aki-studio-languages/headline.json")
HREF = {"es": ["es", "es-ES"], "es-mx": ["es-MX", "es-US", "es-AR", "es-CO", "es-CL", "es-PE"], "fr-ca": ["fr-CA"], "pt-br": ["pt", "pt-BR"], "pt-pt": ["pt-PT"], "no": ["no", "nb"], "zh-hans": ["zh-Hans", "zh-CN", "zh-SG"], "zh-hant": ["zh-Hant", "zh-TW", "zh-HK"]}
LANG = {"es-mx": "es-419", "fr-ca": "fr-CA", "pt-br": "pt-BR", "pt-pt": "pt-PT", "zh-hans": "zh-Hans", "zh-hant": "zh-Hant", "no": "nb"}
WEST = {"en", "ca", "da", "de", "es", "es-mx", "fi", "fr", "fr-ca", "id", "it", "ms", "nl", "no", "pt-br", "pt-pt", "sv"}; UPRIGHT = {"ja", "ko", "zh-hans", "zh-hant", "th", "hi", "vi"}
EN = {"skip": "Skip to content", "download": "Download", "contact": "Contact", "language": "Language", "menu": "Menu", "autonym": "English"}
EN_CAM = "A film camera with 86 film looks, vintage VHS camcorders and a guide to the night sky, all live in your viewfinder."
EN_STUDIO = "A photo editor for iPhone and iPad. Drag on your photo to edit it, with 86 film Looks, 13 effects and batch editing."
EN_TITLE = "Aki: Film Camera, Photo Editor and Creative Apps for iPhone"
EN_DESC = "Creative apps for iPhone: Aki Cam, a film camera with VHS camcorders and astrophotography, Aki Studio, a photo editor with film Looks, and Oyasumi, cozy sleep sounds."
e = lambda s: html.escape(s, quote=True); ui = lambda s: EN if s == "en" else C[s]["text"]; code = lambda s: LANG.get(s, s)
url = lambda s, app="": "/" + ("" if s == "en" else s + "/") + (app + "/" if app else "")
ORDER = ["en"] + sorted((s for s in T if s != "en"), key=lambda s: ui(s)["autonym"].casefold())
def star(s):
    a, b, c = s.split("*"); return f"{e(a)}<em>{e(b)}</em>{e(c)}"
plain = lambda s: s.replace("*", "")
sentence = lambda s: (re.match(r"(.+?(?:[。।]|\.(?=\s|$)))", s) or [s, s])[1]
GLOBE = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><ellipse cx="12" cy="12" rx="4" ry="9"/></svg>'
ROWS = [[("aki", 8), ("spring", 6), ("film", 10)], [("rin", 11), ("winter", 6), ("cinematic", 10)], [("autumn", 6), ("summer", 6), ("dark", 6), ("pastel", 6), ("bw", 6)]]
def ribbon(names):
    one = "".join(f'<i style="--n:{n};--r:url(/aki-studio/assets/s/looks/row-{c}.webp);--k:{k}"></i>' for c, n in names for k in range(n)); return f"<div>{one}{one}</div>"
def links(app, key, cls):
    return f'<ul class="{cls}">' + "".join(f'<li><a href="{url(s, app)}" lang="{code(s)}" hreflang="{code(s)}" {key}="{s}">{e(ui(s)["autonym"])}</a></li>' for s in ORDER) + "</ul>"
def alternates():
    out = [f'<link rel="alternate" hreflang="x-default" href="{SITE}/">', f'<link rel="alternate" hreflang="en" href="{SITE}/">']
    return "\n".join(out + [f'<link rel="alternate" hreflang="{h}" href="{SITE}{url(s)}">' for s in ORDER[1:] for h in HREF.get(s, [s])])

def page(s):
    t, x, en = dict(T[s]), ui(s), s == "en"
    if GAZETTE: t["sub"] = t["sub_with_gazette"]
    canon = SITE + url(s)
    name = lambda n: n.split(":", 1)[-1].split("：", 1)[-1].strip()
    title = EN_TITLE if en else f'Aki: {name(C[s]["name"])}, {name(D[s]["name"])}'
    desc = EN_DESC if en else f'{plain(t["h1"])} {t["sub"]} Aki Cam, Aki Studio, {"Aki Gazette, " if GAZETTE else ""}Oyasumi.'
    store = lambda i: f"https://apps.apple.com/app/apple-store/id{i}?pt=129466944&amp;ct=site-home{'' if en else '-' + s}&amp;mt=8"
    badge = lambda i, n: f'<a class="app-store-badge" href="{store(i)}"><img src="/badges/download-on-the-app-store.svg" alt="{e(x["download"])}: {n}, App Store" width="144" height="48"></a>'
    phone = "/shared/home/studio-phone.webp" if en else f"/shared/home/phone/{s}.webp"
    W = [("cam", "Aki Cam", url(s, "aki-camera"), "/aki-camera/app-icon.webp?v=341", "Your world, *on film.*" if en else x["h1"], EN_CAM if en else C[s]["tagline"], badge(6825324464, "Aki Cam"),
          '<img class="bg" src="/aki-camera/assets/cam331/kyoto.webp" srcset="/aki-camera/assets/cam331/kyoto-sm.webp 780w, /aki-camera/assets/cam331/kyoto.webp 1440w" sizes="100vw" width="1440" height="2160" fetchpriority="high" alt="">',
          '<img class="ph" src="/aki-camera/assets/cam331/kyoto-phone.webp" width="840" height="1717" alt="Aki Cam, iPhone">'),
         ("studio", "Aki Studio", url(s, "aki-studio"), "/aki-studio/favicon-app.png", "Every photo, *the color of film.*" if en else HL[s], EN_STUDIO if en else sentence(D[s]["description"].split("\n\n")[0]), badge(6812669869, "Aki Studio"),
          '<img class="bg" src="/aki-studio/assets/s/open/flower-4.webp" srcset="/aki-studio/assets/s/open/flower-4-sm.webp 640w, /aki-studio/assets/s/open/flower-4.webp 1324w" sizes="100vw" width="1324" height="1656" alt="">',
          f'<img class="ph" src="{phone}" width="640" height="1340" loading="lazy" alt="Aki Studio, iPhone">'),
         ("gazette", "Aki Gazette", "/aki-gazette/", "/aki-gazette/app-icon.png", t["gh"], t["gp"], badge(6820899142, "Aki Gazette"),
          '<div class="bg sheets" aria-hidden="true"><img src="/aki-gazette/composition-cover-480.webp" width="480" height="600" loading="lazy" alt=""><img src="/aki-gazette/composition-quiet-480.webp" width="480" height="600" loading="lazy" alt=""><img src="/aki-gazette/composition-angular-480.webp" width="480" height="600" loading="lazy" alt=""></div>',
          '<div class="ph device"><img src="/shared/home/gazette.webp" width="600" height="1304" loading="lazy" alt="Aki Gazette, iPhone"></div>'),
         ("oyasumi", "Oyasumi", "/oyasumi/", "/oyasumi/assets/app-icon.webp?v=2", t["oh"], t["op"], "",     # not on the App Store yet: no badge
          '<img class="bg px" src="/oyasumi/assets/scene-lakeside.webp?v=1" width="640" height="275" loading="lazy" alt="">',
          '<div class="ph scenes" aria-hidden="true"><img src="/oyasumi/assets/scene-city-rain.webp?v=2" width="216" height="444" loading="lazy" alt=""><img src="/oyasumi/assets/scene-distant-fireworks.webp?v=2" width="216" height="444" loading="lazy" alt=""><img src="/oyasumi/assets/scene-ocean-waves.webp?v=2" width="216" height="444" loading="lazy" alt=""></div>')]
    if not GAZETTE: W = [w for w in W if w[0] != "gazette"]
    only = lambda u: "" if en or not u.startswith(("/aki-gazette", "/oyasumi")) else ' hreflang="en"'
    see = lambda n: e(t["see"].replace("{app}", n))
    worlds = "".join(f'''
    <article class="world{" open" if i == 0 else ""}" data-w="{k}">
      {bg}
      <button type="button" class="tap" aria-expanded="{"true" if i == 0 else "false"}" aria-label="{n}"></button>
      <p class="name"><img src="{ic}" width="44" height="44" alt=""><span>{n}</span></p>
      <div class="say"><h2>{star(h)}</h2><p>{e(p)}</p><div class="go"><a class="pill" href="{u}"{only(u)}>{see(n)}</a>{b}</div></div>
      {ph}
    </article>''' for i, (k, n, u, ic, h, p, b, bg, ph) in enumerate(W))
    ld = {"@context": "https://schema.org", "@graph": [{"@type": "WebSite", "@id": SITE + "/#site", "name": "Aki", "url": SITE + "/", "publisher": {"@id": SITE + "/#aki"}}, {"@type": "WebPage", "@id": canon + "#page", "url": canon, "name": title, "description": desc, "inLanguage": code(s), "isPartOf": {"@id": SITE + "/#site"}},
          {"@type": "Organization", "@id": SITE + "/#aki", "name": "Aki", "url": SITE + "/", "logo": SITE + "/aki-camera/app-icon.png", "email": "akistudio.mobile@gmail.com"}, {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": w[1], "url": SITE + w[2]} for i, w in enumerate(W)]}]}
    picker = f'<details class="langs"><summary aria-label="{e(x["language"])}">{GLOBE}</summary><ul>' + "".join(f'<li><a href="{url(o)}" lang="{code(o)}" hreflang="{code(o)}" data-lang="{o}"{" aria-current=" + chr(34) + "page" + chr(34) if o == s else ""}>{e(ui(o)["autonym"])}</a></li>' for o in ORDER) + "</ul></details>"
    cls = " ".join(["no-js"] + ([] if en else ["loc"]) + ([] if s in WEST else ["sys"]) + (["upright"] if s in UPRIGHT else []))
    cam, stu = W[0][2], W[1][2]; v = t["v"]
    GAZ = '<li><a href="/aki-gazette/" hreflang="en">Aki Gazette</a></li>' if GAZETTE else ""
    foot = (f'''  <h2 class="label">Aki Cam in your language</h2>
  <!-- cam-languages -->{links("aki-camera", "data-l", "cam-languages")}<!-- /cam-languages -->
  <h2 class="label second">Aki Studio in your language</h2>
  {links("aki-studio", "data-l", "lang-list")}
''' if en else f'''  <ul class="lang-list"><li><a href="{cam}">Aki Cam</a></li><li><a href="{stu}">Aki Studio</a></li>{GAZ}<li><a href="/oyasumi/" hreflang="en">Oyasumi</a></li></ul>
''')
    out = f'''<!doctype html>
<html lang="{code(s)}" class="{cls}">
<head>
<meta charset="utf-8">
<script>document.documentElement.classList.replace('no-js','js')</script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0b0b0c">
<meta name="color-scheme" content="dark">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{canon}">
{alternates()}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Aki">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(plain(t["h1"]) + " " + t["sub"])}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="{SITE}/shared/home/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="/aki-camera/favicon-tab.svg?v=20261221">
<link rel="apple-touch-icon" href="/aki-camera/app-icon.png?v=341">
<link rel="preload" as="image" href="/aki-camera/assets/cam331/kyoto.webp" imagesrcset="/aki-camera/assets/cam331/kyoto-sm.webp 780w, /aki-camera/assets/cam331/kyoto.webp 1440w" imagesizes="100vw" fetchpriority="high">
<link rel="stylesheet" href="/aki-camera/assets/app.css?v=20261224">
<link rel="stylesheet" href="/shared/home.css?v={V}">
<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False)}
</script>
</head>
<body class="home">
<a class="skip" href="#main">{e(x["skip"])}</a>
<header class="top">
  <a class="brand" href="{url(s)}" aria-label="Aki"><span lang="ja">アキ</span></a>
  <nav id="site-nav">{"".join(f'<a href="{w[2]}"{only(w[2])}>{w[1]}</a>' for w in W)}</nav>
  {picker}
  <button class="menu" aria-label="{e(x["menu"])}" aria-controls="site-nav" aria-expanded="false"><span></span><span></span></button>
</header>
<main id="main">
  <section class="worlds" aria-labelledby="home-title">
    <div class="row">{worlds}
    </div>
    <div class="plate"><h1 id="home-title">{star(t["h1"])}</h1><p>{e(t["sub"])}</p></div>
  </section>

  <section class="same" aria-labelledby="same-title">
    <div class="ribbons" aria-hidden="true">{"".join(ribbon(r) for r in ROWS)}</div>
    <div class="same-in">
      <img class="l" src="/aki-camera/assets/cam331/kyoto-phone.webp" width="840" height="1717" loading="lazy" alt="Aki Cam, iPhone">
      <div data-reveal><p class="eyebrow">Aki Cam + Aki Studio</p><h2 id="same-title">{star(t["sh"])}</h2><p class="lede">{e(t["sp"])}</p>
        <p class="go"><a class="pill" href="{cam}#looks">{"Shoot with a Look" if en else "Aki Cam"}</a><a class="pill line" href="{stu}#looks">{"Edit with a Look" if en else "Aki Studio"}</a></p></div>
      <img class="r" src="{phone}" width="640" height="1340" loading="lazy" alt="Aki Studio, iPhone">
    </div>
  </section>

  <section class="sec keep" aria-labelledby="keep-title">
    <div class="wrap"><div class="head center" data-reveal><h2 id="keep-title">{star(t["vh"])}</h2></div>
    <ul class="vows" data-reveal>{"".join(f"<li><b>{e(w)}</b></li>" for w in v)}</ul></div>
  </section>
</main>
<footer class="foot"><div class="wrap">
{foot}  <p class="fine-line"><a href="mailto:akistudio.mobile@gmail.com">{e(x["contact"])}</a> &middot; &copy; Aki &middot; <span lang="en">Apple, iPhone and iPad are trademarks of Apple Inc. App Store is a service mark of Apple Inc.</span></p>
</div></footer>
<script defer src="/shared/home.js?v={V}"></script>
<script src="/shared/languages.js?v={V}" defer></script>
</body>
</html>
'''
    assert GAZETTE or "azette" not in out
    assert "portfolio" not in out and "photographer" not in out.lower()
    p = os.path.join(ROOT, url(s).strip("/"), "index.html"); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "w", encoding="utf-8", newline="\n").write(out)

for s in ORDER: page(s)
p = os.path.join(ROOT, "sitemap.xml"); sm = open(p, encoding="utf-8").read(); sm = re.sub(r"\n\s*<url>\s*<loc>https://akiaruki\.github\.io/(?:[a-z]{2}(?:-[a-z]+)?/)?</loc>.*?</url>", "", sm, flags=re.S)
sm = re.sub(r"(<urlset[^>]*>)", lambda m: m[1] + "".join(f"\n  <url><loc>{SITE}{url(s)}</loc><lastmod>{DATE}</lastmod></url>" for s in ORDER), sm, count=1); open(p, "w", encoding="utf-8", newline="\n").write(sm)
print(len(ORDER), "homepages")
