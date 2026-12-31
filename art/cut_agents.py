"""Cut the creature sheets (3x2 grid on magenta) into aligned transparent frames the app can animate.
Usage: <python with Pillow, numpy and scipy> art/cut_agents.py
Writes public/art/agents/<name>/{idle,talk,blink,cross,sad,happy}.webp (560px) and <name>/face.webp.
Frames talk and blink are nudged to line up with idle, so swapping them reads as one creature moving."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = Path(__file__).resolve().parents[1]; SRC = ROOT / "art/agents"; OUT = ROOT / "public/art/agents"
POSES = ["idle", "talk", "blink", "cross", "sad", "happy"]; S = 560

def key(im):
    a = np.asarray(im.convert("RGB")).astype(float) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = np.clip(np.minimum(r, b) - g, 0, 1)                      # how magenta a pixel is
    alpha = np.clip(1 - (m - 0.12) / 0.55, 0, 1)
    spill = np.clip(np.minimum(r, b) - g, 0, None) * np.where(alpha < 0.999, 1.0, 0.75)
    rgb = np.stack([r - spill, g, b - spill], -1)
    return Image.fromarray((np.dstack([np.clip(rgb, 0, 1), alpha]) * 255).astype("uint8"), "RGBA")

def lamp(im):
    """Maren is painted as light on black: brightness becomes opacity."""
    a = np.asarray(im.convert("RGB")).astype(float) / 255; m = a.max(-1); al = np.clip((m - 0.05) * 1.5, 0, 1)
    return Image.fromarray((np.dstack([np.clip(a / np.maximum(m, 0.05)[..., None] * np.clip(m * 1.25, 0, 1)[..., None] ** 0.6, 0, 1), al]) * 255).astype("uint8"), "RGBA")

def lum(im, n=140):
    a = np.asarray(im.resize((n, n))).astype(float); return a[..., :3].mean(-1) * a[..., 3] / 255

def shift_to(ref, im, n=140, r=7):
    A, B = lum(ref, n), lum(im, n); best = (1e18, 0, 0)
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            e = np.abs(A - np.roll(np.roll(B, dy, 0), dx, 1))[r:-r, r:-r].mean()
            if e < best[0]: best = (e, dx, dy)
    k = im.width / n; return round(best[1] * k), round(best[2] * k)

for f in sorted(SRC.glob("*.png")):
    if f.stem == "map": continue
    if f.stem.startswith("gate-"):                                # closed on the left, open on the right
        im = Image.open(f).convert("RGB"); h2 = im.width // 2; (OUT / "gates").mkdir(parents=True, exist_ok=True)
        for x, n in ((0, "closed"), (h2, "open")): im.crop((x + 4, 0, x + h2 - 4, im.height)).resize((900, 1200), Image.LANCZOS).save(OUT / "gates" / f"{f.stem[5:]}-{n}.webp", quality=84)
        print("cut", f.stem); continue
    sheet = lamp(Image.open(f)) if f.stem == "maren" else key(Image.open(f)); A = np.asarray(sheet).copy(); H, W = A.shape[:2]; w, h = W // 3, H // 2; P = 70
    d = OUT / f.stem; d.mkdir(parents=True, exist_ok=True)
    # Give every painted blob to the cell its middle sits in, so an antenna crossing a cell edge stays with its owner.
    lab, n = ndimage.label(ndimage.binary_dilation(A[..., 3] > 25, iterations=14 if f.stem == "maren" else 6)); size = ndimage.sum(A[..., 3] > 25, lab, range(1, n + 1))
    mid = ndimage.center_of_mass(lab > 0, lab, range(1, n + 1)); cells = []
    for i in range(6):
        cx, cy = i % 3, i // 3
        own = [k + 1 for k in range(n) if size[k] > 300 and int(mid[k][1] // w) == cx and int(mid[k][0] // h) == cy]
        B = A.copy(); B[~np.isin(lab, own)] = 0
        full = Image.new("RGBA", (W + 2 * P, H + 2 * P)); full.paste(Image.fromarray(B, "RGBA"), (P, P))
        cells.append(full.crop((cx * w, cy * h, (cx + 1) * w + 2 * P, (cy + 1) * h + 2 * P)))
    for i, c in enumerate(cells):
        dx, dy = shift_to(cells[0], c) if i in (1, 2) and f.stem != "maren" else (0, 0)
        if f.stem == "maren" and i < 3: b0, b = cells[0].getbbox(), c.getbbox(); dx, dy = (b0[0] + b0[2] - b[0] - b[2]) // 2, 0
        if i > 2:                                                  # moods: stand on the same ground line, centred
            b0, b = cells[0].getbbox(), c.getbbox(); dy = b0[3] - b[3]; dx = (b0[0] + b0[2] - b[0] - b[2]) // 2 if i != 5 else 0
        b0 = cells[0].getbbox(); dx += (c.width - b0[0] - b0[2]) // 2; dy += int(c.height * 0.94) - b0[3]   # idle: centred, feet at 94%
        out = Image.new("RGBA", c.size); out.paste(c, (dx, dy)); out.resize((S, S), Image.LANCZOS).save(d / f"{POSES[i]}.webp", quality=86)
    b = cells[0].getbbox(); s = int((b[2] - b[0]) * 0.72); cx = (b[0] + b[2]) // 2
    cells[0].crop((cx - s // 2, b[1], cx + s // 2, b[1] + s)).resize((128, 128), Image.LANCZOS).save(d / "face.webp", quality=86)
    print("cut", f.stem)
