import sys, av
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
c = av.open(src); v = c.streams.video[0]
dur = c.duration / 1e6
ts = [dur * (i + 0.5) / 12 for i in range(12)]; i = 0; ims = []
for f in c.decode(video=0):
    t = float(f.pts * v.time_base)
    if i < len(ts) and t >= ts[i]:
        ims.append(f.to_image().resize((640, 360))); i += 1
    if i == len(ts): break
sheet = Image.new("RGB", (1920, 1440), "white")
for k, im in enumerate(ims): sheet.paste(im, ((k % 3) * 640, (k // 3) * 360))
sheet.save(out); print("dur", round(dur, 1))
