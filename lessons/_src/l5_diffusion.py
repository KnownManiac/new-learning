"""Region 5 · Diffusion Isles — Pictures out of noise."""
from kit import *

LESSON = "diffusion-isles"

NX, NY = 28, 18


def picture(variant=0):
    """A tiny pixel picture: night sky, moon, island, palm, sea. Returns (NY, NX, 3) in 0..1."""
    img = np.zeros((NY, NX, 3))
    for y in range(NY):
        for x in range(NX):
            sky = np.array([0.10, 0.14, 0.32]) + 0.012 * y * np.array([0.2, 0.3, 0.6])
            c = sky
            if y < 6: c = np.array([0.16, 0.36, 0.62]) * (0.7 + 0.04 * y)   # sea (bottom rows: y small = bottom)
            mx, my = (20, 13) if variant == 0 else (7, 14)
            if (x - mx) ** 2 + (y - my) ** 2 < 6: c = np.array([0.98, 0.93, 0.70])
            ix = 10 if variant == 0 else 17
            if y in (5, 6, 7) and abs(x - ix) < (9 - y) * 1.6: c = np.array([0.86, 0.74, 0.45])
            if variant == 0 and x == ix + 1 and 7 <= y <= 11: c = np.array([0.45, 0.30, 0.18])
            if variant == 0 and y == 12 and ix - 2 <= x <= ix + 4: c = np.array([0.22, 0.62, 0.32])
            if variant == 1:
                for px in (ix - 2, ix + 2):
                    if x == px and 7 <= y <= 10: c = np.array([0.45, 0.30, 0.18])
                    if y == 11 and px - 2 <= x <= px + 2: c = np.array([0.22, 0.62, 0.32])
            img[y, x] = c
    return img


