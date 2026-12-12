"""Region 3 · Neural Forest — Neurons, layers and passing the blame."""
from kit import *

LESSON = "neural-forest"


class L3(Lecture):
    def construct(self):
        sc = self; S = {}

        def intro():
            return title_card(sc, "neural", "Passing the Blame", "Neural Forest · lesson 3")

        # ---------- 1. a neuron is a tiny vote ----------
        IN = [np.array([-5.2, 1.3]), np.array([-5.2, 0.0]), np.array([-5.2, -1.3])]
        NC = np.array([-1.6, 0.0])

        def s1a():
            xs = [0.8, -0.5, 1.2]
            S["w"] = [ValueTracker(v) for v in (0.9, 0.4, -0.6)]
            ins = VGroup(*[VGroup(rcircle(0.36, (*p, 0), fill=BG), MathTex(f"x_{i+1}", font_size=34, color=INK).move_to([*p, 0]))
                           for i, p in enumerate(IN)])
            neuron = VGroup(rcircle(0.75, (*NC, 0), color=BLUE_M, fill=BG, sw=5), MathTex(r"\Sigma", font_size=50, color=BLUE_M).move_to([*NC, 0]))
            edges = VGroup(*[rarrow(p + [0.4, 0], NC + (p - NC) / np.linalg.norm(p - NC) * 0.8, color=GREY_M, sw=3) for p in IN])
            wl = VGroup(*[always_redraw(lambda i=i: MathTex(f"w_{i+1}={S['w'][i].get_value():+.1f}", font_size=28,
                                                            color=GREEN_M if S['w'][i].get_value() > 0 else RED_M)
                                        .move_to([*(IN[i] * 0.55 + NC * 0.45 + [0, 0.35]), 0])) for i in range(3)])
            vals = VGroup(*[tx(f"{x:+.1f}", (p[0] - 0.9, p[1]), 26, GREY_M) for x, p in zip(xs, IN)])
            S["xs"] = xs
            S["neuron"] = VGroup(ins, neuron, edges, wl, vals)
            return [*section_steps(sc, S, "A neuron is a tiny vote"), [Create(ins), Write(vals)], [Create(edges), FadeIn(wl)], Create(neuron)]

        def relu_out():
            z = sum(w.get_value() * x for w, x in zip(S["w"], S["xs"]))
            return z, max(0.0, z)

        def s1b():
            o = np.array([1.6, -1.5]); W, H = 3.6, 3.0
            ax = axes2(o, W, H, "sum z", "")
            cv = VMobject(stroke_color=BLUE_M, stroke_width=5).set_points_as_corners([[o[0], o[1] + 0.05, 0], [o[0] + W / 2, o[1] + 0.05, 0], [o[0] + W, o[1] + H * 0.9, 0]])
            zero = DashedLine([o[0] + W / 2, o[1], 0], [o[0] + W / 2, o[1] + H, 0], color=GREY_M, stroke_width=2)
            def dot():
                z, y = relu_out()
                return Dot([o[0] + W / 2 + z * W / 2 / 2.0, o[1] + 0.05 + y * H * 0.85 / 2.0, 0], radius=0.11, color=RED_M)
            d = always_redraw(dot)
            arr = rarrow(NC + [0.8, 0], [o[0] - 0.2, o[1] + 1.4], color=GREY_M, sw=3)
            ro = always_redraw(lambda: MathTex(r"z = \textstyle\sum w_i x_i = " + f"{relu_out()[0]:+.2f}", font_size=34, color=INK).move_to([3.6, 2.2, 0]))
            ro2 = always_redraw(lambda: MathTex(r"\text{out} = \max(0, z) = " + f"{relu_out()[1]:.2f}", font_size=34, color=RED_M).move_to([3.6, 1.6, 0]))
            S["relu"] = VGroup(ax, cv, zero)
            return [Create(arr), [Create(ax), Create(zero)], Create(cv), [FadeIn(d), FadeIn(ro), FadeIn(ro2)]]

        def s1c():
            w = S["w"]
            return [Move(w[0].animate.set_value(-0.8), w[2].animate.set_value(0.9), share=0.5),
                    Move(w[1].animate.set_value(-1.0), w[0].animate.set_value(0.6), share=1.0)]

        # ---------- 2. bend, then stack ----------
        GO = np.array([-6.0, -2.4]); GW, GH = 7.6, 4.4
        def target(x): return 0.5 + 0.35 * np.sin(2.2 * x) + 0.15 * x
        def G(x, y): return np.array([GO[0] + (x + 2.5) / 5 * GW, GO[1] + (y + 0.6) / 2.4 * GH, 0])

        def s2a():
            ax = axes2(GO, GW + 0.3, GH + 0.2)
            xs_ = np.linspace(-2.5, 2.5, 160)
            tgt = VMobject(stroke_color=GREY_M, stroke_width=3).set_points_smoothly([G(x, target(x)) for x in xs_])
            tgt.set_stroke(opacity=0.6)
            # fit with k relu pieces (piecewise linear interpolation at k knots)
            k = ValueTracker(1.0); S["k2"] = k
            def fit():
                n = int(k.get_value())
                knots = np.linspace(-2.5, 2.5, n + 1)
                pts = [G(x, target(x)) for x in knots] if n >= 1 else []
                return VMobject(stroke_color=RED_M, stroke_width=5).set_points_as_corners(pts)
            f = always_redraw(fit)
            cnt = always_redraw(lambda: tx(f"{int(k.get_value())} bent neurons", (4.3, 1.0), 30, RED_M))
            S["fitpanel"] = VGroup(ax, tgt)
            return [*section_steps(sc, S, "Bend, then stack"), [Create(ax), Create(tgt)], [FadeIn(f), FadeIn(cnt)]]

        def s2b():
            return [Move(S["k2"].animate.set_value(24.99), rate_func=rate_functions.ease_in_quad)]

        def s2c():
            n = VGroup(tx("no bend: layers collapse", (4.3, -0.2), 26, GREY_M), tx("into one straight line", (4.3, -0.65), 26, GREY_M),
                       tx("with bends: any shape", (4.3, -1.4), 28, GREEN_M))
            return [Write(n[:2]), [Write(n[2]), highlight(n[2])]]

        # ---------- 3. the forward pass ----------
        LAY = [4, 5, 5, 3]; LX = [-4.6, -1.6, 1.4, 4.4]
        pos = [[np.array([LX[i], (j - (n - 1) / 2) * 0.9 - 0.25]) for j in range(n)] for i, n in enumerate(LAY)]
        edges = [[(a, b) for a in pos[i] for b in pos[i + 1]] for i in range(3)]

        def s3a():
            E = VGroup(*[rline(a, b, color=GREY_M, sw=1.4, amp=0.002) for L in edges for a, b in L])
            nodes = VGroup(*[rcircle(0.25, (*p, 0), fill=BG) for col in pos for p in col])
            inl = VGroup(*[tx(s, (LX[0] - 1.1, pos[0][j][1]), 20, GREY_M) for j, s in enumerate(["pixel 1", "pixel 2", "pixel 3", "…"])])
            outl = VGroup(*[tx(s, (LX[3] + 1.0, pos[3][j][1]), 22, c) for j, (s, c) in enumerate([("cat 0.92", GREEN_M), ("dog 0.07", GREY_M), ("toast 0.01", GREY_M)])])
            f, b = ValueTracker(0.0), ValueTracker(0.0); S["nf"], S["nb"] = f, b
            flat = [(i, a, bb) for i, L in enumerate(edges) for a, bb in L]
            pulses = VGroup(*[Dot(radius=0.055, color=BLUE_M) for _ in flat])
            fills = VGroup(*[Circle(radius=0.22, stroke_width=0).move_to([*p, 0]) for col in pos for p in col])
            wts = 1.2 + 1.6 * np.random.default_rng(5).random(len(flat))
            def pu(m):
                fv, bv = f.get_value(), b.get_value()
                for d, (i, a, bb), e, w in zip(m, flat, E, wts):
                    uf = np.clip(3 * fv - i, 0, 1); ub = np.clip(3 * bv - (2 - i), 0, 1)
                    if 0 < ub < 1:
                        d.set_color(RED_M).move_to([*(bb + (a - bb) * ub), 0]).set_opacity(1); e.set_stroke(RED_M, width=2.6)
                    elif 0 < uf < 1 and bv == 0:
                        d.set_color(BLUE_M).move_to([*(a + (bb - a) * uf), 0]).set_opacity(1)
                    else:
                        d.set_opacity(0)
                        if ub >= 1: e.set_stroke(GREY_M, width=w)
                k = 0
                for li, col in enumerate(pos):
                    lit = 1.0 if li == 0 else np.clip(3 * fv - (li - 1) - 0.9, 0, 1)
                    for _ in col:
                        fills[k].set_fill(BLUE_M, 0.45 * lit); k += 1
            pu(pulses)
            def go(scene):
                scene.add(fills, pulses); pulses.add_updater(pu)
            S["net"] = VGroup(E, nodes, inl); S["outl"] = outl
            return [*section_steps(sc, S, "The forward pass"), Create(E, lag_ratio=0.01), [Create(nodes, lag_ratio=0.03), Write(inl)], go,
                    Move(f.animate.set_value(1.0), rate_func=linear)]

        def s3b():
            return [Write(S["outl"])]

        # ---------- 4. backprop ----------
        def s4a():
            lab = tx("wrong! it was a dog", (LX[3] + 0.6, 2.2), 26, RED_M)
            h2 = heading("Backprop: passing the blame")
            old = S["h"]; S["h"] = h2
            return [sc.sec("Backprop: passing the blame"), [ReplacementTransform(old, h2), Write(lab)], Move(S["nb"].animate.set_value(1.0), rate_func=linear)]

        def s4b():
            e1 = MathTex(r"\frac{\partial L}{\partial w}", "=", r"\frac{\partial L}{\partial y}", r"\cdot", r"\frac{\partial y}{\partial h}", r"\cdot", r"\frac{\partial h}{\partial w}",
                         font_size=48, color=INK).move_to([0, -2.85, 0])
            e1[2].set_color(RED_M); e1[4].set_color(ORANGE_M); e1[6].set_color(BLUE_M)
            back = Rectangle(width=e1.width + 0.6, height=e1.height + 0.3, fill_color=BG, fill_opacity=0.95, stroke_width=0).move_to(e1)
            return [FadeIn(back), Write(e1)]

        # ---------- recap ----------
        def recap():
            c = card("Neural Forest: what you carry", ["a neuron: weighted sum, then a bend (ReLU)",
                                                       "bends let stacked layers draw any shape",
                                                       "forward pass: numbers flow in, a guess flows out",
                                                       "backprop: blame flows back by the chain rule",
                                                       "every weight gets its own slope, then steps downhill"], (0, 0.4), w=9.8, size=27)
            return [sc.sec("Recap"), [*sc.wipe(), draw(c)]]

        def tease():
            return [Write(tx("Next: the Attention Citadel, where words learn to look at each other.", (0, -2.7), 26, GREY_M))]

        code_lines = ["h = relu(W1 @ x + b1)", "y = W2 @ h + b2", "loss = cross_entropy(y, label)", "loss.backward()   # backprop", "W -= lr * W.grad  # step downhill"]

        def code_card():
            lines = VGroup(*[Text(l, font="Menlo", font_size=22, color=INK) for l in code_lines]).arrange(DOWN, aligned_edge=LEFT, buff=0.16)
            lines.move_to([2.6, 0.2, 0])
            box_ = rrect(lines.width + 0.7, lines.height + 0.6, lines.get_center(), color=BROWN if False else ORANGE_M, sw=3)
            back = Rectangle(width=lines.width + 0.8, height=lines.height + 0.7, fill_color=BG, fill_opacity=0.96, stroke_width=0).move_to(lines)
            S["code"] = VGroup(back, box_, lines)
            return [FadeIn(back), Create(box_), Write(lines, run_time=2)]

        def code_off():
            return [FadeOut(S["code"])]

        beats = [
            [("Welcome to the Neural Forest. Every tree here is a tiny calculator, and the paths of light between them are where the learning lives.", intro),
             ("Let's walk in.", None)],
            [("A neuron is a tiny vote. It takes a few numbers in.", s1a),
             ("It weighs each one, adds them up, and then bends the result: anything negative becomes zero. That bend is called ReLU.", s1b),
             ("Change the weights, and the same inputs give a different vote. Learning is just finding good weights, using the slope trick from the mountains.", s1c)],
            Ask("pip-relu", "pip", "Sorry, what's a ReLU? It sounds like a sneeze.", [
                [("Bless you, Pip. It stands for rectified linear unit, which is a grand name for a very small rule: if the number is negative, output zero. Otherwise, pass it through.", None),
                 ("It's the bend in the line. Small, but without it the whole forest would be useless, as you're about to see.", None)]]),
            [("Why bother bending? Here's a wiggly curve we want to copy.", s2a),
             ("Each bent neuron adds one kink. With a handful, it's rough. Add more, and the red line hugs the curve better and better.", s2b),
             ("Without the bend, stacking layers just collapses into one straight line, no matter how many you stack. With bends, a network can draw almost any shape.", s2c)],
            [("Now the forward pass. Pixels of a photo go in on the left.", s3a),
             ("Layer by layer, the numbers flow forward, and out comes a guess. Cat, ninety two percent.", s3b)],
            Ask("brom-code", "brom", "Fine, but how would I actually build one? Show me the code.", [
                [("Here it is, Brom. Multiply by a matrix, add a bias, bend. Do it again. Compare the guess with the answer to get the loss.", code_card),
                 ("Then one call works out every slope, and one line steps every weight downhill. Real libraries add speed and polish, but that's the skeleton.", None),
                 ("Now, about that one call.", code_off)]]),
            [("Suppose the photo was really a dog. The network was wrong. So the blame flows backward, layer by layer, and every connection learns how much it contributed to the mistake.", s4a),
             ("This is backpropagation, and it's just the chain rule from calculus. The slope for a deep weight is the product of the slopes along the path back from the loss.", s4b)],
            Ask("kestrel-brain", "kestrel", "Everyone calls these brains. Is it really like a brain, or is that marketing?", [
                [("Mostly marketing, Kestrel. The idea was loosely inspired by neurons, decades ago. Real neurons spike, use chemistry, and nobody has found backprop inside a skull.", None),
                 ("Treat it as maths that learns, not a digital brain. That's both more honest, and more impressive.", None)]]),
            [("Pack the bag. A neuron is a weighted sum with a bend. Bends let layers draw any shape. The forward pass makes a guess. Backprop passes the blame back by the chain rule, and every weight steps downhill.", recap),
             ("Next, the Attention Citadel, where words finally learn to look at each other.", tease)],
        ]
        self.run(beats)
        self.srt(str(ROOT.parent / "out" / f"{LESSON}.srt"))
        self.manifest(ROOT.parent / "out" / f"{LESSON}.json", id=LESSON)
