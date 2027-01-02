"""Writes the Aki Studio page in every language: the App Store text (text.json), the app's own words (words.json), the headline (headline.json) and the interface words of the Aki Cam pages.
One design: aki-camera/assets/app.css plus aki-studio/page.css and aki-studio/assets/page.js. Every demo swaps finished pictures (aki-studio/assets/s). No version numbers, no formulas, no Look values on the page.
Usage: python tools/aki-studio-languages/build.py [folder to write into, default the site itself]"""
import html, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, "..", "..")); OUT = sys.argv[1] if len(sys.argv) > 1 else ROOT
SITE = "https://akiaruki.github.io"; DATE = "2027-01-02"; VERSION = "20270102b"
D = json.load(open(os.path.join(HERE, "text.json"), encoding="utf-8"))                      # slug -> name, subtitle, promo, description, heads, subs
W = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8")); HL = json.load(open(os.path.join(HERE, "headline.json"), encoding="utf-8"))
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

LOOKS = [("Aki", "アキ", "aki", "kiyomizu", [("名残", "Nagori"), ("胡桃", "Kurumi"), ("白雪", "Shirayuki"), ("朝凪", "Asanagi"), ("晴れ", "Hare"), ("若葉", "Wakaba"), ("黄金", "Kogane"), ("時雨", "Shigure")]),
         ("Ryn", "リン", "rin", "lane", [("霧", "Kiri"), ("潮", "Shio"), ("琥珀", "Kohaku"), ("古色", "Koshoku"), ("銀", "Gin"), ("藤", "Fuji"), ("紅", "Kurenai"), ("蒼", "Ao"), ("黄", "Ki"), ("橙", "Daidai"), ("曙", "Akebono")]),
         ("Film", "Film", "film", "", [("", n) for n in "Prism Highland Silk Pressroom Cornerstore Studio Luster Carmine Silverglass Trueprint".split()]),
         ("Cinematic", "Cinematic", "cinematic", "", [("", n) for n in "Rosette Neon Copper Harvest Cobalt Terminal Twilight Vermilion Badlands Steel".split()]),
         ("Dark", "Dark", "dark", "", [("", n) for n in "Burgundy Espresso Olive Emerald Navy Onyx".split()]),
         ("Pastel", "Pastel", "pastel", "", [("", n) for n in "Sakura Marigold Daffodil Clover Bluebell Lavender".split()]),
         ("B&W", "B&W", "bw", "", [("", n) for n in "Chalk Silver Noir Mono Platinum Ivory".split()]),
         ("Daily", "Daily", "daily", "", [("", n) for n in "Daymark Brightside Terracotta Breeze Verdant".split()]),
         ("Spring", "Spring", "spring", "", [("花明り", "Hanaakari"), ("花曇", "Hanagumori"), ("麗か", "Uraraka"), ("春雨", "Harusame"), ("菜の花", "Nanohana"), ("朧夜", "Oboroyo")]),
         ("Summer", "Summer", "summer", "", [("炎天", "Enten"), ("西日", "Nishibi"), ("晩夏", "Banka"), ("青嵐", "Aoarashi"), ("梅雨", "Tsuyu"), ("短夜", "Mijikayo")]),
         ("Autumn", "Autumn", "autumn", "", [("照葉", "Teriha"), ("夕紅葉", "Yūmomiji"), ("稲穂", "Inaho"), ("野分", "Nowaki"), ("月夜", "Tsukiyo"), ("夜長", "Yonaga")]),
         ("Winter", "Winter", "winter", "", [("冬晴", "Fuyubare"), ("寒椿", "Kantsubaki"), ("冬木立", "Fuyukodachi"), ("雪明り", "Yukiakari"), ("冬夕焼", "Fuyuyūyake"), ("聖夜", "Seiya")])]
FX = [("halation", "Halation", "halation"), ("mist", "Mist", "mist"), ("lightleak", "Light leaks", "lightLeak"), ("filmburn", "Film burn", "filmBurn"), ("dust", "Dust & scratches", "dust"), ("infrared", "Infrared", "infrared"), ("fisheye", "Fisheye", "fisheye"),
      ("motionblur", "Motion blur", "motionBlur"), ("zoomblur", "Zoom blur", "zoomBlur"), ("fringe", "Color fringing", "fringe"), ("anamorphic", "Anamorphic streaks", "anamorphic"), ("star", "Star filter", "star"), ("newsprint", "Newsprint", "newsprint")]
