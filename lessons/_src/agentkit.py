"""Drawing helpers for the Agent AI world lessons (sections 1 and 2).
Everything is hand-drawn whiteboard style, like kit.py: chat bubbles, phones,
little agent figures, simple icons, token rows and checklists."""
from kit import *

PURPLE_M = "#7E5FB8"; TEAL_M = "#2A8C8C"


def wrap(s, n=28):
    words, lines, cur = s.split(), [], ""
    for w in words:
        if len(cur) + len(w) + 1 > n and cur:
            lines.append(cur); cur = w
        else:
            cur = (cur + " " + w).strip()
    if cur: lines.append(cur)
    return "\n".join(lines)


def bubble(text, pos, side="left", color=INK, size=22, n=26, fill="#FFFFFF"):
    """A chat bubble with a little tail. side='left' (the AI) or 'right' (you)."""
    t = hand(wrap(text, n), size, INK)
    w, h = t.width + 0.5, t.height + 0.4
    c = np.array([*pos[:2], 0])
    r = RoundedRectangle(corner_radius=0.22, width=w, height=h, stroke_color=color, stroke_width=3,
                         fill_color=fill, fill_opacity=1).move_to(c)
    sx = -1 if side == "left" else 1
    tip = c + np.array([sx * (w / 2 - 0.35), -h / 2, 0])
    tail = Polygon(tip + np.array([-0.12, 0.02, 0]), tip + np.array([0.12, 0.02, 0]), tip + np.array([sx * 0.25, -0.22, 0]),
                   stroke_color=color, stroke_width=3, fill_color=fill, fill_opacity=1)
    t.move_to(c)
    return VGroup(tail, r, t)


def phone(center, h=5.6, color=INK):
    c = np.array([*center[:2], 0]); w = h * 0.5
    body = RoundedRectangle(corner_radius=0.3, width=w, height=h, stroke_color=color, stroke_width=4).move_to(c)
    notch = RoundedRectangle(corner_radius=0.05, width=w * 0.3, height=0.1, stroke_width=0, fill_color=color, fill_opacity=1).move_to(c + UP * (h / 2 - 0.22))
    return VGroup(body, notch)


def bot(center, color=BLUE_M, s=1.0, face=True):
    """A small friendly agent: a rounded head with an antenna lantern."""
    c = np.array([*center[:2], 0])
    head = RoundedRectangle(corner_radius=0.22 * s, width=1.1 * s, height=0.85 * s, stroke_color=color, stroke_width=4,
                            fill_color="#FFFFFF", fill_opacity=1).move_to(c)
    ant = Line(c + UP * 0.42 * s, c + UP * 0.72 * s, stroke_color=color, stroke_width=4)
    bulb = Circle(radius=0.1 * s, stroke_color=color, fill_color=ORANGE_M, fill_opacity=1, stroke_width=3).move_to(c + UP * 0.8 * s)
    g = VGroup(head, ant, bulb)
    if face:
        g.add(Dot(c + np.array([-0.22, 0.06, 0]) * s, radius=0.07 * s, color=color),
              Dot(c + np.array([0.22, 0.06, 0]) * s, radius=0.07 * s, color=color),
              ArcBetweenPoints(c + np.array([-0.2, -0.17, 0]) * s, c + np.array([0.2, -0.17, 0]) * s, angle=0.9, stroke_color=color, stroke_width=3))
    return g


def person(center, color=INK, s=1.0):
    c = np.array([*center[:2], 0])
    head = Circle(radius=0.28 * s, stroke_color=color, stroke_width=4).move_to(c + UP * 0.45 * s)
    body = ArcBetweenPoints(c + np.array([-0.5, -0.45, 0]) * s, c + np.array([0.5, -0.45, 0]) * s, angle=-2.4, stroke_color=color, stroke_width=4)
    return VGroup(head, body)


