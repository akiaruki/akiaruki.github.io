"""Writes /<language>/aki-camera/index.html from the English page and text.json, the language links of the English page,
shared/languages.js and the sitemap. The design has one source: aki-camera/index.html and its assets.
Usage: python tools/aki-camera-languages/build.py"""
import html, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
SITE = "https://akiaruki.github.io"; DATE = "2027-01-01"
T = json.load(open(os.path.join(HERE, "text.json"), encoding="utf-8"))
F_ = json.load(open(os.path.join(HERE, "features.json"), encoding="utf-8"))   # the names of the features, as the app itself writes them
FILM = json.load(open(os.path.join(HERE, "film.json"), encoding="utf-8"))   # the stops with the film's own scenes: two headlines, day, dusk, night, "these are drawn", then the suggestions' name and line and the word for the aspect ratio as the app and its store page say them
STOP = {"ja": "。", "zh-hans": "。", "zh-hant": "。", "hi": "।", "th": ""}   # how a sentence ends
sys.path.insert(0, os.path.join(HERE, "..", "aki-camera-guides")); import content_ja
GUIDES = {"ja": ("撮り方ガイド", content_ja.PAGES)}   # languages that have guides of their own
DATES = {}
SETS = "Shoulder ’89, Reel ’76, Security ’94, Handy ’96, Night ’99, Wide DV ’03, Phone ’04, Pocket ’05, Mini HD ’08, Action ’12".split(", ")
# hreflang values each page answers to
HREF = {"es": ["es", "es-ES"], "es-mx": ["es-MX", "es-US", "es-AR", "es-CO", "es-CL", "es-PE"], "fr-ca": ["fr-CA"], "pt-br": ["pt", "pt-BR"], "pt-pt": ["pt-PT"],
        "no": ["no", "nb"], "zh-hans": ["zh-Hans", "zh-CN", "zh-SG"], "zh-hant": ["zh-Hant", "zh-TW", "zh-HK"]}
