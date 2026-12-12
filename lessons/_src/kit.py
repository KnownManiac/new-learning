"""Shared drawing helpers for the quest lessons."""
from wb import *

ART = ROOT / "art"

def heading(s, color=INK):
    t = hand(s, 44, color, font=TITLE).to_corner(UL, buff=0.45)
    u = rline(t.get_corner(DL) + DOWN * 0.08, t.get_corner(DR) + DOWN * 0.08 + RIGHT * 0.2, color=RED_M, sw=5)
    return VGroup(t, u)

def tx(s, pos, size=28, color=INK, font=HAND):
    return hand(s, size, color, font=font).move_to([pos[0], pos[1], 0])

def eq(s, pos, size=44, color=INK):
    return MathTex(s, font_size=size, color=color).move_to([pos[0], pos[1], 0])

def frozen(base):
    m = base.copy(); m.base = base
    return m

def pose(m, ang=0.0, about=ORIGIN, shift=ORIGIN):
    m.become(m.base.copy().rotate(ang, about_point=np.array([*about[:2], 0])).shift(np.array([*shift[:2], 0])))

def arrow_vec(o, v, color=BLUE_M, sw=5, head=0.2):
    o = np.array([*o[:2], 0.0]); v = np.array([*v[:2], 0.0])
    return Arrow(o, o + v, buff=0, color=color, stroke_width=sw, max_tip_length_to_length_ratio=0.18,
                 tip_length=head)

def grid(x0, y0, w, h, step=0.5, color="#D9D4C7"):
    g = VGroup()
    for x in np.arange(x0, x0 + w + 1e-6, step):
        g.add(Line([x, y0, 0], [x, y0 + h, 0], stroke_color=color, stroke_width=1.2))
    for y in np.arange(y0, y0 + h + 1e-6, step):
        g.add(Line([x0, y, 0], [x0 + w, y, 0], stroke_color=color, stroke_width=1.2))
    return g

def axes2(o, w, h, xl="", yl="", sw=3):
    o = np.array(o)
    ax = VGroup(rarrow(o, o + [w, 0], sw=sw, head=0.15), rarrow(o, o + [0, h], sw=sw, head=0.15))
    labs = VGroup()
    if xl: labs.add(tx(xl, o + [w - 0.5, -0.3], 22, GREY_M))
    if yl: labs.add(tx(yl, o + [0.5, h + 0.1], 22, GREY_M))
    return VGroup(ax, labs)

def card(title, lines, center, w=4.2, color=INK, size=24):
    c = np.array([*center[:2], 0])
    body = VGroup(*[hand(l, size, INK) for l in lines]).arrange(DOWN, aligned_edge=LEFT, buff=0.14)
    t = hand(title, size + 4, color, font=TITLE)
    h = t.height + body.height + 0.75
    r = rrect(w, h, c, color=color)
    t.move_to(c + UP * (h / 2 - 0.4))
    body.next_to(t, DOWN, buff=0.22).align_to(r, LEFT).shift(RIGHT * 0.3)
    return VGroup(r, t, body)

def title_card(scene, region, title, sub):
    """Region vignette + lesson title; returns steps."""
    img = ART / f"{region}.png"
    steps = []
    if img.exists():
        pic = ImageMobject(str(img)).set_height(4.5).move_to([0, 0.95, 0])
        frame = rrect(pic.width + 0.15, pic.height + 0.15, pic.get_center(), color=INK, sw=4)
        steps.append([FadeIn(pic, scale=1.03), Create(frame)])
        t = hand(title, 60, INK, font=TITLE).move_to([0, -1.95, 0])
    else:
        t = hand(title, 80, INK, font=TITLE).move_to(UP * 0.5)
    if t.width > 12.6: t.scale_to_fit_width(12.6)
    s = hand(sub, 26, GREY_M).next_to(t, DOWN, buff=0.12)
    steps += [Write(t), Write(s)]
    return steps

def section_steps(scene, S, title, *keep):
    big = hand(title, 64, INK, font=TITLE).move_to(UP * 0.3)
    h = heading(title)
    S["h"] = h
    if keep:
        big.move_to(UP * 2.0)
    return [scene.sec(title), [*scene.wipe(*keep), Write(big)], [ReplacementTransform(big, h[0]), Create(h[1])]]