def icon(name, center, s=0.7, color=INK):
    """Simple sketched icons: mail, cal, folder, card, lock, key, gear, globe, doc, mic, cam, music, chart, slides, clock, chat, bank, heart, photo, search."""
    c = np.array([*center[:2], 0]); h = s
    sw = 3.5
    R = lambda w, hh, at=ORIGIN: RoundedRectangle(corner_radius=0.06, width=w, height=hh, stroke_color=color, stroke_width=sw).move_to(c + at)
    L = lambda a, b: Line(c + np.array([*a, 0]) * h, c + np.array([*b, 0]) * h, stroke_color=color, stroke_width=sw)
    if name == "mail":
        return VGroup(R(1.2 * h, 0.8 * h), L((-0.6, 0.4), (0, -0.05)), L((0.6, 0.4), (0, -0.05)))
    if name == "cal":
        g = VGroup(R(1.1 * h, 1.0 * h), L((-0.55, 0.22), (0.55, 0.22)), L((-0.3, 0.6), (-0.3, 0.38)), L((0.3, 0.6), (0.3, 0.38)))
        for i in range(3):
            for j in range(2):
                g.add(Dot(c + np.array([-0.3 + 0.3 * i, -0.05 - 0.25 * j, 0]) * h, radius=0.04 * h * 1.5, color=color))
        return g
    if name == "folder":
        return VGroup(Polygon(*[c + np.array([*p, 0]) * h for p in [(-0.6, -0.4), (-0.6, 0.4), (-0.2, 0.4), (-0.1, 0.28), (0.6, 0.28), (0.6, -0.4)]], stroke_color=color, stroke_width=sw))
    if name == "card":
        return VGroup(R(1.2 * h, 0.78 * h), L((-0.6, 0.15), (0.6, 0.15)), L((-0.45, -0.2), (-0.1, -0.2)))
    if name == "lock":
        return VGroup(R(0.9 * h, 0.7 * h, DOWN * 0.15 * h), Arc(radius=0.28 * h, start_angle=0, angle=PI, stroke_color=color, stroke_width=sw).move_to(c + UP * 0.32 * h))
    if name == "key":
        return VGroup(Circle(radius=0.22 * h, stroke_color=color, stroke_width=sw).move_to(c + LEFT * 0.35 * h), L((-0.13, 0), (0.6, 0)), L((0.45, 0), (0.45, -0.2)), L((0.3, 0), (0.3, -0.15)))
    if name == "gear":
        g = VGroup(Circle(radius=0.32 * h, stroke_color=color, stroke_width=sw).move_to(c), Circle(radius=0.12 * h, stroke_color=color, stroke_width=sw).move_to(c))
        for k in range(8):
            a = k * PI / 4
            g.add(L((0.32 * np.cos(a), 0.32 * np.sin(a)), (0.48 * np.cos(a), 0.48 * np.sin(a))))
        return g
    if name == "globe":
        return VGroup(Circle(radius=0.45 * h, stroke_color=color, stroke_width=sw).move_to(c), Ellipse(width=0.4 * h, height=0.9 * h, stroke_color=color, stroke_width=sw).move_to(c), L((-0.45, 0), (0.45, 0)))
    if name == "doc":
        g = VGroup(Polygon(*[c + np.array([*p, 0]) * h for p in [(-0.4, -0.55), (-0.4, 0.55), (0.2, 0.55), (0.4, 0.35), (0.4, -0.55)]], stroke_color=color, stroke_width=sw))
        for k in range(3): g.add(L((-0.25, 0.2 - 0.2 * k), (0.25, 0.2 - 0.2 * k)))
        return g
    if name == "mic":
        return VGroup(RoundedRectangle(corner_radius=0.15 * h, width=0.32 * h, height=0.6 * h, stroke_color=color, stroke_width=sw).move_to(c + UP * 0.15 * h),
                      Arc(radius=0.3 * h, start_angle=PI, angle=PI, stroke_color=color, stroke_width=sw).move_to(c + DOWN * 0.08 * h), L((0, -0.38), (0, -0.55)))
    if name == "cam":
        return VGroup(R(0.85 * h, 0.6 * h, LEFT * 0.12 * h), Polygon(c + np.array([0.3, 0, 0]) * h, c + np.array([0.6, 0.25, 0]) * h, c + np.array([0.6, -0.25, 0]) * h, stroke_color=color, stroke_width=sw))
    if name == "music":
        return VGroup(L((-0.15, -0.35), (-0.15, 0.45)), L((-0.15, 0.45), (0.35, 0.35)), L((0.35, 0.35), (0.35, -0.45)),
                      Circle(radius=0.13 * h, stroke_color=color, stroke_width=sw).move_to(c + np.array([-0.28, -0.38, 0]) * h),
                      Circle(radius=0.13 * h, stroke_color=color, stroke_width=sw).move_to(c + np.array([0.22, -0.48, 0]) * h))
    if name == "chart":
        g = VGroup(L((-0.55, -0.45), (0.55, -0.45)), L((-0.55, -0.45), (-0.55, 0.5)))
        for k, v in enumerate([0.35, 0.6, 0.85]):
            g.add(Rectangle(width=0.2 * h, height=v * h, stroke_color=color, stroke_width=sw).move_to(c + np.array([-0.3 + 0.3 * k, -0.45 + v / 2, 0]) * h))
        return g
    if name == "slides":
        return VGroup(R(1.2 * h, 0.8 * h), L((-0.4, 0.15), (0.4, 0.15)), L((-0.4, -0.1), (0.1, -0.1)), L((0, -0.4), (0, -0.6)))
    if name == "clock":
        return VGroup(Circle(radius=0.45 * h, stroke_color=color, stroke_width=sw).move_to(c), L((0, 0), (0, 0.3)), L((0, 0), (0.22, -0.08)))
    if name == "chat":
        return bubble("…", center, color=color, size=int(22 * h))
    if name == "bank":
        g = VGroup(Polygon(c + np.array([-0.6, 0.25, 0]) * h, c + np.array([0, 0.55, 0]) * h, c + np.array([0.6, 0.25, 0]) * h, stroke_color=color, stroke_width=sw), L((-0.6, -0.5), (0.6, -0.5)))
        for k in range(4): g.add(L((-0.42 + 0.28 * k, 0.15), (-0.42 + 0.28 * k, -0.4)))
        return g
    if name == "heart":
        return VGroup(VMobject(stroke_color=color, stroke_width=sw).set_points_smoothly([c + np.array([*p, 0]) * h for p in
                      [(0, -0.45), (-0.45, 0), (-0.38, 0.35), (-0.1, 0.38), (0, 0.18), (0.1, 0.38), (0.38, 0.35), (0.45, 0), (0, -0.45)]]))
    if name == "photo":
        return VGroup(R(1.1 * h, 0.85 * h), Polygon(c + np.array([-0.45, -0.3, 0]) * h, c + np.array([-0.1, 0.1, 0]) * h, c + np.array([0.2, -0.3, 0]) * h, stroke_color=color, stroke_width=sw),
                      Circle(radius=0.1 * h, stroke_color=color, stroke_width=sw).move_to(c + np.array([0.25, 0.15, 0]) * h))
    if name == "search":
        return VGroup(Circle(radius=0.3 * h, stroke_color=color, stroke_width=sw).move_to(c + np.array([-0.1, 0.1, 0]) * h), L((0.12, -0.12), (0.45, -0.45)))
    return VGroup(R(0.8 * h, 0.8 * h))