OPEN_FX = ["infrared", "fringe", "mist", "halation", "star", "anamorphic", "lightleak", "newsprint"]
TOOLS = ["contrast", "highlights", "shadows", "warmth", "vibrance", "clarity", "dehaze"]
# The finished line drawn over the photo for each curve.
CURVES = [('soft', 'M0 100C8.3 93.3 16.7 88.2 25.0 80.0C33.3 71.8 41.7 58.1 50.0 48.0C58.3 37.9 66.7 26.7 75.0 19.0C83.3 11.3 91.7 6.3 100 0'), ('strong', 'M0 100C8.3 95.7 16.7 93.4 25.0 87.0C33.3 80.6 41.7 62.5 50.0 50.0C58.3 37.5 66.7 18.1 75.0 12.0C83.3 5.9 91.7 4.0 100 0'), ('faded', 'M0 86.0C8.3 81.0 16.7 76.8 25.0 71.0C33.3 65.2 41.7 57.3 50.0 50.0C58.3 42.7 66.7 33.9 75.0 27.0C83.3 20.1 91.7 14.3 100 8.0'), ('bright', 'M0 98.0C8.3 86.7 16.7 74.4 25.0 64.0C33.3 53.6 41.7 43.1 50.0 35.0C58.3 26.9 66.7 19.6 75.0 14.0C83.3 8.4 91.7 4.7 100 0'), ('night', 'M0 100C8.3 96.0 16.7 93.1 25.0 88.0C33.3 82.9 41.7 75.1 50.0 67.0C58.3 58.9 66.7 48.0 75.0 38.0C83.3 28.0 91.7 17.3 100 7.0')]
CREDITS = [("Ryn", None, "Euryops daisy"), ("Ajaykumar Kannan", "https://unsplash.com/photos/a-majestic-torii-gate-stands-against-the-night-sky-uzeKRa6BhME", "Miyajima"), ("Bean JP", None, "Blossoms and daffodils"), ("Cotton116", None, "Bare trees in snow"), ("Cuvii", "https://unsplash.com/photos/wroMM17jKVk", "Otaru"), ("Felix Kühn", None, "Tokyo in the rain"), ("Fumiaki Hayashi", None, "Shrine at night"), ("Gije Cho", None, "Kyoto lane"), ("Kevin Charit", "https://unsplash.com/photos/a-view-of-a-snow-covered-mountain-through-the-trees-Yer1vA_pygo", "Mount Fuji"),
           ("Lam N", None, "Kiyomizu, Kyoto"), ("Mak_ jp", None, "Evening sun"), ("Merve Katmerlikaya", "https://www.pexels.com/photo/back-view-of-a-person-sitting-on-a-bench-in-front-of-the-sea-20285396/", "Bench by the sea"), ("Nguyen Khiem", "https://unsplash.com/photos/iCTD8IAl39Y", "Kyoto"), ("Only BoA", "https://unsplash.com/photos/-JBnjx4ISNQ", "Streetcar in snow"), ("Patrick Nguyen", "https://unsplash.com/photos/a-river-running-through-a-lush-green-forest-VGrdP0lBXnM", "Arashiyama"), ("PHANUPHONG PAOTHONG", None, "Tokyo"), ("Soichiro Ito", "https://unsplash.com/photos/a-lush-green-hillside-covered-in-lots-of-trees-ryJE9g01Uvs", "Rice terraces"), ("Yosuke Ota", "https://unsplash.com/photos/a-field-of-sunflowers-with-a-blue-sky-in-the-background-MoLHa0jVx7U", "Sunflowers")]
FAQ = [("What is Aki Studio?", "A photo editor for iPhone and iPad with film Looks, light and color tools, tone curves, a color mixer, film and lens effects, frames, a date stamp and batch editing."),
       ("Do I need to pay to use it?", "No. Basic needs no purchase: the Daily and B&W Looks, every editing tool, crop, frames, the date stamp, LUT import, and full-resolution JPEG, PNG and WebP export with no watermark. Aki Studio Pro adds all 86 Looks, the 13 effects and batch editing."),
       ("Can I edit many photos at once?", "Yes. With Pro you can edit up to nine photos together. The same edit goes on every photo, while each keeps its own crop, frame and date."),
       ("Does it open RAW photos?", "Yes, supported RAW photos and 48 MP images from Photos or Files. File and camera compatibility varies."),
       ("Are my photos uploaded?", "No. Photos and edits are processed on your device. There are no ads, no account and no tracking, and your original is never changed."),
       ("Are these the same Looks as in Aki Cam?", "Yes. All 86 Looks are in both apps, so a photo edited in Aki Studio can match one taken with Aki Cam."),
       ("Are the pictures on this page made with the app?", "They are existing photographs, edited on a computer for this page with Aki Studio’s Looks and effects and a preview of its tools. Results in the app depend on your photo.")]
