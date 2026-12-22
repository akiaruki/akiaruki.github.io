"""Gallery pictures per language from the App Store set: python pictures.py <screenshots folder>. Needs Pillow."""
import json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "..", "..", "aki-camera", "assets", "l10n")
ORDER = ["01-film-camera", "04-shoot-the-stars", "02-vhs-camcorder", "09-manual-pro-tools", "05-74-film-looks", "08-black-and-white", "06-golden-grids", "03-retro-date-stamp", "10-fisheye", "07-panorama"]
total = 0
for slug, t in json.load(open(os.path.join(HERE, "text.json"), encoding="utf-8")).items():
    os.makedirs(os.path.join(OUT, slug), exist_ok=True)
    for i, name in enumerate(ORDER, 1):
        im = Image.open(os.path.join(sys.argv[1], "upload-" + t["store"], name + ".jpg")).convert("RGB")
        im = im.resize((520, round(im.height * 520 / im.width)), Image.LANCZOS)
        p = os.path.join(OUT, slug, f"{i:02d}.webp"); im.save(p, "WEBP", quality=70, method=4); total += os.path.getsize(p)
print("pictures", total // 1024, "KB", im.size)