def labelled(name, label, center, s=0.7, color=INK, size=20):
    i = icon(name, center, s, color)
    t = tx(label, (center[0], center[1] - 0.62 * s - 0.25), size, color)
    return VGroup(i, t)


def tick(center, color=GREEN_M, s=0.3):
    c = np.array([*center[:2], 0])
    return VMobject(stroke_color=color, stroke_width=5).set_points_as_corners([c + np.array([-1, 0, 0]) * s, c + np.array([-0.3, -0.7, 0]) * s, c + np.array([1, 0.8, 0]) * s])


def cross(center, color=RED_M, s=0.25):
    c = np.array([*center[:2], 0])
    return VGroup(Line(c + np.array([-s, -s, 0]), c + np.array([s, s, 0]), stroke_color=color, stroke_width=5),
                  Line(c + np.array([-s, s, 0]), c + np.array([s, -s, 0]), stroke_color=color, stroke_width=5))


def checklist(items, top_left, size=24, gap=0.55, color=INK):
    """items: list of (text, mark) where mark is 'ok', 'no' or None. Returns (group, rows)."""
    x, y = top_left
    rows = VGroup()
    for i, (t, m) in enumerate(items):
        yy = y - i * gap
        box_ = Square(0.32, stroke_color=color, stroke_width=3).move_to([x + 0.16, yy, 0])
        lab = hand(t, size, color); lab.move_to([x + 0.55, yy, 0], aligned_edge=LEFT)
        row = VGroup(box_, lab)
        if m == "ok": row.add(tick((x + 0.2, yy + 0.05), s=0.22))
        if m == "no": row.add(cross((x + 0.16, yy), s=0.15))
        rows.add(row)
    return rows


def tokens(words, center, size=24, colors=None, gap=0.08):
    """A row of token chips."""
    chips = VGroup()
    for i, w in enumerate(words):
        col = (colors[i % len(colors)] if colors else BLUE_M)
        t = hand(w, size, INK)
        r = RoundedRectangle(corner_radius=0.1, width=t.width + 0.25, height=0.55, stroke_color=col, stroke_width=3,
                             fill_color=col, fill_opacity=0.12)
        chips.add(VGroup(r, t.move_to(r)))
    chips.arrange(RIGHT, buff=gap).move_to([*center[:2], 0])
    return chips


