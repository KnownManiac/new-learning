"""Remove a flat white background (flood fill from the edges) and split a
character lineup into separate trimmed PNGs. Usage: cutout.py lineup.png outdir prefix"""
import sys
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

NAMES = ["quill", "you", "pip", "lyra", "brom", "kestrel", "barnaby"]

def matte(im, tol=22):
    a = np.asarray(im.convert("RGB")).astype(int)
    h, w, _ = a.shape
    near = (np.abs(a - 255).max(axis=2) <= tol)
    bg = np.zeros((h, w), bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if near[y, x] and not bg[y, x]: bg[y, x] = True; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if near[y, x] and not bg[y, x]: bg[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and near[ny, nx] and not bg[ny, nx]:
                bg[ny, nx] = True; q.append((ny, nx))
    alpha = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    out = im.convert("RGBA"); out.putalpha(alpha)
    return out, ~bg

def split(fg, n=7, mingap=6):
    cols = fg.sum(axis=0) > 30
    segs, start = [], None
    for x, on in enumerate(list(cols) + [False]):
        if on and start is None: start = x
        if not on and start is not None: segs.append([start, x]); start = None
    # merge until n segments by closing the smallest gaps
    while len(segs) > n:
        gaps = [segs[i + 1][0] - segs[i][1] for i in range(len(segs) - 1)]
        i = int(np.argmin(gaps))
        segs[i] = [segs[i][0], segs[i + 1][1]]; del segs[i + 1]
    return segs

if __name__ == "__main__":
    src, outdir, prefix = sys.argv[1], Path(sys.argv[2]), sys.argv[3]
    outdir.mkdir(parents=True, exist_ok=True)
    im = Image.open(src)
    rgba, fg = matte(im)
    c = fg.sum(axis=0).astype(float)
    xs = np.where(c > 30)[0]; x0, x1 = xs.min(), xs.max()
    cuts = [x0]
    for k in range(1, 7):
        e = int(x0 + (x1 - x0) * k / 7)
        win = c[e - 70:e + 70]
        cuts.append(e - 70 + int(np.argmin(win)))
    cuts.append(x1 + 1)
    for name, a, b in zip(NAMES, cuts[:-1], cuts[1:]):
        crop = rgba.crop((a, 0, b, im.height))
        from scipy import ndimage
        al = np.asarray(crop)[..., 3] > 40
        lab, n = ndimage.label(al)
        if n:
            sizes = ndimage.sum(al, lab, range(1, n + 1))
            keep = np.isin(lab, [i + 1 for i, sz in enumerate(sizes) if sz >= 0.08 * sizes.max()])
            A2 = np.asarray(crop).copy(); A2[..., 3] = np.where(keep, A2[..., 3], 0)
            crop = Image.fromarray(A2)
        crop = crop.crop(crop.getbbox())
        crop.save(outdir / f"{prefix}-{name}.png")
    print(prefix, cuts)
    rgba.save(outdir / f"{prefix}-lineup.png")