file_of = lambda n: re.sub("[^a-z]", "", n.lower().replace("ū", "u"))
A = "/aki-studio/assets/s/"

def whole(s): return re.sub("アキ|リン", lambda m: f"<span class=\"nb\">{m[0]}</span>", s)
def evergreen(s):
    """The App Store's promotional line without its "New in ..." opening."""
    s = re.split("[:：]", s, maxsplit=1)[1].strip(); assert not re.search(r"\d\.\d", s), s
    return s[0].upper() + s[1:]

def FILM_WORDS(slug):
    """Pause and Play, as the Aki Cam page says them."""
    def look(x, k):
        if isinstance(x, dict):
            if k in x: return x[k]
            for v in x.values():
                r = look(v, k)
                if r: return r
    return (look(C.get(slug, {}), "Pause") or "Pause", look(C.get(slug, {}), "Play") or "Play")

def page(slug):
    d, x = D[slug], ui(slug); intro, S = parts(d); H = {k: join(slug, v) for k, v in d["heads"].items()}; sub = {k: e(v) for k, v in d["subs"].items()}
    t = lambda k: k if slug == "en" else W["words"][slug].get(k, k); T_ = lambda k: e(t(k)); cam = C.get(slug, {})
    m = re.match(r'(.+?[.。।])\s*(.+)$', intro, re.S); first, rest = (e(m[1]), e(m[2])) if m else (e(intro), '')
    desc = EN_DESC if slug == "en" else evergreen(d["promo"]); canon = SITE + url(slug); store = f"https://apps.apple.com/app/apple-store/id6812669869?pt=129466944&amp;ct=site-studio-{slug}&amp;mt=8"; title = f'{d["name"]} | {d["subtitle"]}'
    icon = lambda k, s=24: f'<svg viewBox="0 0 24 24" width="{s}" height="{s}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{W["icons"][k]}</svg>'
    badge = lambda ex="": f'<a class="app-store-badge" href="{store}"><img src="/badges/download-on-the-app-store.svg" alt="{e(x["download"])}, App Store" width="156" height="52"{ex}></a>'
    name = lambda k, r: f'<span lang="ja">{k}</span> {r}' if k else r
    ld = {"@context": "https://schema.org", "@type": "SoftwareApplication", "@id": canon + "#app", "name": d["name"], "alternateName": "Aki Studio", "operatingSystem": "iOS, iPadOS", "applicationCategory": "MultimediaApplication", "applicationSubCategory": "Photo editor",
          "url": canon, "inLanguage": code(slug), "installUrl": "https://apps.apple.com/app/id6812669869", "image": f"{SITE}/aki-studio/assets/v2/{slug}/cover.jpg", "description": intro, "featureList": [H[n][1] for n in sorted(H)], "author": {"@type": "Organization", "name": "Aki", "url": SITE + "/"}}
    if slug == "en": ld = {"@context": "https://schema.org", "@graph": [{k: v for k, v in ld.items() if k != "@context"}, {"@type": "FAQPage", "@id": canon + "#faq", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}]}
    note = "Try it here. Every picture was finished before it reached this page; in the app, the result depends on your photo." if slug == "en" else x["note_sketch"]
    data = {"base": A, "ui": A + "ui/" + slug + "/", "scenes": [
        {"key": "flower", "ui": "01", "kind": "strip", "rect": [24, 398, 1158, 1448], "names": [f"{k} {r}" for k, r in LOOKS[0][4]], "short": [r for _, r in LOOKS[0][4]], "start": 4, "tiles": "open/flower-row.webp"},
        {"key": "shore", "ui": "03", "kind": "dial", "rect": [27, 354, 1152, 1536], "label": t("Exposure"), "min": -1.2, "max": 1.2, "def": 0, "full": 2, "ev": 1, "start": .2},
        {"key": "field", "ui": "05", "kind": "dial", "rect": [91, 354, 1024, 1536], "label": t("Saturation"), "min": -90, "max": 90, "def": 0, "full": 100, "start": 45},
        {"key": "night", "ui": "04", "kind": "strip", "rect": [91, 354, 1024, 1536], "files": ["fx/" + f for f in OPEN_FX], "names": [t(n) for f in OPEN_FX for k, n, _ in FX if k == f], "art": [a for f in OPEN_FX for k, _, a in FX if k == f], "start": 4}],
        "find": [[t(q), [[t(W["tools"][k][0]), t(W["tools"][k][1]) if W["tools"][k][1] else "", W["icons"][k]] for k in l]] for q, l in W["find"]]}
    tabs = "".join(f'<button type="button" class="col" data-col="{c}" aria-pressed="{"true" if i == 0 else "false"}"><b{" lang=" + chr(34) + "ja" + chr(34) if c in ("aki", "rin") else ""}>{e(t(n) if k in ("Spring", "Summer", "Autumn", "Winter") else n)}</b><small>{len(l)}</small></button>' for i, (k, n, c, _, l) in enumerate(LOOKS))
    rows = "".join(f'<div class="tiles" data-col="{c}" role="group" aria-label="{e(n)}"{"" if i == 0 else " hidden"}>' + "".join(f'<button type="button" class="tile" data-f="{file_of(r)}" data-n="{(k + " " + r).strip()}" aria-pressed="{"true" if (c, r) == ("aki", "Kogane") else "false"}"><i style="--i:{j};--n:{len(l)};--row:url({A}looks/row-{c}.webp)"></i><span>{name(k, r)}</span></button>' for j, (k, r) in enumerate(l)) + "</div>" for i, (_, n, c, _, l) in enumerate(LOOKS))
    nav = [("#looks", t("Looks")), ("#edit", t("Edit")), ("#color", H["05"][1]), ("#effects", t("Effects")), ("#together", H["06"][1]), ("#plans", {"en": "Basic & Pro"}.get(slug, "Pro"))]
    phone = lambda cls, body: f'<div class="phone {cls}"><div class="screen">{body}</div></div>'
    faq = "" if slug != "en" else f"""<section class="sec" id="faq" aria-labelledby="faq-title"><div class="wrap"><div class="head center" data-reveal><p class="eyebrow">Questions</p><h2 id="faq-title">Good to <em>know.</em></h2></div><div class="faq" data-reveal>{"".join(f"<details><summary>{e(q)}</summary><p>{e(a)}</p></details>" for q, a in FAQ)}</div></div></section>"""
    packs = cam.get("plan_packs") or "Buy one collection once and keep it. A pack unlocks only the Looks of its collection. Pro includes every pack."
    cls = " ".join(["studio", "no-js"] + (["loc"] if slug != "en" else []) + ([] if slug in WEST else ["sys"]) + (["upright"] if slug in UPRIGHT else []))
    out = f"""<!doctype html>
<html lang="{code(slug)}" class="{cls}">
<head>
<meta charset="utf-8">
<script>document.documentElement.classList.replace('no-js','js')</script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-itunes-app" content="app-id=6812669869">
<meta name="theme-color" content="#0b0b0c">
<meta name="color-scheme" content="dark">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{canon}">
{alternates()}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Aki Studio">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="{SITE}/aki-studio/assets/v2/{slug}/cover.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="/aki-studio/favicon-tab.svg?v=20261104">
<link rel="apple-touch-icon" href="/aki-studio/favicon-app.png">
<link rel="preload" as="image" href="/aki-studio/assets/film/open.webp" fetchpriority="high">
<link rel="stylesheet" href="/aki-camera/assets/app.css?v={VERSION}">
<link rel="stylesheet" href="/aki-studio/page.css?v={VERSION}">
<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=1).replace("</", "<" + chr(92) + "/")}
</script>
</head>
<body class="st">
<a class="skip" href="#main">{e(x["skip"])}</a>
<header class="top">
  <a class="brand" href="#main" aria-label="Aki Studio"><img src="/aki-studio/favicon-app.png" width="44" height="44" alt="">Aki Studio</a>
  <nav id="site-nav">{"".join(f'<a href="{h}">{e(n)}</a>' for h, n in nav)}</nav>
  {picker(slug)}
  <a class="store" href="{store}" aria-label="{e(x["download"])}: Aki Studio, App Store"><span>{e(x["download"])}</span></a>
  <button class="menu" aria-label="{e(x["menu"])}" aria-controls="site-nav" aria-expanded="false"><span></span><span></span></button>
</header>
<main id="main">
<section class="cine" id="open" aria-labelledby="hero-title">
  <div class="cine-film"><video muted playsinline preload="none" tabindex="-1" aria-hidden="true" poster="/aki-studio/assets/film/open.webp" data-film="/aki-studio/assets/film/"></video></div>
  <div class="cine-copy">
    <h1 id="hero-title">{star(HL[slug])}</h1>
    <div class="actions">{badge()}</div>
  </div>
  <button class="cine-hold" type="button" data-pause="{e(x.get("Pause") or cam.get("Pause") or FILM_WORDS(slug)[0])}" data-play="{e(x.get("Play") or cam.get("Play") or FILM_WORDS(slug)[1])}" aria-label="{e(x.get("Pause") or cam.get("Pause") or FILM_WORDS(slug)[0])}" hidden><svg viewBox="0 0 16 16" aria-hidden="true"><path class="p" d="M4 3h3v10H4zM9 3h3v10H9z"/><path class="g" d="M5 3v10l8-5z"/></svg></button>
</section>

<section class="ed" id="photo" aria-labelledby="photo-title">
  <div class="ed-photo"><img class="on" src="{A}open/flower-4.webp" srcset="{A}open/flower-4-sm.webp 640w, {A}open/flower-4.webp 1324w" sizes="100vw" width="1324" height="1656" alt="{H["01"][1]}. {sub["01"]}"></div>
  <div class="ed-shade"></div>
  <div class="ed-grid">
    <div class="ed-copy">
      <h2 id="photo-title">{H["01"][0]}</h2>
      <p>{first}<span class="rest"> {rest}</span></p>
    </div>
    <div class="ed-rig">{phone("live", f'<img class="ui" src="{A}ui/{slug}/01.webp" width="640" height="1391" alt=""><div class="shot"></div><div class="pdial" aria-hidden="true"><p><span></span> <b></b></p><i></i></div><div class="pstrip" aria-hidden="true"><div></div></div>')}</div>
  </div>
  <div class="ed-foot">
    <div class="ed-pick" role="group" aria-label="{T_("Edit")}">{"".join(f'<button type="button" aria-pressed="{"true" if i == 0 else "false"}" aria-label="{e(l)}"><img src="{A}{f}" width="640" height="800" alt="" loading="lazy"></button>' for i, (f, l) in enumerate([("open/flower-4-sm.webp", t("Looks")), ("open/shore-2-sm.webp", t("Exposure")), ("open/field-3-sm.webp", t("Saturation")), ("fx/star-sm.webp", t("Effects"))]))}</div>
    <p class="ed-hint"><svg viewBox="0 0 48 20" width="48" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4 2 10l6 6M40 4l6 6-6 6M2 10h44"/></svg>{sub["03"]}</p>
    <p class="ed-read" aria-live="off"><span></span> <b></b></p>
  </div>
  <div class="ruler"><i class="fill"></i><i class="needle"></i><div class="stops"></div><input type="range" min="0" max="1000" value="571" aria-label="{e(H["03"][1])}"></div>
</section>

<section class="factband"><div class="wrap"><ul>
  <li><b>86</b><span>{T_("Looks")}</span></li><li><b>13</b><span>{T_("Effects")}</span></li><li><b>9</b><span>{H["06"][1]}</span></li><li><b>0</b><span>{T_("No ads, no tracking")}</span></li>
</ul></div></section>

<section class="sec" id="looks" aria-labelledby="looks-title">
  <div class="wrap looks">
    <div class="looks-copy">
      <div data-reveal><p class="eyebrow">{T_("Looks")}</p><h2 id="looks-title">{H["02"][0]}</h2><p class="lede">{whole(e(S[0][1][0]))}</p></div>
      <div class="cols" role="group" aria-label="{T_("Looks")}">{tabs}</div>
      <p class="st-cam"><a href="{url(slug, "aki-camera")}">{sub["02"]}</a></p>
    </div>
    <figure class="print" data-reveal="depth">
      <div class="paper"><img class="a" src="{A}looks/kogane.webp" width="880" height="1100" loading="lazy" decoding="async" alt="黄金 Kogane, {e(H["02"][1])}"><img class="b" alt="" aria-hidden="true" hidden><span class="edge" aria-hidden="true"></span></div>
      <figcaption aria-live="polite"><em>アキ</em> <span>黄金 Kogane</span></figcaption>
    </figure>
    <div class="shelf">{rows}</div>
  </div>
</section>

<section class="sec" id="edit" aria-labelledby="edit-title">
  <div class="wrap duo">
    <div class="bench" data-reveal="depth">
      <div class="pull" data-set="tools"><div class="stack"><img class="on" src="{A}tools/warmth-2.webp" width="720" height="900" loading="lazy" decoding="async" alt="{H["03"][1]}. {sub["03"]}"></div><span class="grab" aria-hidden="true">{icon("contrast", 18)}</span></div>
      <div class="gauge"><p><span>{T_("Warmth")}</span> <b>0</b></p><div class="ticks"><i class="fill"></i><i class="needle"></i><input type="range" min="0" max="1000" value="500" aria-label="{T_("Warmth")}"></div></div>
      <div class="tools" role="group" aria-label="{T_("Edit")}">{"".join(f'<button type="button" data-t="{k}" aria-pressed="{"true" if k == "warmth" else "false"}">{icon(k)}<span>{T_(k.capitalize())}</span></button>' for k in TOOLS)}</div>
    </div>
    <div class="duo-copy">
      <div data-reveal><p class="eyebrow">{e(S[1][0])}</p><h2 id="edit-title">{H["03"][0]}</h2><p class="lede">{e(S[1][1][0])}</p></div>
      <div class="finder-card" data-reveal>
        <h3>{H["10"][1]}</h3><p>{sub["10"]}</p>
        <div class="ask">{icon("find", 20)}<output aria-live="polite">{T_("too dark")}</output></div>
        <div class="says" role="group" aria-label="{T_("Find")}">{"".join(f'<button type="button" aria-pressed="{"true" if i == 0 else "false"}">{T_(q)}</button>' for i, (q, _) in enumerate(W["find"]))}</div>
        <ul class="answers">{"".join(f'<li>{icon(k)}<b>{T_(W["tools"][k][0])}</b><span>{T_(W["tools"][k][1])}</span></li>' for k in W["find"][0][1])}</ul>
      </div>
    </div>
  </div>
</section>

<section class="sec" id="color" aria-labelledby="color-title">
  <div class="wrap">
    <div class="head center" data-reveal><p class="eyebrow">{e(S[2][0])}</p><h2 id="color-title">{H["05"][0]}</h2><p class="lede">{e(S[2][1][0])}</p></div>
    <div class="pair">
      <figure class="half" data-reveal="depth">
        <div class="pull" data-set="mixer"><div class="stack"><img class="on" src="{A}mixer/yellow-1.webp" width="720" height="900" loading="lazy" decoding="async" alt="{H["05"][1]}. {sub["05"]}"></div></div>
        <div class="swatches" role="group" aria-label="{H["05"][1]}">{"".join(f'<button type="button" data-t="{k.lower()}" style="--c:{W["bands"][k]}" aria-pressed="{"true" if k == "Yellow" else "false"}" aria-label="{T_(k)}"></button>' for k in ("Red", "Orange", "Yellow", "Green", "Blue"))}</div>
        <div class="gauge hue"><p><span>{T_("Hue")}</span> <b>0</b></p><div class="ticks"><i class="fill"></i><i class="needle"></i><input type="range" min="0" max="1000" value="500" aria-label="{T_("Hue")}"></div></div>
        <figcaption><h3>{H["05"][1]}</h3><p>{sub["05"]}</p></figcaption>
      </figure>
      <figure class="half" data-reveal="depth">
        <div class="pull still"><div class="stack curves"><img class="on" src="{A}curve/soft.webp" width="720" height="900" loading="lazy" decoding="async" alt="{H["08"][1]}. {sub["08"]}"></div>
          <svg class="curve" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="g" d="M25 0V100M50 0V100M75 0V100M0 25H100M0 50H100M0 75H100"/><path class="c" d="{CURVES[0][1]}"/></svg></div>
        <div class="shapes" role="group" aria-label="{H["08"][1]}">{"".join(f'<button type="button" data-t="{n}" aria-pressed="{"true" if i == 0 else "false"}" aria-label="{H["08"][1]} {i + 1}"><svg viewBox="-6 -6 112 112" aria-hidden="true"><path d="{p}"/></svg></button>' for i, (n, p) in enumerate(CURVES))}</div>
        <figcaption><h3>{H["08"][1]}</h3><p>{sub["08"]}</p></figcaption>
      </figure>
    </div>
  </div>
</section>

<section class="night" id="effects" aria-labelledby="fx-title">
  <div class="night-in wrap">
    <div class="night-photo"><img class="on" src="{A}fx/star-sm.webp" width="640" height="960" loading="lazy" decoding="async" alt="{H["04"][1]}. {sub["04"]}"></div>
    <div class="night-copy" data-reveal><p class="eyebrow">{e(S[3][0])}</p><h2 id="fx-title">{H["04"][0]}</h2><p class="lede">{e(S[3][1][0])}</p></div>
    <div class="fx" role="group" aria-label="{T_("Effects")}">{"".join(f'<button type="button" data-f="{k}" aria-pressed="{"true" if k == "star" else "false"}"><img src="/aki-studio/assets/fx/{a}.svg" width="64" height="64" loading="lazy" alt=""><span>{T_(n)}</span></button>' for k, n, a in FX)}</div>
  </div>
</section>

<section class="table" id="together" aria-labelledby="tog-title">
  <div class="table-pin">
    <div class="table-copy wrap"><p class="eyebrow">{T_("Up to {count} together").replace("{count}", "9")}</p><h2 id="tog-title">{H["06"][0]}</h2><p class="lede">{e(S[4][1][0])}</p>
      <div class="chips" role="group" aria-label="{T_("Looks")}">{"".join(f'<button type="button" class="chip" data-t="{k}" aria-pressed="{"true" if i == 0 else "false"}">{n}</button>' for i, (k, n) in enumerate([("golden", name("黄金", "Kogane")), ("winter", name("冬晴", "Fuyubare")), ("film", "Prism"), ("mono", "Noir")]))}</div></div>
    <div class="nine">{"".join(f'<div style="--i:{i}"><img src="{A}batch/golden-{i}.webp" width="360" height="450" loading="lazy" decoding="async" alt=""></div>' for i in range(9))}</div>
  </div>
</section>

<section class="mono" id="mono" aria-labelledby="mono-title">
  <div class="slices">{"".join(f'<figure><img src="{A}looks/{n.lower()}.webp" width="880" height="1100" loading="lazy" decoding="async" alt="{n}, {H["07"][1]}"><figcaption>{n}</figcaption></figure>' for _, n in next(l[4] for l in LOOKS if l[0] == "B&W"))}</div>
  <div class="mono-copy" data-reveal><h2 id="mono-title">{H["07"][0]}</h2><p class="lede">{sub["07"]}</p></div>
</section>

<section class="sec" id="frame" aria-labelledby="frame-title">
  <div class="wrap duo">
    <div class="duo-copy">
      <div data-reveal><p class="eyebrow">{e(S[5][0])}</p><h2 id="frame-title">{H["09"][0]}</h2><p class="lede">{e(S[5][1][0])}</p></div>
      <div class="chips" role="group" aria-label="{T_("Frame")}">{"".join(f'<button type="button" class="chip" data-frame="{k.lower()}" aria-pressed="{"true" if k == "Instant" else "false"}">{T_(k)}</button>' for k in ("None", "White", "Black", "Instant"))}<button type="button" class="chip" data-date aria-pressed="true">{T_("Date")}</button></div>
      <p class="note">{e(note)}</p>
    </div>
    <div class="desk" data-reveal="depth"><div class="sheet" data-frame="instant"><img src="{A}print.webp" width="900" height="1125" loading="lazy" decoding="async" alt="{H["09"][1]}. {sub["09"]}"><span aria-hidden="true">26 11 09</span></div></div>
  </div>
</section>

<section class="sec" id="gallery" aria-labelledby="gallery-title">
  <div class="wrap head center" data-reveal><h2 id="gallery-title">{star(EN_GALLERY if slug == "en" else x["h_gallery"])}</h2></div>
  <div class="rail" id="shots" tabindex="0" role="group" aria-label="Aki Studio">{"".join(f'<figure><div class="ph"><img src="/aki-studio/assets/v2/{slug}/{n}.webp" width="560" height="1218" loading="lazy" decoding="async" alt="{H[n][1]}. {sub[n]}"></div></figure>' for n in ("04", "01", "02", "06", "09", "08", "07", "10", "05", "03"))}</div>
  <div class="rail-nav" data-for="shots"><button type="button" class="round" data-dir="prev" aria-label="{e(x.get("prev", "Previous"))}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg></button><button type="button" class="round" data-dir="next" aria-label="{e(x.get("next", "Next"))}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg></button></div>
</section>

<section class="sec" id="plans" aria-labelledby="plans-title">
  <div class="wrap">
    <div class="head center" data-reveal><h2 id="plans-title">{star(EN_PLANS if slug == "en" else x["h_plans"])}</h2></div>
    <div class="plans" data-reveal>
      <div class="card plan"><h3>{e(cam.get("basic", "Basic"))}</h3><p>{e(S[7][1][0])}</p></div>
      <div class="card plan plan-pro"><h3>Aki Studio Pro</h3><p>{e(S[7][1][1])}</p><p>{e(S[7][1][2])}</p></div>
    </div>
    <div class="info" data-reveal>
      <div class="card"><h3>{e("Look packs" if slug == "en" else x["look_packs"])}</h3><p>{e(packs)}</p></div>
      <div class="card"><h3>{e(S[6][0])}</h3><p>{e(S[6][1][0])}</p></div>
      <div class="card"><h3>{e(S[8][0])}</h3><p>{e(S[8][1][0])}</p></div>
    </div>
  </div>
</section>
{faq}
<section class="sec get" aria-labelledby="get-title">
  <div class="wrap">
    <div data-reveal><img class="icon" src="/aki-studio/favicon-app.png" width="88" height="88" loading="lazy" alt=""><h2 id="get-title">{star(x["h_get"])}</h2><div class="cta">{badge(' loading="lazy"')}</div></div>
    <div class="get-stage">{phone("still", f'<img class="ui" src="{A}ui/{slug}/01.webp" width="640" height="1391" loading="lazy" alt=""><div class="shot"><img src="{A}open/flower-6-sm.webp" width="640" height="800" loading="lazy" alt=""></div>')}</div>
  </div>
</section>
</main>
<footer class="foot"><div class="wrap">
  <div class="foot-row"><a class="brand" href="/">アキ</a><nav class="links"><a href="{url(slug, "aki-camera")}">Aki Cam</a><a href="/aki-studio/support.html" hreflang="en">{e(x["support"])}</a><a href="/aki-studio/privacy.html" hreflang="en">{e(x["privacy"])}</a><a href="mailto:akistudio.mobile@gmail.com">{e(x["contact"])}</a></nav></div>
  <div class="credits"><h2 class="label">{e("Photographs" if slug == "en" else x["photographs"])}</h2><ul>{"".join("<li>" + (f'<a href="{u}" rel="noopener">{e(n)}</a>' if u else (f'<b class="ryn">{e(n)}</b>' if n == "Ryn" else e(n))) + f'<span lang="en">, {e(w)}</span></li>' for n, u, w in CREDITS)}</ul></div>
  <div class="fine">{f"<p>{e(x['english_only'])}</p>" if x["english_only"] else ""}<p lang="en">Photographs by Ryn and from Unsplash and Pexels, used under their licenses and edited for this page. Typefaces: Inter, Cormorant Garamond and DSEG, SIL Open Font License. Apple, iPhone and iPad are trademarks of Apple Inc. App Store is a service mark of Apple Inc.</p><p>&copy; Aki</p></div>
</div></footer>
<script type="application/json" id="ed-data">{json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<" + chr(92) + "/")}</script>
<script type="application/json" id="curve-data">{json.dumps(dict(CURVES), separators=(",", ":"))}</script>
<script defer src="/aki-studio/assets/page.js?v={VERSION}"></script>
<script src="/shared/languages.js?v={VERSION}" defer></script>
</body>
</html>
"""
    assert not re.search(r"\b[1-9]\.\d(\.\d)?\b", re.sub(r"<(script|svg|style)[^>]*>.*?</\1>|<[^>]+>", " ", out, flags=re.S)), slug
    write(url(slug).strip("/") + "/index.html", out)

EN_DESC = 'Edit photos on iPhone and iPad with 86 vintage, cinematic and black-and-white film filters, RAW and LUT support, curves, a color mixer, date stamp and batch color grading. No ads, no tracking.'
EN_GALLERY = "Ten ways to *finish a photo.*"; EN_PLANS = "Start with Basic. *Go further with Pro.*"

for s in ORDER: page(s)
sm = open(os.path.join(ROOT, "sitemap.xml"), encoding="utf-8").read(); sm = re.sub(r"\n  <url><loc>[^<]*/(?:[a-z-]+/)?aki-studio/</loc>.*?</url>", "", sm)
write("sitemap.xml", sm.replace("\n</urlset>", "".join(f"\n  <url><loc>{SITE}{url(s)}</loc><lastmod>{DATE}</lastmod></url>" for s in ORDER) + "\n</urlset>"))
print(len(ORDER), "pages")