def bar(value, pos, w=4.0, h=0.32, color=BLUE_M, label=None, size=20):
    x, y = pos
    track = Rectangle(width=w, height=h, stroke_color=GREY_M, stroke_width=2).move_to([x + w / 2, y, 0])
    fill = Rectangle(width=max(0.02, w * value), height=h, stroke_width=0, fill_color=color, fill_opacity=0.75).move_to([x, y, 0], aligned_edge=LEFT)
    g = VGroup(track, fill)
    if label: g.add(tx(label, (x - 0.15, y), size, INK).align_to(track, RIGHT).shift(LEFT * (w + 0.2)))
    return g


def codebox(lines, center, size=20, w=None, color=INK, mono="Menlo"):
    """A monospace block (JSON, a config, a prompt)."""
    body = VGroup(*[Text(l, font=mono, font_size=size, color=color) for l in lines]).arrange(DOWN, aligned_edge=LEFT, buff=0.1)
    ww = w or body.width + 0.6
    r = RoundedRectangle(corner_radius=0.15, width=ww, height=body.height + 0.5, stroke_color=color, stroke_width=3,
                         fill_color="#F2EEE4", fill_opacity=1).move_to([*center[:2], 0])
    body.move_to(r).align_to(r, LEFT).shift(RIGHT * 0.3)
    return VGroup(r, body)


def bob(amp=0.06, speed=2.0):
    """alive() fn: gentle up-down float."""
    def f(m, t):
        m.shift(UP * amp * speed * np.cos(speed * t) / 30)
    return f


# ---------- the Errand Road lessons ----------
KEEPER = {"cottage": "nib", "workshop": "bellows", "market": "haggle", "mill": "tally", "wells": "plink"}
PLACE = {"cottage": "Latchkey Cottage", "workshop": "The Morning Workshop", "market": "The Lantern Market", "mill": "The Bead Mill", "wells": "The Echo Wells"}


def keeper(place, pos, h=2.6, pose="idle"):
    """The gatekeeper's painted sprite, as a sticker on the board."""
    from PIL import Image as PI
    p = ROOT.parents[1] / "public/art/agents" / KEEPER[place] / f"{pose}.webp"
    im = PI.open(p).convert("RGBA"); im = im.crop(im.getbbox())
    return ImageMobject(np.array(im)).set_height(h).move_to([pos[0], pos[1], 0])


def pop(*ms):
    """Several things springing in, one after another."""
    return LaggedStart(*[GrowFromCenter(m) for m in ms], lag_ratio=0.25)


def arrow(a, b, color=GREY_M, sw=4):
    return rarrow(np.array([a[0], a[1], 0]), np.array([b[0], b[1], 0]), color=color, sw=sw)


def cbox(label, pos, w=2.6, h=1.0, color=BLUE_M, size=24, fill=0.1):
    """A filled box with a label (wraps on \\n)."""
    r = rrect(w, h, (pos[0], pos[1], 0), color=color)
    bg = Rectangle(width=w, height=h, stroke_width=0, fill_color=color, fill_opacity=fill).move_to([pos[0], pos[1], 0])
    return VGroup(bg, r, hand(label, size, INK).move_to([pos[0], pos[1], 0]))


class Road(Lecture):
    """A lesson on the Errand Road: title(), sections through s(), recap() with the keeper, then go()."""
    PLACE = "cottage"; CODE = "1.1"; TITLE = ""; LESSON = ""

    def title(self):
        self.S = {}
        return title_card(self, self.PLACE, self.TITLE, PLACE[self.PLACE])

    def s(self, name, *steps):
        return [*section_steps(self, self.S, name), *steps]

    def recap(self, *lines):
        k = keeper(self.PLACE, (4.6, -0.7), 3.6)
        g = VGroup()
        for i, l in enumerate(lines):
            y = 1.5 - i * 1.15
            g.add(VGroup(tick((-5.9, y), s=0.28), hand(l, 32, INK).move_to([-5.3, y, 0], aligned_edge=LEFT)))
        return [*section_steps(self, self.S, "What you carry"), *[[Create(r[0]), Write(r[1])] for r in g], FadeIn(k, shift=LEFT * 1.2)]

    def go(self, beats):
        self.run(beats)
        self.srt(str(ROOT.parent / "out" / f"{self.LESSON}.srt"))
        self.manifest(ROOT.parent / "out" / f"{self.LESSON}.json", id=self.LESSON)