LANG = {"es-mx": "es-419", "fr-ca": "fr-CA", "pt-br": "pt-BR", "pt-pt": "pt-PT", "zh-hans": "zh-Hans", "zh-hant": "zh-Hant", "no": "nb"}
WEST = {"ca", "da", "de", "es", "es-mx", "fi", "fr", "fr-ca", "id", "it", "ms", "nl", "no", "pt-br", "pt-pt", "sv"}   # the site's fonts hold these letters
UPRIGHT = {"ja", "ko", "zh-hans", "zh-hant", "th", "hi", "vi"}   # no italic, or one that system serifs draw with broken accents
PLACES = {  # Latin place names elsewhere
    "ja": {"Kyoto": "京都", "Fujiyoshida": "富士吉田", "Kamakura": "鎌倉", "Okinawa": "沖縄", "Tokyo": "東京", "Higashiyama, Kyoto": "京都・東山", "Gion Matsuri, Kyoto": "京都・祇園祭", "Jingu Gaien, Tokyo": "東京・神宮外苑", "Sapporo, Hokkaido": "北海道・札幌", "Roppongi, Tokyo": "東京・六本木", "Miyajima, Hiroshima": "広島・宮島", "Tokyo International Forum": "東京国際フォーラム"},
    "ko": {"Kyoto": "교토", "Fujiyoshida": "후지요시다", "Kamakura": "가마쿠라", "Okinawa": "오키나와", "Tokyo": "도쿄", "Higashiyama, Kyoto": "교토 히가시야마", "Gion Matsuri, Kyoto": "교토 기온 마쓰리", "Jingu Gaien, Tokyo": "도쿄 진구가이엔", "Sapporo, Hokkaido": "홋카이도 삿포로", "Roppongi, Tokyo": "도쿄 롯폰기", "Miyajima, Hiroshima": "히로시마 미야지마", "Tokyo International Forum": "도쿄 국제포럼"},
    "zh-hans": {"Kyoto": "京都", "Fujiyoshida": "富士吉田", "Kamakura": "镰仓", "Okinawa": "冲绳", "Tokyo": "东京", "Higashiyama, Kyoto": "京都东山", "Gion Matsuri, Kyoto": "京都祇园祭", "Jingu Gaien, Tokyo": "东京神宫外苑", "Sapporo, Hokkaido": "北海道札幌", "Roppongi, Tokyo": "东京六本木", "Miyajima, Hiroshima": "广岛宫岛", "Tokyo International Forum": "东京国际论坛大厦"},
    "zh-hant": {"Kyoto": "京都", "Fujiyoshida": "富士吉田", "Kamakura": "鎌倉", "Okinawa": "沖繩", "Tokyo": "東京", "Higashiyama, Kyoto": "京都東山", "Gion Matsuri, Kyoto": "京都祇園祭", "Jingu Gaien, Tokyo": "東京神宮外苑", "Sapporo, Hokkaido": "北海道札幌", "Roppongi, Tokyo": "東京六本木", "Miyajima, Hiroshima": "廣島宮島", "Tokyo International Forum": "東京國際論壇大樓"},
}
PING = {  # the note on the first screen: with a mouse, on a touch screen
    "ca": ("Fes clic aquí", "Toca aquí"), "cs": ("Klikni sem", "Klepni sem"), "da": ("Klik her", "Tryk her"), "de": ("Klick mich", "Tipp mich an"), "el": ("Κάνε κλικ εδώ", "Πάτησε εδώ"),
    "es": ("Haz clic aquí", "Toca aquí"), "es-mx": ("Haz clic aquí", "Toca aquí"), "fi": ("Klikkaa tästä", "Napauta tästä"), "fr": ("Cliquez ici", "Touchez ici"), "fr-ca": ("Cliquez ici", "Touchez ici"),
    "hi": ("यहाँ क्लिक करें", "यहाँ टैप करें"), "hr": ("Klikni ovdje", "Dodirni ovdje"), "hu": ("Kattints ide", "Koppints ide"), "id": ("Klik di sini", "Ketuk di sini"), "it": ("Clicca qui", "Tocca qui"),
    "ja": ("クリックしてね", "タップしてね"), "ko": ("클릭해 보세요", "눌러 보세요"), "ms": ("Klik di sini", "Ketik di sini"), "nl": ("Klik hier", "Tik hier"), "no": ("Klikk her", "Trykk her"), "pl": ("Kliknij tutaj", "Stuknij tutaj"),
    "pt-br": ("Clique aqui", "Toque aqui"), "pt-pt": ("Clique aqui", "Toque aqui"), "ro": ("Apasă aici", "Atinge aici"), "ru": ("Нажми сюда", "Нажми сюда"), "sk": ("Klikni sem", "Ťukni sem"), "sv": ("Klicka här", "Tryck här"),
    "th": ("คลิกที่นี่", "แตะที่นี่"), "tr": ("Buraya tıkla", "Buraya dokun"), "uk": ("Натисни тут", "Натисни тут"), "vi": ("Nhấp vào đây", "Chạm vào đây"), "zh-hans": ("点我", "点我"), "zh-hant": ("點我", "點我"),
}
SEASONS = {  # the name of the row of photographs, for the note on the drop
    "ca": "Estacions", "cs": "Roční období", "da": "Årstider", "de": "Jahreszeiten", "el": "Εποχές", "es": "Estaciones", "es-mx": "Estaciones", "fi": "Vuodenajat", "fr": "Saisons", "fr-ca": "Saisons", "hi": "मौसम", "hr": "Godišnja doba", "hu": "Évszakok", "id": "Musim", "it": "Stagioni", "ja": "四季", "ko": "사계절",
    "ms": "Musim", "nl": "Seizoenen", "no": "Årstider", "pl": "Pory roku", "pt-br": "Estações", "pt-pt": "Estações", "ro": "Anotimpuri", "ru": "Времена года", "sk": "Ročné obdobia", "sv": "Årstider", "th": "ฤดูกาล", "tr": "Mevsimler", "uk": "Пори року", "vi": "Bốn mùa", "zh-hans": "四季", "zh-hant": "四季",
}
e = lambda s: html.escape(s, quote=True)
PHRASES = False   # upright pages: the two halves of a headline break between them, not inside a word
def head(s, br=False):  # *amber part*
    a, b, c = s.split("*"); a = a.rstrip() if br else a
    if PHRASES and a and not br: return f'<span class="ph">{e(a.rstrip())}</span>{" " if a != a.rstrip() else ""}<em>{e(b)}</em>{e(c)}'
    return e(a) + ("<br>" if br and a else "") + "<em>" + e(b) + "</em>" + e(c)
