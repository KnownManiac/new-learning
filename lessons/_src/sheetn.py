import sys, av
from PIL import Image
src, out, n = sys.argv[1], sys.argv[2], int(sys.argv[3])
c = av.open(src); v = c.streams.video[0]; dur = c.duration / 1e6
ts = [dur * (i + 0.5) / n for i in range(n)]; i = 0; ims = []
for f in c.decode(video=0):
    t = float(f.pts * v.time_base)
    if i < len(ts) and t >= ts[i]:
        ims.append((t, f.to_image().resize((640, 360)))); i += 1
    if i == len(ts): break
cols = 4; rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (640 * cols, 360 * rows), "white")
from PIL import ImageDraw
d = ImageDraw.Draw(sheet)
for k, (t, im) in enumerate(ims):
    x, y = (k % cols) * 640, (k // cols) * 360
    sheet.paste(im, (x, y)); d.text((x + 560, y + 5), f"{t:.1f}s", fill="red")
sheet.save(out); print("dur", round(dur, 1))
