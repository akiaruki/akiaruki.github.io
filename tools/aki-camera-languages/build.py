"""Writes /<language>/aki-camera/index.html from the English page and text.json, the language links of the English page,
shared/languages.js and the sitemap. The design has one source: aki-camera/index.html and its assets.
Usage: python tools/aki-camera-languages/build.py"""
import html, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
SITE = "https://akiaruki.github.io"; DATE = "2026-12-29"
T = json.load(open(os.path.join(HERE, "text.json"), encoding="utf-8"))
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
    ld = {"@context": "https://schema.org", "@type": "SoftwareApplication", "name": d["name"], "alternateName": "Aki Cam", "operatingSystem": "iOS", "applicationCategory": "MultimediaApplication", "applicationSubCategory": "Camera",
          "url": canon, "inLanguage": LANG.get(slug, slug), "installUrl": "https://apps.apple.com/app/id6825324464", "image": f"{SITE}/aki-camera/assets/share.jpg", "description": d["promo"],
          "featureList": [d["looks"], d["camcorder"], d["astro"], d["lens"]], "author": {"@type": "Organization", "name": "Aki", "url": f"{SITE}/aki-camera/"}}
    cfg = {"scenes": [[place("Kyoto"), "黄金 Kogane"], [place("Fujiyoshida"), t["Grid"]], [place("Kamakura"), "Handy ’96"], [place("Okinawa"), "Astro"]],
           "stage": [[looks_word, "雪明り Yukiakari"], ["Astro", ""], [t["Camcorder"], "Handy ’96"], [looks_word, "アキ 黄金 Kogane"]], "pause": t["Pause"], "play": t["Play"], "menu": x["menu"], "close": t["Close"]}
    cls = " ".join(["no-js", "loc"] + ([] if slug in WEST else ["sys"]) + (["upright"] if slug in UPRIGHT else []))
    # the first screen
    film = section("film"); film = once(film, "Click me", e(PING[slug][0])); film = once(film, "Tap me", e(PING[slug][1])); film = once(film, "Skip to content", e(x["skip"]))
    # hero
    hero = section("top")
    hero = re.sub(r'<a href="#release" class="issue">.*?</a>', f'<a href="#looks" class="issue">{e(x["for_iphone"])}</a>', hero, flags=re.S)
    hero = re.sub(r'<h1 id="hero-title">.*?</h1>\s*<p>.*?</p>', f'<h1 id="hero-title">{head(x["h1"], True)}</h1>\n      <p>{e(d["tagline"])}</p>', hero, flags=re.S)
    hero = re.sub(r'\s*<button class="watch".*?</button>', "", hero, flags=re.S)
    for a, b in zip(["Viewfinder scenes", "Kyoto, Kogane film look", "Mount Fuji, composition guides", "Kamakura, Handy ’96 camcorder", "Night sky, Astro guide", "Pause scenes"], [looks_word, looks_word, t["Grid"], t["Camcorder"], "Astro", t["Pause"]]):
        hero = once(hero, f'aria-label="{a}"', f'aria-label="{e(b)}"')
    hero = once(hero, "<span>Kyoto, Japan</span>", f'<span>{e(place("Kyoto"))}</span>')
    # looks
    L = section("looks"); tabs = grab(L, '<div class="tabs"', "</div>"); tabs = re.sub(r'<span class="vh">.*?</span>', "", tabs).replace('aria-label="Look collections"', f'aria-label="{e(looks_word)}"')
    lists = L[L.index('<div class="look-list"'):L.index('<p class="look-desc"')]
    lists = re.sub(r' data-desc="[^"]*"', ' data-desc=""', lists); lists = re.sub(r'data-alt="The torii at Miyajima rendered with the (.*?) Look"', r'data-alt="\1"', lists)
    lists = re.sub(r'aria-label="(.*?) Looks"', lambda m: f'aria-label="{m.group(1)}"', lists)
    strip = grab(L, '<div class="rail" id="strip"', '</div>\n  <div class="rail-nav"'); strip = strip[:strip.rindex('<div class="rail-nav"')]
    def cap(m):
        c, p = m.group(1), m.group(2).strip(); return f"<figcaption><b>{c}</b>{e(place(p))}</figcaption>"
    strip = re.sub(r"<figcaption><b>(.*?)</b>(.*?)</figcaption>", cap, strip)
    strip = re.sub(r'(<img [^>]*?)alt="[^"]*"(></div><figcaption><b>)(.*?)</b>(.*?)</figcaption>', lambda m: f'{m.group(1)}alt="{re.sub("<.*?>", "", m.group(3))}, {m.group(4)}"{m.group(2)}{m.group(3)}</b>{m.group(4)}</figcaption>', strip)
    strip = once(strip, 'aria-label="Photographs of Japan in different Looks"', f'aria-label="{e(x["h_season"])}"')
    navs = lambda s, i: re.search(rf'<div class="rail-nav" data-for="{i}">.*?</div>', s, re.S).group(0)
    def relabel(s): return re.sub(r'(data-dir="next" )aria-label="[^"]*"', rf'\1aria-label="{e(x["next"])}"', re.sub(r'(data-dir="prev" )aria-label="[^"]*"', rf'\1aria-label="{e(x["prev"])}"', s))
    finder = grab(L, '<figure class="finder"', "</figure>"); finder = finder.replace("The torii at Miyajima rendered with the 黄金 Kogane Look", "黄金 Kogane")
    looks = f'''<section class="sec" id="looks" aria-labelledby="looks-title">
  <div class="wrap">
    <div class="head center" data-reveal>
      <p class="eyebrow">{e(looks_word)}</p>
      <h2 id="looks-title">{head(x["h_looks"])}</h2>
      <p class="lede">{paras(d["looks"])}</p>
    </div>
    <div class="looks-grid" data-reveal>
      {finder}
      <div class="look-panel">
        <label class="fade-control">{e(t["Fade"])} <input type="range" id="fade" aria-label="{e(t["Fade"])}" aria-valuetext="10%" min="0" max="100" value="10"><output for="fade">10%</output></label>
        <h3 class="vh">{e(x["choose_look"])}</h3>
        {tabs}
        {lists}<p class="look-desc" id="look-desc" hidden></p>
        <p class="note">{e(" · ".join(d["adjust"]))}</p>
      </div>
    </div>
    <div class="sub" data-reveal><h3>{e(x["h_season"])}</h3></div>
  </div>
  {strip}{relabel(navs(L, "strip"))}
</section>'''
    # camcorder, stamp, lens, manual: the text changes, the things to try stay
    def split(i, eyebrow, h, lede, body, media_alt=None):
        s = section(i); media = s[re.search(r'<div class="split-media"', s).start():s.rindex("</div>\n</section>")]
        if media_alt is not None: media = re.sub(r'(<img (?![^>]*fx-top)[^>]*?)alt="[^"]*"', lambda m: f'{m.group(1)}alt="{e(media_alt)}"', media, count=1)
        flip = " flip" if "split flip" in s[:260] else ""
        return f'''<section class="sec" id="{i}">
  <div class="wrap split{flip}">
    <div class="split-copy">
      <div class="split-head" data-reveal>
        <p class="eyebrow">{eyebrow}</p>
        <h2>{h}</h2>
        {f'<p class="lede">{lede}</p>' if lede else ""}
      </div>
      <div class="split-body" data-reveal>
        {body}
      </div>
    </div>
    {media}</div>
</section>'''
    pro = '<i class="pro">Pro</i>'
    sets = grab(section("camcorder"), '<div class="chips" id="sets"', "</div>"); sets = re.sub(r'data-alt="[^"]*?in the (.*?) camcorder tape color"', r'data-alt="\1"', sets).replace("Camcorder sets", e(t["Camcorder"]))
    camcorder = split("camcorder", e(t["Camcorder"]), head(x["h_cam"]), paras(d["camcorder"]), sets + "\n        " + note, "Handy ’96")
    opts = section("stamp-sec"); opts = opts[opts.index('<div class="opts"'):opts.index('<p class="note"')]
    for k in ("Font", "Color", "Position"): opts = once(opts, f'<h3 class="label">{k}</h3>', f'<h3 class="label">{e(t[k])}</h3>'); opts = once(opts, f'aria-label="Date stamp {k.lower()}"', f'aria-label="{e(t[k])}"')
    for k, w in (("Segment", "Seven-segment"), ("Terminal", "Terminal"), ("Pixel", "Dot matrix"), *((k, k) for k in ("Orange", "White", "Green", "Top left", "Top right", "Bottom left", "Bottom right"))): opts = once(opts, f">{k}</button>", f">{e(t[w])}</button>")
    stamp = split("stamp-sec", e(t["Date stamp"]), head(x["h_stamp"]), paras(d["stamp"]), opts + note, t["Date stamp"])
    ui = section("lens"); ui = ui[ui.index('<div class="chips" id="lens-chips"'):ui.index('<p class="note"')]
    ui = re.sub(r'data-desc="[^"]*"', 'data-desc=""', ui)
    for k in ("None", "Mist", "Star filter", "Fisheye"): ui = once(ui, f'data-name="{k}"', f'data-name="{e(t[k])}"'); ui = once(ui, f">{k}</button>", f">{e(t[k])}</button>")
    ui = once(ui, ">Circle</button>", f">{e(t['Circle'])}</button>"); ui = once(ui, ">Full frame</button>", ">100%</button>"); ui = ui.replace('aria-label="Lens effects"', f'aria-label="{e(x["lens_effects"])}"').replace('aria-label="Fisheye shape"', f'aria-label="{e(t["Fisheye"])}"')
    ui = re.sub(r'(<p class="lens-name"[^>]*>).*?</p>', rf'\1<b>{e(t["Mist"])}</b></p>', ui, flags=re.S)
    lens = split("lens", e(x["lens_effects"]) + " " + pro, head(x["h_lens"]), paras(d["lens"]), ui + note, place("Tokyo")).replace('class="split-body"', 'class="split-body lens-ui"')
    manual = split("pro", e(t["Manual controls"]), head(x["h_manual"]), "", '<ul class="points">' + "".join(f"<li>{e(m)}</li>" for m in d["manual"]) + "</ul>\n        " + note, "照葉 Teriha")
    for a, b in (("Shutter speed",) * 2, ("White balance",) * 2, ("Tint",) * 2, ("Focus",) * 2): manual = once(manual, f'data-label="{a}"', f'data-label="{e(t[b])}"')
    manual = once(manual, 'aria-label="Manual control"', f'aria-label="{e(t["Manual controls"])}"'); manual = once(manual, ">Reset to Auto<", f">{e(t['Reset to Auto'])}<")
    # astro
    A = section("update"); media = grab(A, '<div class="split-media">', "</div>\n    </div>"); media = re.sub(r'alt="[^"]*"', 'alt="Astro"', media)
    astro = f'''<section class="sec" id="update">
  <div class="wrap split flip">
    <div class="split-copy">
      <div class="split-head" data-reveal>
        <p class="eyebrow">Astro</p>
        <h2>{head(x["h_astro"])}</h2>
        <p class="lede">{paras(d["astro"])}</p>
      </div>
      <div class="split-body" data-reveal><p class="note">{e(x["note_astro"])}</p></div>
    </div>
    {media}
  </div>
  <div class="wrap also" data-reveal>
    <h3 class="label">{e(x["h_more"])}</h3>
    <ul class="specs four">{"".join(f"<li>{e(m)}</li>" for m in d["more"])}</ul>
  </div>
</section>'''
    alts = [d["name"], "Astro", t["Camcorder"], t["Manual controls"], looks_word, "B&W", t["Grid"], t["Date stamp"], t["Fisheye"], t["Panorama"]]
    figs = "".join(f'<figure><div class="ph"><img src="/aki-camera/assets/l10n/{slug}/{i:02d}.webp" width="520" height="1130" loading="lazy" decoding="async" alt="{e(a)}"></div></figure>' for i, a in enumerate(alts, 1))
    gallery = f'''<section class="sec" id="gallery">
  <div class="wrap head center" data-reveal><h2>{head(x["h_gallery"])}</h2></div>
  <div class="rail" id="shots" tabindex="0" role="group" aria-label="Aki Cam">{figs}</div>
  {relabel(navs(section("gallery"), "shots"))}
</section>'''
    ptitle, pbody = re.split(r"\s*[:：]\s*", d["plan_packs"], maxsplit=1)
    plans = f'''<section class="sec" id="plans">
  <div class="wrap">
    <div class="head center" data-reveal>
      <h2>{head(x["h_plans"], True)}</h2>
      <p class="lede">{e(d["plans_lede"])} {e(d["gift"])}</p>
    </div>
    <div class="plans" data-reveal>
      <div class="card plan"><h3>{e(d["basic"])}</h3><p>{e(d["plan_basic"])}</p></div>
      <div class="card plan plan-pro"><h3>Aki Cam Pro {pro}</h3><p>{e(d["plan_pro"])}</p><p>{e(d["buy"])}</p></div>
    </div>
    <div class="info" data-reveal>
      <div class="card"><h3>{e(ptitle)}</h3><p>{e(pbody[:1].upper() + pbody[1:])}</p></div>
      <div class="card"><h3>LUT</h3><p>{e(d["luts"])}</p></div>
      <div class="card"><h3>{e(x["privacy"])}</h3><p>{e(x["priv_text"])}</p></div>
    </div>
  </div>
</section>'''
    faq = "".join(f"<details><summary>{e(x[q])}</summary><p>{e(x[a])}</p></details>" for q, a in (("q_video", "a_video"), ("q_trails", "a_trails"), ("q_pics", "a_pics")))
    questions = f'''<section class="sec" id="questions">
  <div class="wrap">
    <div class="head center" data-reveal><h2>{e(x["questions"])}</h2></div>
    <div class="faq" data-reveal>{faq}</div>
  </div>
</section>'''
    get = section("get"); get = re.sub(r'(<h2 id="get-title">).*?</h2>\s*<p class="lede">.*?</p>', lambda m: f'{m.group(1)}{head(x["h_get"])}</h2>', get, flags=re.S)
    get = re.sub(r'(<a class="more" href="support.html">)Support', lambda m: m.group(1) + e(x["support"]), get); get = re.sub(r'(data-slot="get"><img [^>]*?)alt="[^"]*"', r'\1alt="Aki Cam"', get); get = get.replace('alt="Aki Cam app icon"', 'alt="Aki Cam"')
    foot = re.search(r'<footer class="foot">.*?</footer>', EN, re.S).group(0)
    for a, b in ((">Privacy</a>", f">{e(x['privacy'])}</a>"), (">Support</a>", f">{e(x['support'])}</a>"), (">Contact</a>", f">{e(x['contact'])}</a>"), ('<h2 class="label">Photographs</h2>', f'<h2 class="label">{e(x["photographs"])}</h2>'), ('aria-label="Footer"', f'aria-label="{e(x["support"])}"')): foot = once(foot, a, b)
    foot = once(foot, '<div class="credits">', f'<p class="note">{e(x["english_only"])}</p>\n    <div class="credits">'); foot = once(foot, '<div class="fine">', '<div class="fine" lang="en">')
    tail = EN[EN.index("</footer>") + 9:]
    top = f'''<header class="top">
  <a class="brand" href="#top" aria-label="Aki Cam"><img src="app-icon.webp?v=341" width="44" height="44" alt="">Aki Cam</a>
  <nav aria-label="{e(x["menu"])}" id="site-nav">
    <a href="#update">Astro</a><a href="#looks">{e(looks_word)}</a><a href="#camcorder">{e(t["Camcorder"])}</a><a href="#pro">{e(t["Manual controls"])}</a><a href="#plans">Pro</a>
  </nav>
  {picker(slug, x["language"])}
  <a class="store" href="{store}" aria-label="{e(x["download"])}: Aki Cam, App Store">{icon}<span>{e(x["download"])}</span></a>
  <button class="menu" aria-label="{e(x["menu"])}" aria-controls="site-nav" aria-expanded="false"><span></span><span></span></button>
</header>'''
    body = "\n\n".join([film, hero, astro, looks, camcorder, stamp, lens, manual, gallery, plans, questions, get])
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
<a class="skip" href="#main">{e(x["skip"])}</a>
<canvas class="stage" id="stage" aria-hidden="true"></canvas>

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
sm = once(sm, "\n</urlset>", "".join(f"\n  <url><loc>{SITE}{url(s)}</loc><lastmod>{DATE}</lastmod></url>" for s in ORDER[1:]) + "\n</urlset>"); sm = re.sub(r"\n\s*\n", "\n", sm); write("sitemap.xml", sm)
# ---- the main address links every language ---------------------------------------------------------------
home = read("index.html"); links = "".join(f'<li><a href="{url(s)}" lang="{LANG.get(s, s)}" hreflang="{LANG.get(s, s)}" data-lang="{s}">{e("English" if s == "en" else T[s]["text"]["autonym"])}</a></li>' for s in ORDER)
write("index.html", re.sub(r"<!-- cam-languages -->.*?<!-- /cam-languages -->", lambda m: f'<!-- cam-languages --><ul class="cam-languages">{links}</ul><!-- /cam-languages -->', home, flags=re.S))
if f"<loc>{SITE}/</loc>" not in sm: write("sitemap.xml", once(sm, "/sitemap/0.9\">\n", f"/sitemap/0.9\">\n  <url><loc>{SITE}/</loc><lastmod>{DATE}</lastmod></url>\n"))
print(len(T), "pages")