def paras(s): return e(s).replace("\n", "<br>")
def read(p): return open(os.path.join(ROOT, p), encoding="utf-8", newline="").read().replace("\r\n", "\n")
def write(p, s):
    p = os.path.join(ROOT, p); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "w", encoding="utf-8", newline="\n").write(s)
def url(slug): return f"/{slug}/aki-camera/" if slug != "en" else "/aki-camera/"
def once(s, a, b):
    assert s.count(a) == 1, (a[:90], s.count(a)); return s.replace(a, b)

ORDER = ["en"] + sorted(T, key=lambda s: T[s]["text"]["autonym"].casefold())
def alternates():
    out = [f'<link rel="alternate" hreflang="x-default" href="{SITE}/aki-camera/">', f'<link rel="alternate" hreflang="en" href="{SITE}/aki-camera/">']
    for s in ORDER[1:]:
        for h in HREF.get(s, [s]): out.append(f'<link rel="alternate" hreflang="{h}" href="{SITE}{url(s)}">')
    return "\n".join(out)
GLOBE = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><ellipse cx="12" cy="12" rx="4" ry="9"/></svg>'
def picker(cur, label):
    items = "".join(f'<li><a href="{url(s)}" lang="{LANG.get(s, s)}" hreflang="{LANG.get(s, s)}" data-lang="{s}"{" aria-current=" + chr(34) + "page" + chr(34) if s == cur else ""}>{e("English" if s == "en" else T[s]["text"]["autonym"])}</a></li>' for s in ORDER)
    return f'<details class="langs"><summary aria-label="{e(label)}">{GLOBE}</summary><ul>{items}</ul></details>'

EN = read("aki-camera/index.html")
# ---- the English page: its language links and button -------------------------------------------------
EN = re.sub(r"<!-- languages -->.*?<!-- /languages -->\n", "", EN, flags=re.S)
EN = re.sub(r'<details class="langs">.*?</details>\n?\s*(?=<a class="store")', "", EN, flags=re.S)
EN = once(EN, '<meta property="og:type"', f"<!-- languages -->\n{alternates()}\n<!-- /languages -->\n" + '<meta property="og:type"')
EN = once(EN, '<a class="store"', picker("en", "Language") + '\n  <a class="store"')
if "shared/languages.js" not in EN: EN = once(EN, "</body>", '<script src="../shared/languages.js" defer></script>\n</body>')
write("aki-camera/index.html", EN)

def section(i): return re.search(rf'<section [^>]*id="{i}".*?</section>', EN, re.S).group(0)
def grab(s, a, b): i = s.index(a); return s[i:s.index(b, i) + len(b)]

