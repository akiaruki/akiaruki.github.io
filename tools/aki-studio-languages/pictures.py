"""Pictures of the Aki Studio pages: the App Store pictures of 2.0 in each language, 640 px wide, and a 1200x630 card from the header.
Usage: python pictures.py <folder with out/<locale>/iPhone and Header> <where to write>"""
import glob, os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]
MAP = {"en": "en", "de": "de-DE", "fr": "fr-FR", "es": "es-ES", "nl": "nl-NL", "es-mx": "es-MX", "fr-ca": "fr-CA", "pt-br": "pt-BR", "pt-pt": "pt-PT", "zh-hans": "zh-Hans", "zh-hant": "zh-Hant"}
SLUGS = ["en"] + "ca cs da de el es fi fr hi hr hu id it ja ko ms nl no pl pt-br pt-pt ro ru sk sv th tr uk vi zh-hans zh-hant es-mx fr-ca".split()
def one(s):
    L = MAP.get(s, s); d = f"{OUT}/{s}"; os.makedirs(d, exist_ok=True); n = 0
    for p in sorted(glob.glob(f"{SRC}/{L}/iPhone/*.png")):
        o = f"{d}/{os.path.basename(p)[:2]}.webp"; Image.open(p).convert("RGB").resize((640, 1391), Image.LANCZOS, reducing_gap=2).save(o, quality=76, method=4); n += os.path.getsize(o)
    h = Image.open(glob.glob(f"{SRC}/{L}/Header/*.png")[0]).convert("RGB").resize((1470, 630), Image.LANCZOS, reducing_gap=2).crop((135, 0, 1335, 630)); h.save(f"{d}/cover.jpg", quality=86); return n + os.path.getsize(f"{d}/cover.jpg")
with ThreadPoolExecutor(2) as x: t = list(x.map(one, SLUGS))
print(len(t), "languages", round(sum(t) / 1e6, 1), "MB")