class L5(Lecture):
    def construct(self):
        sc = self; S = {}
        rng = np.random.default_rng(9)
        NOISE = rng.normal(0.5, 0.32, (NY, NX, 3))
        CELL = 0.2

        def pixel_grid(center, get_img):
            cx, cy = center
            def build():
                im = np.clip(get_img(), 0, 1)
                g = VGroup()
                for y in range(NY):
                    for x in range(NX):
                        g.add(Square(side_length=CELL * 0.96, stroke_width=0, fill_opacity=1,
                                     fill_color=rgb_to_color(im[y, x])).move_to([cx + (x - NX / 2 + 0.5) * CELL, cy + (y - NY / 2 + 0.5) * CELL, 0]))
                return g
            return always_redraw(build)

        def intro():
            return title_card(sc, "diffusion", "Pictures Out of Noise", "Diffusion Isles · lesson 5")

        # ---------- 1. picture to noise ----------
        def s1a():
            t = ValueTracker(0.0); S["t1"] = t
            x0 = picture(0)
            def img():
                a = 1 - t.get_value()
                return np.sqrt(a) * x0 + np.sqrt(1 - a) * NOISE
            g = pixel_grid((-2.6, 0.2), img)
            frame = rrect(NX * CELL + 0.25, NY * CELL + 0.25, (-2.6, 0.2, 0), color=INK, sw=3)
            lab = always_redraw(lambda: tx(f"noise: {t.get_value():.0%}", (-2.6, -2.1), 28, RED_M))
            S["grid1"] = VGroup(g, frame, lab)
            return [*section_steps(sc, S, "From picture to noise"), [FadeIn(g), Create(frame)], FadeIn(lab)]

        def s1b():
            eqn = MathTex(r"x_t = \sqrt{\bar\alpha_t}\,x_0 + \sqrt{1-\bar\alpha_t}\,\epsilon", font_size=38, color=INK).move_to([3.7, 1.2, 0])
            n = tx("a little more static, every step", (3.7, 0.3), 26, GREY_M)
            return [Write(eqn), Write(n), Move(S["t1"].animate.set_value(1.0), rate_func=linear)]

        # ---------- 2. learn to undo one step ----------
        def s2a():
            boxes = VGroup(
                VGroup(rrect(2.6, 1.3, (-4.6, 0.6, 0), color=GREY_M), tx("noisy picture", (-4.6, 0.75), 24), tx("+ step number", (-4.6, 0.3), 20, GREY_M)),
                VGroup(rrect(2.8, 1.5, (-0.6, 0.6, 0), color=BLUE_M, sw=5), tx("denoiser", (-0.6, 0.8), 30, BLUE_M), tx("a neural net", (-0.6, 0.3), 20, GREY_M)),
                VGroup(rrect(2.6, 1.3, (3.6, 0.6, 0), color=RED_M), tx("its guess of", (3.6, 0.8), 24, INK), tx("the noise", (3.6, 0.35), 24, RED_M)))
            ars = VGroup(rarrow((-3.25, 0.6), (-2.05, 0.6), color=GREY_M), rarrow((0.85, 0.6), (2.25, 0.6), color=GREY_M))
            S["pipe"] = VGroup(boxes, ars)
            return [*section_steps(sc, S, "Learn to undo one step"), draw(boxes[0]), [Create(ars[0]), draw(boxes[1])], [Create(ars[1]), draw(boxes[2])]]

        def s2b():
            n = VGroup(tx("training: we added the noise ourselves,", (0, -1.2), 28, INK),
                       tx("so we always know the right answer", (0, -1.7), 28, GREEN_M))
            return [Write(n[0]), [Write(n[1]), highlight(n[1])]]

        # ---------- 3. noise to picture ----------
        def s3a():
            t = ValueTracker(1.0); S["t3"] = t
            x0 = picture(1)
            def img():
                a = 1 - t.get_value()
                return np.sqrt(max(a, 0)) * x0 + np.sqrt(1 - max(a, 0)) * NOISE[::-1]
            g = pixel_grid((-3.3, 0.2), img)
            frame = rrect(NX * CELL + 0.25, NY * CELL + 0.25, (-3.3, 0.2, 0), color=INK, sw=3)
            lab = always_redraw(lambda: tx(f"step {int(50 * t.get_value())} of 50", (-3.3, -2.1), 28, BLUE_M))
            return [*section_steps(sc, S, "Pure noise to a new picture"), [FadeIn(g), Create(frame), FadeIn(lab)],
                    Move(t.animate.set_value(0.0), rate_func=rate_functions.ease_out_sine)]

        def s3b():
            # point cloud: noise flowing into a spiral
            n = 160
            th = np.linspace(0.5, 4.2 * np.pi, n)
            target = np.stack([0.11 * th * np.cos(th), 0.11 * th * np.sin(th)], 1)
            start = rng.normal(0, 1.1, (n, 2))
            k = ValueTracker(0.0); S["k3"] = k
            C = np.array([3.6, 0.2])
            def cloud():
                u = smooth(k.get_value())
                pts = (1 - u) * start + u * target + (1 - u) * u * 0.6 * np.stack([np.sin(7 * th), np.cos(5 * th)], 1)
                return VGroup(*[Dot([C[0] + p[0], C[1] + p[1], 0], radius=0.04, color=ORANGE_M) for p in pts])
            d = always_redraw(cloud)
            lab = tx("same trick on 2D points", (3.6, -2.1), 24, GREY_M)
            return [FadeIn(d), Write(lab), Move(k.animate.set_value(1.0))]

        # ---------- 4. steering with words ----------
        def s4a():
            pr = VGroup(rrect(5.2, 0.8, (-3.6, 1.6, 0), color=INK, sw=3), tx("“an island at night, one palm tree”", (-3.6, 1.6), 24, INK))
            emb = VGroup(*[Rectangle(width=0.14, height=0.2 + 0.5 * abs(np.sin(i * 1.3)), fill_color=BLUE_M, fill_opacity=0.7, stroke_width=0)
                           .move_to([-5.6 + i * 0.22, 0.4, 0], aligned_edge=DOWN) for i in range(18)])
            el = tx("text → vector", (-3.6, 0.0), 22, GREY_M)
            dn = VGroup(rrect(2.8, 1.4, (1.6, 0.5, 0), color=BLUE_M, sw=5), tx("denoiser", (1.6, 0.5), 30, BLUE_M))
            ar = rarrow((-1.4, 0.6), (0.15, 0.55), color=GREY_M)
            out = tx("each step nudged toward the words", (1.6, -0.6), 24, INK)
            g = MathTex(r"\text{guidance: } \hat\epsilon = \epsilon_\varnothing + s\,(\epsilon_{\text{text}} - \epsilon_\varnothing)", font_size=34, color=RED_M).move_to([1.2, -1.6, 0])
            return [*section_steps(sc, S, "Steering with words"), draw(pr), [FadeIn(emb, lag_ratio=0.05), Write(el)], [Create(ar), draw(dn)], Write(out), Write(g)]

        def recap():
            c = card("Diffusion Isles: what you carry", ["add noise step by step until only static is left",
                                                         "train a net to guess the noise at any step",
                                                         "start from pure noise; remove a little, many times",
                                                         "the text prompt steers every step"], (0, 0.4), w=9.8, size=27)
            return [sc.sec("Recap"), [*sc.wipe(), draw(c)]]

        def tease():
            return [Write(tx("Next: the Reward Wastes, where machines learn from trial, error and treasure.", (0, -2.7), 26, GREY_M))]

        beats = [
            [("Welcome to the Diffusion Isles. See how the islands dissolve into sparkling mist at the edges? That mist is the secret behind every A I image generator.", intro),
             ("Let's sail out.", None)],
            [("Start with a picture. A little island under the moon, made of pixels. Now add a pinch of random static.", s1a),
             ("And a bit more, step after step, until nothing is left but noise. Each step follows a simple formula: keep most of the picture, mix in a little noise.", s1b)],
            [("Destroying a picture is easy. The clever part is learning to undo one step. A neural network looks at a noisy picture, plus how noisy it is.", s2a),
             ("Its only job is to guess which noise was added. During training, we added the noise ourselves, so we always know the right answer. Millions of free practice questions.", s2b)],
            Ask("pip-why-noise", "pip", "But why add noise just to take it away again? That seems like a lot of extra work.", [
                [("Because cleaning up a little mess is a much easier lesson than painting from nothing, Pip. The noise gives the model practice at every level of mess, from a speck of static to a total blizzard.", None),
                 ("Once it can clean a little at a time, you can start from pure noise and clean, and clean, and clean, until a brand new picture appears.", None)]]),
            [("Watch. Pure static, and fifty small clean-up steps. Out comes a new island that was never in the training set.", s3a),
             ("The same idea works on anything. These scattered points drift, step by step, into the shape the model learned.", s3b)],
            Ask("brom-steps", "brom", "Fifty steps for one picture? Sounds slow. How many does it really take?", [
                [("The first versions used a thousand steps, Brom. Better step schedules cut that to twenty or fifty.", None),
                 ("Newer tricks distil the whole chain into a student model that needs only one to four steps. That's why images now appear in about a second.", None)]]),
            [("Finally, how do the words matter? The prompt is turned into a vector, and fed to the denoiser at every step, so each clean-up is nudged toward the description. A guidance knob decides how hard it pushes.", s4a)],
            Ask("barnaby-collage", "barnaby", "So it's a collage machine! It just cuts and pastes bits of pictures it has seen. Easy money!", [
                [("Mostly not, Barnaby. It learns the statistics of images, so it can combine ideas in new ways rather than stitching stored pieces together.", None),
                 ("But researchers have shown it can sometimes reproduce training images almost exactly, especially ones that appeared many times. So the copyright and privacy worries are real, and worth taking seriously.", None)]]),
            [("Pack the bag. Add noise until only static is left. Train a net to guess the noise. Start from pure noise and remove a little, many times. And the prompt steers every step.", recap),
             ("Next, the Reward Wastes, where machines learn from trial, error, and the occasional treasure chest.", tease)],
        ]
        self.run(beats)
        self.srt(str(ROOT.parent / "out" / f"{LESSON}.srt"))
        self.manifest(ROOT.parent / "out" / f"{LESSON}.json", id=LESSON)