def page(slug):
    global PHRASES; PHRASES = slug in UPRIGHT
    d = T[slug]; x = d["text"]; t = d["terms"]; P = PLACES.get(slug, {}); place = lambda p: P.get(p, p)
    title = f'{d["name"]} | {d["subtitle"]}'; canon = SITE + url(slug); store = f"https://apps.apple.com/app/apple-store/id6825324464?pt=129466944&amp;ct=site-cam-{slug}&amp;mt=8"
    looks_word = t["Looks"]; note = f'<p class="note">{e(x["note_sketch"])}</p>'
    icon = grab(EN, '<svg viewBox="0 0 24 24" width="18" height="18"', "</svg>")
    ld = {"@context": "https://schema.org", "@type": "MobileApplication", "@id": f"{SITE}/aki-camera/#app", "name": d["name"], "alternateName": "Aki Cam", "operatingSystem": "iOS 18+", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "applicationCategory": "MultimediaApplication", "applicationSubCategory": "Camera",
          "url": canon, "inLanguage": LANG.get(slug, slug), "installUrl": "https://apps.apple.com/app/id6825324464", "image": f"{SITE}/aki-camera/assets/share.jpg", "description": d["promo"],
          "featureList": [d["looks"], d["camcorder"], d["astro"], d["lens"]], "author": {"@type": "Organization", "name": "Aki", "url": f"{SITE}/aki-camera/"}}
    cfg = {"pause": t["Pause"], "play": t["Play"], "menu": x["menu"], "close": t["Close"]}
    drop = grab(EN, '<canvas id="air"', "</a>")
    cls = " ".join(["no-js", "loc"] + ([] if slug in WEST else ["sys"]) + (["upright"] if slug in UPRIGHT else []))
    # every stop: the drop, its picture and the controls stay; the words change
    pro = '<i class="pro">Pro</i>'; first = lambda q: re.split(r"\s*[:：]\s*", q, maxsplit=1)
    def put(s, **k):   # the words of the elements marked data-t
        for t_, v in k.items():
            pat = re.compile(rf'(<(\w+)[^>]*\bdata-t="{t_}"[^>]*>).*?(</\2>)', re.S); assert len(pat.findall(s)) == 1, (slug, t_)
            s = pat.sub("", s) if v is None else pat.sub(lambda m: m.group(1) + v + m.group(3), s)
        return re.sub(r'\s*data-t="\w+"', "", s)
    def stop(i, name): s = section(i); return re.sub(r'data-stop="[^"]*"', f'data-stop="{e(name)}"', s, count=1)
    note = e(x["note_sketch"])
    film = section("film"); film = once(film, "Click me", e(PING[slug][0])); film = once(film, "Tap me", e(PING[slug][1])); film = once(film, "Skip to content", e(x["skip"]))
    hero = put(section("top"), e=e(x["for_iphone"]), h=head(x["h1"]), lede=e(d["tagline"])); hero = re.sub(r'(<img class="still"[^>]*?)alt="[^"]*"', r'\1alt="Aki Cam"', hero)
    # looks
    L = put(stop("looks", looks_word), e=e(looks_word), h=head(x["h_looks"]), lede=paras(d["looks"]).replace("アキ", '<span class="nb">アキ</span>').replace("リン", '<span class="nb">リン</span>'), choose=e(x["choose_look"]), fade=e(t["Fade"]))
    L = re.sub(r'<span class="vh">.*?</span>', "", L).replace('aria-label="Look collections"', f'aria-label="{e(looks_word)}"').replace('aria-label="Fade"', f'aria-label="{e(t["Fade"])}"')
    L = re.sub(r' data-desc="[^"]*"', ' data-desc=""', L); L = re.sub(r'alt="The torii at Miyajima rendered with the (.*?) Look"', r'alt="\1"', L); looks = re.sub(r'aria-label="(.*?) Looks"', lambda m: f'aria-label="{m.group(1)}"', L)
    # the suggestions over the lake, and the shapes of a frame
    v = FILM[slug]; plain = lambda q: e(q.replace("*", "")); Q = section("suggest")
    suggest = put(stop("suggest", v[6]), e=grab(Q, '<svg class="spark"', "</svg>") + " " + e(v[6]), h=head(v[0]), lede=e(v[7])).replace('aria-label="Look suggestions"', f'aria-label="{e(v[6])}"')
    for a, w in zip(("Day", "Dusk", "Night"), v[2:5]): suggest = once(suggest, f">{a}</button>", f">{e(w)}</button>")
    suggest = re.sub(r'(<img class="still"[^>]*?)alt="[^"]*"', lambda m: f'{m.group(1)}alt="{plain(v[0])}"', suggest)
    frames = put(stop("frames", v[8]), e=e(v[8]), h=head(v[1]), lede=e(d["more"][2]) + STOP.get(slug, ".") + " " + '<i class="pro">Pro</i>'); frames = once(frames, 'aria-label="Aspect ratio"', f'aria-label="{e(v[8])}"')
    frames = re.sub(r'(<img class="still"[^>]*?)alt="[^"]*"', lambda m: f'{m.group(1)}alt="{plain(v[1])}"', frames)
    # seasons
    S = put(stop("seasons", SEASONS[slug]), e=None, h=head(x["h_season"]) if "*" in x["h_season"] else e(x["h_season"]))
    def cap(m):
        c, q = m.group(2), m.group(3).strip(); return f'{re.sub(r"<.*?>", "", m.group(1))}<figcaption><b>{c}</b>{e(place(q))}</figcaption>'
    S = re.sub(r'(<img [^>]*?)alt="[^"]*"(></div><figcaption><b>)(.*?)</b>(.*?)</figcaption>', lambda m: f'{m.group(1)}alt="{re.sub("<.*?>", "", m.group(3))}, {e(place(m.group(4).strip()))}"{m.group(2)}{m.group(3)}</b>{e(place(m.group(4).strip()))}</figcaption>', S)
    seasons = once(S, 'aria-label="Photographs of Japan in different Looks"', f'aria-label="{e(x["h_season"].replace("*", ""))}"')
    # camcorder, stamp, lens, manual
    C = put(stop("camcorder", t["Camcorder"]), e=e(t["Camcorder"]), h=head(x["h_cam"]), lede=paras(d["camcorder"]), note=note); C = re.sub(r'alt="[^"]*?in the (.*?) camcorder tape color"', r'alt="\1"', C); camcorder = once(C, "Camcorder sets", e(t["Camcorder"]))
    D = put(stop("stamp-sec", t["Date stamp"]), e=e(t["Date stamp"]), h=head(x["h_stamp"]), lede=paras(d["stamp"]), note=note)
    for k in ("Font", "Color", "Position"): D = once(D, f'<h3 class="label">{k}</h3>', f'<h3 class="label">{e(t[k])}</h3>'); D = once(D, f'aria-label="Date stamp {k.lower()}"', f'aria-label="{e(t[k])}"')
    for k, w in (("Segment", "Seven-segment"), ("Terminal", "Terminal"), ("Pixel", "Dot matrix"), *((k, k) for k in ("Orange", "White", "Green", "Top left", "Top right", "Bottom left", "Bottom right"))): D = once(D, f">{k}</button>", f">{e(t[w])}</button>")
    stamp = re.sub(r'(<img class="still"[^>]*?)alt="[^"]*"', lambda m: f'{m.group(1)}alt="{e(t["Date stamp"])}"', D)
    F = put(stop("lens", x["lens_effects"]), e=e(x["lens_effects"]) + " " + pro, h=head(x["h_lens"]), lede=paras(d["lens"]), note=note); F = re.sub(r'data-desc="[^"]*"', 'data-desc=""', F)
    for k in ("None", "Halation", "Star filter", "Fisheye"): F = once(F, f'data-name="{k}"', f'data-name="{e(t[k])}"'); F = once(F, f">{k}</button>", f">{e(t[k])}</button>")
    F = once(F, ">Circle</button>", f">{e(t['Circle'])}</button>"); F = once(F, ">Full frame</button>", ">100%</button>"); F = F.replace('aria-label="Lens effects"', f'aria-label="{e(x["lens_effects"])}"').replace('aria-label="Fisheye shape"', f'aria-label="{e(t["Fisheye"])}"')
    F = re.sub(r'(<p class="lens-name"[^>]*>).*?</p>', rf'\1<b>{e(t["Halation"])}</b></p>', F, flags=re.S); lens = re.sub(r'(<img class="still"[^>]*?)alt="[^"]*"', lambda m: f'{m.group(1)}alt="{e(place("Tokyo"))}"', F)
    N = re.sub(r'<div class="body" data-t="rows">.*?</ul>\s*</div>', lambda m: '<div class="body"><ul class="points">' + "".join(f"<li>{e(m_)}</li>" for m_ in d["manual"]) + "</ul></div>", section("pro"), flags=re.S)
    N = put(re.sub(r'data-stop="[^"]*"', f'data-stop="{e(t["Manual controls"])}"', N, count=1), e=e(t["Manual controls"]), h=head(x["h_manual"]), lede=None)
    for a in ("Shutter speed", "White balance", "Tint", "Focus"): N = once(N, f'data-label="{a}"', f'data-label="{e(t[a])}"')
    N = re.sub(r'alt="Mount Fuji framed[^"]*"', f'alt="{e(t["Manual controls"])}"', N); N = once(N, 'aria-label="Manual control"', f'aria-label="{e(t["Manual controls"])}"'); manual = once(N, ">Reset to Auto<", f">{e(t['Reset to Auto'])}<")
    # astro
    A = re.sub(r'<div class="body" data-t="rows">.*?</ul>\s*</div>', lambda m: f'<div class="body"><p class="note">{e(x["note_astro"])}</p></div>', section("update"), flags=re.S)
    astro = re.sub(r'(<img class="still"[^>]*?)alt="[^"]*"', r'\1alt="Astro"', put(A, e="Astro", h=head(x["h_astro"]), lede=paras(d["astro"])))
    # plans, everything else, the last stop
    G = put(stop("plans", "Pro"), e=None, h=head(x["h_plans"]), lede=f'{e(d["plans_lede"])} {e(d["gift"])}')
    plans = re.sub(r'<div class="plans">.*?</ul>\s*</div>\s*</div>', lambda m: f'<div class="plans">\n      <div class="plan port"><h3>{e(d["basic"])}</h3><p>{e(d["plan_basic"])}</p></div>\n      <div class="plan plan-pro port2"><h3>Aki Cam Pro {pro}</h3><p>{e(d["plan_pro"])}</p><p>{e(d["buy"])}</p></div>\n    </div>', G, flags=re.S); assert "Nine more" not in plans
    ptitle, pbody = first(d["plan_packs"]); n = F_[slug]; dot = lambda names: " · ".join(e(v) for v in names)
    rows = [(looks_word, dot(["86 Looks"] + n["looks"])), (t["Camcorder"], dot(SETS)), (t["Date stamp"], dot([t["Font"], t["Color"], t["Position"]])), (x["lens_effects"], dot(n["effects"]) + " " + pro), ("Astro", dot(n["astro"]) + " " + pro), (n["heads"][0], dot(n["photo"])),
            (n["heads"][1], dot(n["video"])), (t["Manual controls"], dot(n["manual"])), (n["heads"][2], dot(n["grid"])), ("+", e(d["more"][3]) + " " + dot(n["more"]))]
    sheet = "".join(f"<div><dt>{e(a)}</dt><dd>{b}</dd></div>" for a, b in rows); faq = "".join(f"<details><summary>{e(x[q])}</summary><p>{e(x[a] + (' ' * (slug not in STOP or slug == 'hi') + v[5] if a == 'a_pics' else ''))}</p></details>" for q, a in (("q_video", "a_video"), ("q_trails", "a_trails"), ("q_pics", "a_pics")))
    guides = ""
    if slug in GUIDES:
        h_, ps = GUIDES[slug]; guides = f'\n    <h2 id="reads-title" style="margin-top:var(--sec)">{e(h_)}</h2>\n    <ul class="reads" aria-labelledby="reads-title" style="grid-template-columns:repeat(auto-fill,minmax(min(320px,46%),1fr))">' + "".join(f'<li><a href="{url(slug)}{p["slug"]}/"><img src="assets/guides/{p["slug"]}-card.webp" width="480" height="300" loading="lazy" decoding="async" alt=""><span>{p["card"]}</span></a></li>' for p in ps) + "</ul>"
    questions = f'''<section class="sec more-info" id="questions" data-stop="{e(x["questions"])}" data-dock data-tint=".034,.032,.040">
  <div class="wrap">
    <h2>{e(x["h_more"])}</h2>
    <dl class="sheet">{sheet}</dl>{guides}
    <div class="info">
      <div class="card"><h3>{e(ptitle)}</h3><p>{e(pbody[:1].upper() + pbody[1:])}</p></div>
      <div class="card"><h3>LUT</h3><p>{e(d["luts"])}</p></div>
      <div class="card"><h3>{e(x["privacy"])}</h3><p>{e(x["priv_text"])}</p></div>
    </div>
    <h2>{e(x["questions"])}</h2>
    <div class="faq">{faq}</div>
  </div>
</section>'''
    get = put(stop("get", x["download"]), h=head(x["h_get"]), lede=None); get = re.sub(r'(<a class="more" href="support.html">)Support', lambda m: m.group(1) + e(x["support"]), get).replace('alt="Aki Cam app icon"', 'alt="Aki Cam"')
    foot = re.search(r'<footer class="foot">.*?</footer>', EN, re.S).group(0)
    for a, b in ((">Privacy</a>", f">{e(x['privacy'])}</a>"), (">Support</a>", f">{e(x['support'])}</a>"), (">Contact</a>", f">{e(x['contact'])}</a>"), ('<h2 class="label">Photographs</h2>', f'<h2 class="label">{e(x["photographs"])}</h2>'), ('aria-label="Footer"', f'aria-label="{e(x["support"])}"')): foot = once(foot, a, b)
    foot = once(foot, '<a href="features/">Features</a>\n        ', ""); foot = once(foot, '<div class="credits">', f'<p class="note">{e(x["english_only"])}</p>\n    <div class="credits">'); foot = once(foot, '<div class="fine">', '<div class="fine" lang="en">')
    tail = EN[EN.index("</footer>") + 9:]
    top = f'''<header class="top">
  <a class="brand" href="#top" aria-label="Aki Cam"><img src="app-icon.webp?v=341" width="44" height="44" alt="">Aki Cam</a>
  <nav aria-label="{e(x["menu"])}" id="site-nav">
    <a href="#looks">{e(looks_word)}</a><a href="#camcorder">{e(t["Camcorder"])}</a><a href="#pro">{e(t["Manual controls"])}</a><a href="#update">Astro</a><a href="#plans">Pro</a>
  </nav>
  {picker(slug, x["language"])}
  <a class="store" href="{store}" aria-label="{e(x["download"])}: Aki Cam, App Store">{icon}<span>{e(x["download"])}</span></a>
  <button class="menu" aria-label="{e(x["menu"])}" aria-controls="site-nav" aria-expanded="false"><span></span><span></span></button>
</header>'''
    body = "\n\n".join([film, hero, looks, suggest, seasons, camcorder, stamp, lens, manual, frames, astro, plans, questions, get])
    body = body.replace("https://apps.apple.com/app/apple-store/id6825324464?pt=129466944&amp;ct=site-cam&amp;mt=8", store).replace("Download on the App Store", f'{e(x["download"])}, App Store')
    out = f'''<!doctype html>
<html lang="{LANG.get(slug, slug)}" class="{cls}" data-base="/aki-camera/">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-itunes-app" content="app-id=6825324464">
<meta name="theme-color" content="#070708">
<meta name="color-scheme" content="dark">
<title>{e(title)}</title>
<meta name="description" content="{e(d["promo"])}">
<link rel="canonical" href="{canon}">
{alternates()}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Aki Cam">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(d["promo"])}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="{SITE}/aki-camera/assets/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
{chr(10).join(re.findall(r'<link rel="(?:icon|apple-touch-icon|preload|stylesheet)[^>]*>', EN))}
<script>document.documentElement.classList.replace("no-js","js");window.AKI_PAGE={json.dumps(cfg, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>
<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=1).replace("</", "<" + chr(92) + "/")}
</script>
</head>
<body>
<a class="skip" href="#top">{e(x["skip"])}</a>
{drop}

{top}
<main id="main">
{body}
</main>

{foot}{tail}'''
    # every address in the page from the site's root
    def fix(v):
        if re.match(r"(https?:|mailto:|#|/|data:)", v) or not v: return v
        return os.path.normpath("/aki-camera/" + v).replace("\\", "/") + ("/" if v.endswith("/") else "")
    out = re.sub(r'(\s(?:src|href|data-src|data-img)=")([^"]*)"', lambda m: m.group(1) + fix(m.group(2)) + '"', out)
    out = re.sub(r'(\s(?:srcset|imagesrcset)=")([^"]*)"', lambda m: m.group(1) + ", ".join(fix(p.split()[0]) + " " + " ".join(p.split()[1:]) for p in m.group(2).split(",")) + '"', out)
    write(url(slug).strip("/") + "/index.html", out); return out

