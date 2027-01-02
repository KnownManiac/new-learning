"""Turn the painted entrance art into what the app shows: public/art/worlds/<id>-closed.webp, -open.webp and bg-*.webp.
Usage: <python with Pillow> art/cut_worlds.py    Then measure the doors and set `door` for that world in content/worlds.ts."""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]; SRC = ROOT / "art/worlds"; OUT = ROOT / "public/art/worlds"; OUT.mkdir(parents=True, exist_ok=True)
for f in sorted(SRC.glob("*.png")):
    im = Image.open(f).convert("RGB")
    if f.stem.startswith("bg-"):
        im.resize((1400, 2100) if im.height > im.width else (2400, 1600), Image.LANCZOS).save(OUT / f"{f.stem}.webp", quality=82)
    else:
        w = im.width // 2
        for x, n in ((0, "closed"), (w, "open")): im.crop((x + 4, 0, x + w - 4, im.height)).resize((900, 1200), Image.LANCZOS).save(OUT / f"{f.stem}-{n}.webp", quality=84)
    print("cut", f.stem)
