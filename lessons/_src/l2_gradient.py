"""Region 2 · Gradient Mountains — Rolling downhill."""
from kit import *

LESSON = "gradient-mountains"


class L2(Lecture):
    def construct(self):
        sc = self; S = {}

        def intro():
            return title_card(sc, "gradient", "Rolling Downhill", "Gradient Mountains · lesson 2")

        # ---------- 1. wrong answers have a height ----------
        rng = np.random.default_rng(2)
        xs = np.linspace(0.4, 3.6, 9); ys = 0.8 * xs + 0.3 + rng.normal(0, 0.18, len(xs))
        DO = np.array([-6.3, -2.3]); DS = 1.0     # data panel origin / scale
        LO = np.array([0.8, -2.3]); LW, LH = 5.4, 4.2  # loss panel
        wmin, wmax = -0.6, 2.2
        def loss(w): return float(np.mean((w * xs + 0.3 - ys) ** 2))
        lmax = loss(wmin) * 1.05
        def LP(w, L=None):
            L = loss(w) if L is None else L
            return np.array([LO[0] + (w - wmin) / (wmax - wmin) * LW, LO[1] + L / lmax * LH, 0])

        def s1a():
            ax = axes2(DO, 4.4, 4.3, "size", "price")
            pts = VGroup(*[Dot([DO[0] + x * DS, DO[1] + y * DS, 0], radius=0.07, color=INK) for x, y in zip(xs, ys)])
            S["data"] = VGroup(ax, pts)
            return [*section_steps(sc, S, "Wrong answers have a height"), Create(ax), FadeIn(pts, lag_ratio=0.1)]

        def s1b():
            w = ValueTracker(-0.4); S["w"] = w
            line = always_redraw(lambda: Line([DO[0], DO[1] + 0.3 * DS, 0],
                                              [DO[0] + 4.2 * DS, DO[1] + (w.get_value() * 4.2 + 0.3) * DS, 0],
                                              color=BLUE_M, stroke_width=4))
            errs = always_redraw(lambda: VGroup(*[Line([DO[0] + x * DS, DO[1] + y * DS, 0],
                                                        [DO[0] + x * DS, DO[1] + (w.get_value() * x + 0.3) * DS, 0],
                                                        color=RED_M, stroke_width=2.5) for x, y in zip(xs, ys)]))
            lab = always_redraw(lambda: MathTex(f"w = {w.get_value():.2f}", font_size=36, color=BLUE_M).move_to([-4.6, 2.3, 0]))
            S["fit"] = VGroup(line, errs, lab)
            return [FadeIn(line), FadeIn(errs), FadeIn(lab)]

        def s1c():
            ax = axes2(LO, LW + 0.3, LH + 0.2, "weight w", "loss")
            ws = np.linspace(wmin, wmax, 160)
            curve = VMobject(stroke_color=INK, stroke_width=4).set_points_smoothly([LP(v) for v in ws])
            w = S["w"]
            dot = always_redraw(lambda: Dot(LP(w.get_value()), radius=0.11, color=RED_M))
            S["curve"] = curve; S["ldot"] = dot
            return [Create(ax), Create(curve), FadeIn(dot), Move(w.animate.set_value(2.0), rate_func=there_and_back)]

        # ---------- 2. feel the slope ----------
        def slope(w, e=1e-4): return (loss(w + e) - loss(w - e)) / (2 * e)

        def s2a():
            w = S["w"]
            def tang():
                v = w.get_value(); p = LP(v); m = slope(v)
                dw = 0.5
                a = LP(v - dw, loss(v) - m * dw); b = LP(v + dw, loss(v) + m * dw)
                return Line(a, b, color=ORANGE_M, stroke_width=5)
            t = always_redraw(tang)
            ro = always_redraw(lambda: MathTex(r"\text{slope} = " + f"{slope(w.get_value()):+.2f}", font_size=38,
                                               color=ORANGE_M).move_to([3.5, 2.5, 0]))
            S["tang"] = VGroup(t, ro)
            return [sc.sec("Feel the slope"), FadeIn(t), FadeIn(ro), Move(w.animate.set_value(1.7))]

        def s2b():
            n = VGroup(tx("slope positive → step left", (3.5, 1.9), 26, INK), tx("slope negative → step right", (3.5, 1.45), 26, INK))
            return [Write(n), Move(S["w"].animate.set_value(-0.3))]

        def s2c():
            n = tx("the gradient: which way is uphill, and how steep", (0, -2.95), 26, RED_M)
            return [Write(n), highlight(n)]

        # ---------- 3. take a step ----------
        def s3a():
            e = MathTex(r"w \leftarrow w - \eta\,", r"\frac{\partial L}{\partial w}", font_size=54, color=INK).move_to([0, 1.6, 0])
            e[1].set_color(ORANGE_M)
            lr = tx("η (eta) = the learning rate, the size of each step", (0, 0.4), 28, GREY_M)
            S["eq"] = VGroup(e, lr)
            return [*section_steps(sc, S, "Take a step"), Write(e), Write(lr)]

        BO = np.array([-5.6, -2.7]); BW, BH = 11.2, 2.6
        def bowl(x): return 0.35 * x ** 2
        def BP(x): return np.array([BO[0] + (x + 4) / 8 * BW, BO[1] + bowl(x) / bowl(4) * BH, 0])

        def s3b():
            xs_ = np.linspace(-4, 4, 120)
            cv = VMobject(stroke_color=INK, stroke_width=4).set_points_smoothly([BP(v) for v in xs_])
            path = [3.6]
            for _ in range(12):
                path.append(path[-1] - 0.25 * 0.7 * path[-1])
            k = ValueTracker(0.0)
            def bp():
                i = min(int(k.get_value()), len(path) - 1)
                return Dot(BP(path[i]) + UP * 0.12, radius=0.13, color=RED_M)
            ball = always_redraw(bp)
            trail = always_redraw(lambda: VGroup(*[Dot(BP(p) + UP * 0.12, radius=0.05, color=RED_M, fill_opacity=0.4)
                                                   for p in path[:min(int(k.get_value()), len(path) - 1)]]))
            S["bowl"] = VGroup(cv)
            return [Create(cv), FadeIn(ball), FadeIn(trail), Move(k.animate.set_value(len(path) - 0.01), rate_func=linear)]

        # ---------- 4. step size ----------
        def s4a():
            CW = 3.9; tops = [-4.3, 0.0, 4.3]
            titles = ["η too small", "η about right", "η too big"]
            cols = [GREY_M, GREEN_M, RED_M]
            etas = [0.05, 0.6, 2.15]
            k = ValueTracker(0.0); S["k4"] = k
            groups = VGroup()
            for cx, title, col, eta in zip(tops, titles, cols, etas):
                o = np.array([cx - CW / 2, -2.4])
                def P(x, o=o): return np.array([o[0] + (x + 3) / 6 * CW, o[1] + min(0.3 * x ** 2, 4.2) / 2.7 * 3.4, 0])
                xs_ = np.linspace(-3, 3, 80)
                cv = VMobject(stroke_color=INK, stroke_width=3).set_points_smoothly([P(v) for v in xs_])
                path = [2.6]
                for _ in range(16):
                    path.append(float(np.clip(path[-1] - eta * 0.6 * path[-1], -3.2, 3.2)))
                def ballf(path=path, P=P, col=col):
                    t = k.get_value(); i = min(int(t), len(path) - 2); u = t - int(t)
                    x = path[i] + (path[i + 1] - path[i]) * smooth(min(u, 1))
                    return Dot(P(x) + UP * (0.1 + 0.35 * np.sin(np.pi * min(u, 1)) * (abs(path[i + 1] - path[i]) > 1)), radius=0.12, color=col)
                ball = always_redraw(ballf)
                groups.add(VGroup(cv, tx(title, (cx, 1.9), 30, col), ball))
            S["three"] = groups
            return [*section_steps(sc, S, "Step size matters"), *[[Create(g[0]), Write(g[1])] for g in groups], FadeIn(VGroup(*[g[2] for g in groups]))]

        def s4b():
            return [Move(S["k4"].animate.set_value(15.9), rate_func=linear)]

        # ---------- 5. bumpy mountains ----------
        def f2(x, y):
            return 0.12 * (x ** 2 + 1.6 * y ** 2) - 0.9 * np.exp(-((x - 1.8) ** 2 + (y + 0.6) ** 2) / 0.7) - 0.45 * np.exp(-((x + 2.0) ** 2 + (y - 1.0) ** 2) / 0.5)
        CC = np.array([-1.6, -0.25])

        def s5a():
            cont = VGroup()
            def ring(center, level, rmax):
                pts = []
                for th in np.linspace(0, 2 * np.pi, 120):
                    d = np.array([np.cos(th), np.sin(th)])
                    lo, hi = 0.0, rmax
                    if f2(*(center + d * hi)) < level: return None
                    for _ in range(30):
                        mid = (lo + hi) / 2
                        if f2(*(center + d * mid)) < level: lo = mid
                        else: hi = mid
                    q = center + d * lo
                    pts.append(np.array([CC[0] + q[0] * 0.95, CC[1] + q[1] * 0.95, 0]))
                return VMobject(stroke_width=2).set_points_smoothly(pts)
            for i, lv in enumerate(np.linspace(0.05, 1.5, 7)):
                r = ring(np.array([0.0, 0.0]), lv, 6.0)
                if r is not None: cont.add(r.set_stroke(interpolate_color(ManimColor(BLUE_M), ManimColor(GREY_M), i / 7)))
            for c0, lvls in (((1.8, -0.6), (-0.35, -0.2, -0.06)), ((-1.70, 0.78), (0.128, 0.145))):
                for lv in lvls:
                    r = ring(np.array(c0), lv, 1.6 if c0[0] > 0 else 0.5)
                    if r is not None: cont.add(r.set_stroke(BLUE_M))
            S["cont"] = cont
            return [*section_steps(sc, S, "Bumpy mountains"), Create(cont, lag_ratio=0.03)]

        def grad2(p, e=1e-4):
            return np.array([(f2(p[0] + e, p[1]) - f2(p[0] - e, p[1])) / (2 * e), (f2(p[0], p[1] + e) - f2(p[0], p[1] - e)) / (2 * e)])

        def walk(start, noise, n=260, lr=0.09, seed=1):
            r = np.random.default_rng(seed); p = np.array(start, float); out = [p.copy()]
            for _ in range(n):
                p = p - lr * grad2(p) + r.normal(0, noise, 2); out.append(p.copy())
            return np.array(out)

        def s5b():
            gd = walk([-3.6, 2.1], 0.0)
            sgd = walk([-3.6, 2.1], 0.09, seed=4)
            q = ValueTracker(0.0); S["q5"] = q
            def trace(path, col):
                def f():
                    i = max(2, int(q.get_value() * (len(path) - 1)))
                    pts = [np.array([CC[0] + p[0] * 0.95, CC[1] + p[1] * 0.95, 0]) for p in path[:i]]
                    return VGroup(VMobject(stroke_color=col, stroke_width=4).set_points_as_corners(pts), Dot(pts[-1], radius=0.1, color=col))
                return always_redraw(f)
            a = trace(gd, ORANGE_M); b = trace(sgd, RED_M)
            leg = VGroup(tx("smooth steps: stuck in a small dip", (4.2, 2.3), 24, ORANGE_M),
                         tx("noisy mini-batch steps: shake loose", (4.2, 1.85), 24, RED_M))
            return [Write(leg), FadeIn(a), FadeIn(b), Move(q.animate.set_value(1.0), rate_func=linear)]

        def recap():
            c = card("Gradient Mountains: what you carry", ["loss = how wrong; a height on the map",
                                                            "gradient = the slope under your feet",
                                                            "step downhill: w ← w − η · slope",
                                                            "learning rate: too small crawls, too big explodes",
                                                            "a little noise helps escape small dips"], (0, 0.4), w=9.4, size=28)
            return [sc.sec("Recap"), [*sc.wipe(), draw(c)]]

        def tease():
            return [Write(tx("Next: the Neural Forest, where millions of these weights grow into a network.", (0, -2.7), 26, GREY_M))]

        beats = [
            [("Welcome to the Gradient Mountains. The fog up here is thick. You can't see the valley floor, but you can feel the ground under your boots.", intro),
             ("That's exactly how a machine learns. Let's climb.", None)],
            [("First, wrong answers have a height. Here's some data: house sizes and prices.", s1a),
             ("A tiny model draws a line through it. One knob, the weight w, sets how steep the line is. The red gaps are its mistakes.", s1b),
             ("Square every gap and average them, and you get the loss, one number for how wrong the model is. Turn the knob, and the loss traces out a valley. Learning means finding the bottom.", s1c)],
            [("But the model can't see this whole curve. It only knows where it stands. So it feels the slope.", s2a),
             ("If the ground tilts up to the right, step left. If it tilts up to the left, step right.", s2b),
             ("That slope is the gradient. It tells you which way is uphill, and how steep. Walk the other way.", s2c)],
            Ask("kestrel-fog", "kestrel", "Hold on. With millions of knobs, how can it know which way is down? It can't see the mountain.", [
                [("It can't, Kestrel, and it doesn't need to. Calculus gives the slope right where you stand, for every knob at once, in one backward sweep. We'll see how in the Neural Forest.", None),
                 ("It's like walking in fog, feeling the ground with your feet. You never see the valley. You just keep stepping downhill, and trust the slope.", None)]]),
            [("Now, the step itself. Take the current weight, and subtract the slope times a small number, eta, the learning rate.", s3a),
             ("Repeat. Big slope, big step. As the ground flattens near the bottom, the steps shrink on their own, and the ball settles into the valley.", s3b)],
            Ask("lyra-vector", "lyra", "And with many weights? I'd like the update written properly, for all of them at once.", [
                [("Of course, Lyra. Stack every weight into one long vector, theta. The gradient is a vector too, one slope per weight. The rule is the same: theta, minus eta, times the gradient.", None),
                 ("A big language model does that subtraction for hundreds of billions of numbers, at every single step.", None)]]),
            [("The learning rate matters more than it looks. Three walkers, three step sizes.", s4a),
             ("Too small, and you crawl, still far from the bottom when the day ends. About right, and you settle in. Too big, and you leap clean over the valley, bouncing higher and higher.", s4b)],
            Ask("barnaby-lr", "barnaby", "Then crank it up! Learning rate, one thousand! Bigger steps, faster learning, I guarantee it!", [
                [("Barnaby, you just watched the third walker. Too big a step overshoots, and the numbers blow up until the model outputs nonsense. Engineers call it divergence. I call it a Tuesday with you.", None),
                 ("Real training starts gently, warms up, then slowly shrinks the step size as it nears the bottom.", None)]]),
            [("Real mountains are bumpy. Here's a map from above, with contour lines, and two dips: a small one, and a deeper one.", s5a),
             ("Smooth steps can get stuck in the first dip they find. Training on small random batches makes each step a little noisy, and that wobble can shake the walker loose, toward better ground.", s5b)],
            [("Pack the bag. Loss is a height. The gradient is the slope under your feet. Step downhill by the learning rate times the slope. Too small crawls, too big explodes. And a little noise helps.", recap),
             ("Next, the Neural Forest, where millions of these weights grow into a network, and we learn how each one finds its own slope.", tease)],
        ]
        self.run(beats)
        self.srt(str(ROOT.parent / "out" / f"{LESSON}.srt"))
        self.manifest(ROOT.parent / "out" / f"{LESSON}.json", id=LESSON)