for s in T: page(s)
# ---- what the browser needs to offer a language, and the sitemap ---------------------------------------
js = {s: [T[s]["text"]["view_in"], T[s]["terms"]["Close"], LANG.get(s, s)] for s in T}; js["en"] = ["View in English", "Close", "en"]
lib = read("shared/languages.src.js"); write("shared/languages.js", "/* Written by tools/aki-camera-languages/build.py from languages.src.js. */\n" + once(lib, "/*LANGS*/{}", json.dumps(js, ensure_ascii=False, separators=(",", ":"))))
sm = read("sitemap.xml"); sm = re.sub(r"\n  <url><loc>[^<]*/[a-z-]+/aki-camera/</loc>.*?</url>", "", sm)
sm = once(sm, "\n</urlset>", "".join(f"\n  <url><loc>{SITE}{url(s)}</loc><lastmod>{DATES.get(s, DATE)}</lastmod></url>" for s in ORDER[1:]) + "\n</urlset>"); sm = re.sub(r"\n\s*\n", "\n", sm); write("sitemap.xml", sm)
# ---- the main address links every language ---------------------------------------------------------------
if f"<loc>{SITE}/</loc>" not in sm: write("sitemap.xml", once(sm, "/sitemap/0.9\">\n", f"/sitemap/0.9\">\n  <url><loc>{SITE}/</loc><lastmod>{DATE}</lastmod></url>\n"))
print(len(T), "pages")
