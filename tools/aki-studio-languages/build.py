"""Writes the Aki Studio page in every language from the App Store text (text.json here) and the interface words of the Aki Cam pages.
One design: aki-camera/assets/app.css plus aki-studio/page.css. Pictures: aki-studio/assets/v2/<language>/01..10.webp (pictures.py).
Usage: python tools/aki-studio-languages/build.py [folder to write into, default the site itself]"""
import html, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, "..", "..")); OUT = sys.argv[1] if len(sys.argv) > 1 else ROOT
SITE = "https://akiaruki.github.io"; DATE = "2026-12-23"; VERSION = "20261223"
D = json.load(open(os.path.join(HERE, "text.json"), encoding="utf-8"))                      # slug -> name, subtitle, promo, description, heads, subs
C = json.load(open(os.path.join(HERE, "..", "aki-camera-languages", "text.json"), encoding="utf-8"))
HREF = {"es": ["es", "es-ES"], "es-mx": ["es-MX", "es-US", "es-AR", "es-CO", "es-CL", "es-PE"], "fr-ca": ["fr-CA"], "pt-br": ["pt", "pt-BR"], "pt-pt": ["pt-PT"],
        "no": ["no", "nb"], "zh-hans": ["zh-Hans", "zh-CN", "zh-SG"], "zh-hant": ["zh-Hant", "zh-TW", "zh-HK"]}
LANG = {"es-mx": "es-419", "fr-ca": "fr-CA", "pt-br": "pt-BR", "pt-pt": "pt-PT", "zh-hans": "zh-Hans", "zh-hant": "zh-Hant", "no": "nb"}
WEST = {"en", "ca", "da", "de", "es", "es-mx", "fi", "fr", "fr-ca", "id", "it", "ms", "nl", "no", "pt-br", "pt-pt", "sv"}
UPRIGHT = {"ja", "ko", "zh-hans", "zh-hant", "th", "hi", "vi"}
EN = {"skip": "Skip to content", "download": "Get", "privacy": "Privacy", "support": "Support", "contact": "Contact", "language": "Language", "menu": "Menu", "autonym": "English", "english_only": "", "h_get": "Ready for *your first photo?*"}
e = lambda s: html.escape(s, quote=True)
ui = lambda s: EN if s == "en" else C[s]["text"]
code = lambda s: LANG.get(s, s)
url = lambda s, app="aki-studio": f"/{app}/" if s == "en" else f"/{s}/{app}/"
ORDER = ["en"] + sorted((s for s in D if s != "en"), key=lambda s: ui(s)["autonym"].casefold())

def write(p, s):
    p = os.path.join(OUT, p); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "w", encoding="utf-8", newline="\n").write(s)
def join(slug, h):
    """The store pictures break a compound over two lines ("Farb-" "mixer"); here it is one word again."""
    a, b = h[0], h[1] if len(h) > 1 else ""
    if not b: return f"<em>{e(a)}</em>", a
    if a.endswith("-") and not b[:1].isupper() and not (slug == "nl" and b == "editor"): return f"{e(a[:-1])}<em>{e(b)}</em>", a[:-1] + b
    gap = "" if a.endswith("-") or slug in ("ja", "zh-hans", "zh-hant") else " "
    return f"{e(a)}{gap}<em>{e(b)}</em>", a + gap + b
def star(s):
    a, b, c = s.split("*"); return f"{e(a)}<em>{e(b)}</em>{e(c)}"
def parts(d):
    P = [p.split("\n") for p in d["description"].split("\n\n")]; assert len(P) == 11, len(P)
    return P[0][0], [(re.sub(r"^[■◆●\s]+", "", p[0]), p[1:]) for p in P[1:10]]
def alternates():
    out = [f'<link rel="alternate" hreflang="x-default" href="{SITE}/aki-studio/">', f'<link rel="alternate" hreflang="en" href="{SITE}/aki-studio/">']
    return "\n".join(out + [f'<link rel="alternate" hreflang="{h}" href="{SITE}{url(s)}">' for s in ORDER[1:] for h in HREF.get(s, [s])])
GLOBE = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><ellipse cx="12" cy="12" rx="4" ry="9"/></svg>'
def picker(cur):
    items = "".join(f'<li><a href="{url(s)}" lang="{code(s)}" hreflang="{code(s)}" data-lang="{s}"{" aria-current=" + chr(34) + "page" + chr(34) if s == cur else ""}>{e(ui(s)["autonym"])}</a></li>' for s in ORDER)
    return f'<details class="langs"><summary aria-label="{e(ui(cur)["language"])}">{GLOBE}</summary><ul>{items}</ul></details>'

def page(slug):
    d, x = D[slug], ui(slug); intro, S = parts(d); H = {k: join(slug, v) for k, v in d["heads"].items()}
    canon = SITE + url(slug); store = f"https://apps.apple.com/app/apple-store/id6812669869?pt=129466944&amp;ct=site-studio-{slug}&amp;mt=8"; title = f'{d["name"]} | {d["subtitle"]}'
    pic = lambda n, lazy=True, w=560: f'<img src="/aki-studio/assets/v2/{slug}/{n}.webp" width="{w}" height="{round(w * 2622 / 1206)}" {"loading=" + chr(34) + "lazy" + chr(34) if lazy else "fetchpriority=" + chr(34) + "high" + chr(34)} decoding="async" alt="{e(H[n][1])}. {e(d["subs"][n])}">'
    ld = {"@context": "https://schema.org", "@type": "SoftwareApplication", "@id": canon + "#app", "name": d["name"], "alternateName": "Aki Studio", "operatingSystem": "iOS, iPadOS", "applicationCategory": "MultimediaApplication", "applicationSubCategory": "Photo editor",
          "url": canon, "inLanguage": code(slug), "installUrl": "https://apps.apple.com/app/id6812669869", "image": f"{SITE}/aki-studio/assets/v2/{slug}/cover.jpg", "description": intro, "featureList": [H[n][1] for n in sorted(H)], "author": {"@type": "Organization", "name": "Aki", "url": SITE + "/"}}
    def block(i, pics, sec, extra=""):
        head, body = S[sec]
        return f'''<section class="sec st-row{" flip" if i % 2 else ""}" aria-labelledby="h{pics[0]}">
  <div class="wrap">
    <div class="st-copy">{f'<p class="eyebrow">{e(head)}</p>' if sec else ""}<h2 id="h{pics[0]}">{H[pics[0]][0]}</h2>{"".join(f'<p class="lede">{e(p)}</p>' for p in body)}{extra}</div>
    <div class="st-pics n{len(pics)}">{"".join(pic(n) for n in pics)}</div>
  </div>
</section>'''
    cam = f'<p class="st-cam"><a href="{url(slug, "aki-camera")}">{e(d["subs"]["02"])}</a></p>'
    rows = "\n".join([block(0, ["02", "07"], 0, cam), block(1, ["03", "10"], 1), block(2, ["05", "08"], 2), block(3, ["04"], 3), block(4, ["06"], 4), block(5, ["09"], 5)])
    card = lambda i, n=9: f'<div class="card"><h3>{e(S[i][0])}</h3>{"".join(f"<p>{e(p)}</p>" for p in S[i][1][:n])}</div>'   # the purchase terms stay in the App Store
    cls = " ".join(["studio"] + ([] if slug in WEST else ["sys"]) + (["upright"] if slug in UPRIGHT else []))
    out = f'''<!doctype html>
<html lang="{code(slug)}" class="{cls}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-itunes-app" content="app-id=6812669869">
<meta name="theme-color" content="#0b0b0c">
<meta name="color-scheme" content="dark">
<title>{e(title)}</title>
<meta name="description" content="{e(d["promo"])}">
<link rel="canonical" href="{canon}">
{alternates()}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Aki Studio">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(d["promo"])}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="{SITE}/aki-studio/assets/v2/{slug}/cover.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="/aki-studio/favicon-tab.svg?v=20261104">
<link rel="apple-touch-icon" href="/aki-studio/favicon-app.png">
<link rel="stylesheet" href="/aki-camera/assets/app.css?v=20261222">
<link rel="stylesheet" href="/aki-studio/page.css?v={VERSION}">
<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=1).replace("</", "<" + chr(92) + "/")}
</script>
</head>
<body class="st">
<a class="skip" href="#main">{e(x["skip"])}</a>
<header class="top">
  <a class="brand" href="#main" aria-label="Aki Studio"><img src="/aki-studio/favicon-app.png" width="44" height="44" alt="">Aki Studio</a>
  {picker(slug)}
  <a class="store" href="{store}" aria-label="{e(x["download"])}: Aki Studio, App Store"><span>{e(x["download"])}</span></a>
</header>
<main id="main">
<section class="st-hero">
  <div class="wrap">
    <div><h1>{H["01"][0]}</h1><p class="lede">{e(intro)}</p><p class="st-get"><a class="app-store-badge" href="{store}"><img src="/badges/download-on-the-app-store.svg" alt="{e(x["download"])}, App Store" width="180" height="60"></a></p></div>
    {pic("01", False, 600)}
  </div>
</section>
{rows}
<section class="sec"><div class="wrap st-cards">{card(6)}{card(7, 3)}{card(8)}</div></section>
<section class="sec st-end"><div class="wrap"><h2>{star(x["h_get"])}</h2><a class="app-store-badge" href="{store}"><img src="/badges/download-on-the-app-store.svg" alt="{e(x["download"])}, App Store" width="180" height="60" loading="lazy"></a></div></section>
</main>
<footer class="st-foot"><div class="wrap"><nav><a href="/aki-studio/support.html" hreflang="en">{e(x["support"])}</a><a href="/aki-studio/privacy.html" hreflang="en">{e(x["privacy"])}</a><a href="mailto:akistudio.mobile@gmail.com">{e(x["contact"])}</a><a href="{url(slug, "aki-camera")}">Aki Cam</a><a href="/">Aki</a></nav>{f"<p>{e(x['english_only'])}</p>" if x["english_only"] else ""}<p lang="en">Apple, iPhone and iPad are trademarks of Apple Inc. App Store is a service mark of Apple Inc.</p></div></footer>
<script src="/shared/languages.js?v=20261222" defer></script>
</body>
</html>
'''
    write(url(slug).strip("/") + "/index.html", out)

for s in ORDER: page(s)
sm = open(os.path.join(ROOT, "sitemap.xml"), encoding="utf-8").read(); sm = re.sub(r"\n  <url><loc>[^<]*/(?:[a-z-]+/)?aki-studio/</loc>.*?</url>", "", sm)
write("sitemap.xml", sm.replace("\n</urlset>", "".join(f"\n  <url><loc>{SITE}{url(s)}</loc><lastmod>{DATE}</lastmod></url>" for s in ORDER) + "\n</urlset>"))
print(len(ORDER), "pages")
