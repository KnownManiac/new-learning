"""Region 1 · Vector Plains — Everything is a list of numbers."""
from kit import *

LESSON = "vector-plains"


class L1(Lecture):
    def construct(self):
        sc = self; S = {}

        # ---------- 0. arrival ----------
        def intro():
            return title_card(sc, "vector", "Everything is a List of Numbers", "Vector Plains · lesson 1")

        # ---------- 1. a list of numbers is an arrow ----------
        O = np.array([-5.6, -2.5]); U = 0.62

        def P(x, y):
            return np.array([O[0] + x * U, O[1] + y * U, 0])

        def s1a():
            g = grid(O[0], O[1], 8 * U, 8 * U, U)
            ax = VGroup(rarrow(O, O + [8.3 * U, 0], sw=3, head=0.15), rarrow(O, O + [0, 8.3 * U], sw=3, head=0.15))
            S["plane"] = VGroup(g, ax)
            return [*section_steps(sc, S, "A list of numbers is an arrow"), [Create(g, lag_ratio=0.02), Create(ax)]]

        def s1b():
            a = arrow_vec(P(0, 0), (3 * U, 2 * U), BLUE_M)
            lab = MathTex(r"\begin{bmatrix}3\\2\end{bmatrix}", font_size=40, color=BLUE_M).move_to(P(3.7, 2.3))
            note = tx("3 steps right, 2 steps up", (2.6, 1.4), 30, INK)
            S["a"] = VGroup(a, lab)
            return [GrowArrow(a), Write(lab), Write(note)]

        def s1c():
            ang = ValueTracker(np.radians(15))
            L = 5.2
            v = always_redraw(lambda: arrow_vec(P(0, 0), (L * U * np.cos(ang.get_value()), L * U * np.sin(ang.get_value())), ORANGE_M))
            def lab():
                x, y = L * np.cos(ang.get_value()), L * np.sin(ang.get_value())
                return MathTex(r"\begin{bmatrix}" + f"{x:.1f}" + r"\\" + f"{y:.1f}" + r"\end{bmatrix}",
                               font_size=34, color=ORANGE_M).move_to(P(x, y) + np.array([0.55, 0.35, 0]))
            readout = always_redraw(lab)
            note2 = tx("change the numbers, and the arrow moves", (2.6, 0.5), 28, GREY_M)
            return [FadeIn(v), FadeIn(readout), Write(note2), Move(ang.animate.set_value(np.radians(80)), rate_func=there_and_back_with_pause)]

        def s1d():
            card_ = card("Same idea, more numbers", ["a pixel: [red, green, blue]", "a house: [rooms, size, age, price]",
                                                    "a word: [0.21, -1.4, 0.07, … 768 of them]"], (2.9, -1.4), w=6.6)
            return [draw(card_)]

        # ---------- 2. words become points ----------
        words = {"cat": ((-1.5, 1.2), "#2F6DB5"), "kitten": ((-0.6, 1.5), "#2F6DB5"), "dog": ((-1.9, 0.3), "#2F6DB5"),
                 "puppy": ((-0.9, 0.55), "#2F6DB5"), "car": ((2.5, -0.4), "#E08A1E"), "truck": ((3.4, -0.9), "#E08A1E"),
                 "bus": ((2.3, -1.4), "#E08A1E"), "king": ((1.0, 2.1), "#D2453B"), "queen": ((2.1, 2.3), "#D2453B"),
                 "banana": ((-3.2, -1.5), "#2E8B57"), "apple": ((-2.3, -2.0), "#2E8B57")}
        C2 = np.array([0.6, 0.1])

        def s2a():
            rng = np.random.default_rng(4)
            start = {w: rng.uniform([-3.6, -2.2], [3.8, 2.4]) for w in words}
            s = ValueTracker(0.0); S["ws"] = s
            dots = VGroup()
            for w, ((x, y), col) in words.items():
                st = start[w]
                d = VGroup(Dot(radius=0.08, color=col), hand(w, 24, col))
                def upd(m, st=st, end=np.array([x, y]), col=col):
                    k = s.get_value()
                    p = (1 - k) * st + k * end
                    m[0].move_to([C2[0] + p[0], C2[1] + p[1], 0]); m[1].next_to(m[0], UR, buff=0.04)
                upd(d)
                d.add_updater(upd)
                dots.add(d)
            S["words"] = dots
            note = tx("before training: scattered at random", (0, -2.85), 26, GREY_M)
            S["n2"] = note
            return [*section_steps(sc, S, "Words become points"), FadeIn(dots, lag_ratio=0.08), Write(note)]

        def s2b():
            n3 = tx("after training: similar words end up close together", (0, -2.85), 26, INK)
            old = S["n2"]; S["n2"] = n3
            return [ReplacementTransform(old, n3), Move(S["ws"].animate.set_value(1.0))]

        def s2c():
            rings = VGroup(rcircle(1.35, (C2[0] - 1.1, C2[1] + 0.95, 0), color=BLUE_M, sw=3),
                           rcircle(1.15, (C2[0] + 2.9, C2[1] - 0.85, 0), color=ORANGE_M, sw=3),
                           rcircle(0.85, (C2[0] + 1.7, C2[1] + 2.25, 0), color=RED_M, sw=3))
            return [Create(rings, lag_ratio=0.3)]

        def s2d():
            n = tx("real models use hundreds of dimensions; we squash them to two to draw", (0, -2.85), 24, GREY_M)
            old = S["n2"]; S["n2"] = n
            return [ReplacementTransform(old, n)]

        # ---------- 3. similarity is an angle ----------
        Q = np.array([-5.0, -1.8]); R = 3.6

        def s3a():
            th = ValueTracker(np.radians(25)); S["th"] = th
            a = arrow_vec(Q, (R, 0.0), BLUE_M, sw=6)
            la = tx("cat", Q + [R + 0.35, 0], 28, BLUE_M)
            b = always_redraw(lambda: arrow_vec(Q, (R * 0.85 * np.cos(th.get_value()), R * 0.85 * np.sin(th.get_value())), RED_M, sw=6))
            arc = always_redraw(lambda: Arc(radius=0.9, start_angle=0, angle=th.get_value(), arc_center=[*Q, 0], color=GREY_M, stroke_width=3))
            def lb():
                t = th.get_value()
                return tx("kitten" if t < 0.8 else ("banana" if t < 2.0 else "anti-kitten?"), Q + [R * 0.85 * np.cos(t) + 0.2, R * 0.85 * np.sin(t) + 0.3], 28, RED_M)
            lbm = always_redraw(lb)
            val = always_redraw(lambda: MathTex(r"\cos\theta = " + f"{np.cos(th.get_value()):+.2f}", font_size=46,
                                                color=INK).move_to([3.6, 1.7, 0]))
            S["sim"] = VGroup(a, la)
            return [*section_steps(sc, S, "Similarity is an angle"), [GrowArrow(a), Write(la)], [FadeIn(b), FadeIn(arc), FadeIn(lbm)], FadeIn(val)]

        def s3b():
            f = MathTex(r"a\cdot b = a_1b_1 + a_2b_2 + \dots = |a|\,|b|\cos\theta", font_size=36, color=INK).move_to([3.3, 0.5, 0])
            sc_ = VGroup(tx("+1  same direction: very similar", (3.6, -0.4), 24, GREEN_M),
                         tx(" 0  at right angles: unrelated", (3.6, -0.9), 24, GREY_M),
                         tx("−1  opposite", (3.6, -1.4), 24, RED_M))
            return [Write(f), Write(sc_), Move(S["th"].animate.set_value(np.radians(165)), rate_func=linear)]

        def s3c():
            return [Move(S["th"].animate.set_value(np.radians(18)))]

        # ---------- 4. arithmetic on meaning ----------
        def s4a():
            K = np.array([-2.4, -1.6]); man = np.array([0.0, 0.0])
            pts = {"man": np.array([-3.4, -2.2]), "woman": np.array([-1.4, -1.5]), "king": np.array([-2.9, 1.5]), "queen": np.array([-0.9, 2.2])}
            dots = VGroup(*[VGroup(Dot([*p, 0], radius=0.09, color=INK), tx(w, p + [0.55, -0.3], 28)) for w, p in pts.items()])
            g1 = rarrow(pts["man"], pts["woman"], color=BLUE_M)
            g2 = rarrow(pts["king"], pts["queen"], color=BLUE_M)
            r1 = rarrow(pts["man"], pts["king"], color=ORANGE_M)
            r2 = rarrow(pts["woman"], pts["queen"], color=ORANGE_M)
            S["par"] = VGroup(dots, g1, g2, r1, r2)
            e = MathTex(r"\text{king} - \text{man} + \text{woman} \approx \text{queen}", font_size=38, color=INK).move_to([3.7, 1.6, 0])
            S["e4"] = e
            return [*section_steps(sc, S, "Arithmetic on meaning"), FadeIn(dots, lag_ratio=0.2), [Create(r1), Create(g1)],
                    [Create(g2), Create(r2)], Write(e)]

        def s4b():
            n = tx("the same arrow means\n“make it female”", (3.7, 0.4), 28, BLUE_M)
            return [Write(n), highlight(n)]

        def s4c():
            n = VGroup(tx("famous example, real effect,", (4.2, -0.8), 26, GREY_M), tx("but noisy and cherry-picked", (4.2, -1.3), 26, RED_M))
            return [Write(n)]

        # ---------- 5. matrices move space ----------
        def s5a():
            g = VGroup(*[Line([x, -1.8, 0], [x, 1.8, 0], stroke_color="#B9C4D2", stroke_width=1.6) for x in np.arange(-1.8, 1.81, 0.45)],
                       *[Line([-1.8, y, 0], [1.8, y, 0], stroke_color="#B9C4D2", stroke_width=1.6) for y in np.arange(-1.8, 1.81, 0.45)])
            g.shift(LEFT * 3.4 + DOWN * 0.25)
            v1 = Arrow(g.get_center(), g.get_center() + [0.9, 0, 0], buff=0, color=BLUE_M, stroke_width=6)
            v2 = Arrow(g.get_center(), g.get_center() + [0, 0.9, 0], buff=0, color=RED_M, stroke_width=6)
            space = VGroup(g, v1, v2); S["space"] = space
            m = MathTex(r"W = \begin{bmatrix}1.2 & 0.8\\ -0.3 & 1.0\end{bmatrix}", font_size=44, color=INK).move_to([3.6, 1.6, 0])
            return [*section_steps(sc, S, "Matrices move space"), [Create(g, lag_ratio=0.01)], [GrowArrow(v1), GrowArrow(v2)], Write(m)]

        def s5b():
            M = np.array([[1.2, 0.8], [-0.3, 1.0]])
            space = S["space"]
            c = space[0].get_center()
            return [Move(ApplyMatrix(M, space, about_point=c))]

        def s5c():
            n = VGroup(tx("multiply by a matrix: stretch, turn, tilt", (3.4, 0.2), 26, INK),
                       tx("then bend it a little", (3.4, -0.35), 26, INK),
                       tx("= one layer of a neural network", (3.4, -1.0), 30, RED_M))
            return [Write(n[0]), Write(n[1]), [Write(n[2]), highlight(n[2])]]

        # ---------- 6. recap ----------
        def recap():
            c = card("Vector Plains: what you carry", ["a list of numbers is an arrow", "words become points; similar words sit close",
                                                         "similarity = the angle (cosine)", "matrices move whole spaces at once"], (0, 0.4), w=8.6, size=28)
            return [sc.sec("Recap"), [*sc.wipe(), draw(c)]]

        def tease():
            t = tx("Next: the Gradient Mountains, where the machine finds good numbers by rolling downhill.", (0, -2.6), 26, GREY_M)
            return [Write(t)]

        beats = [
            [("Welcome to the Vector Plains, traveller. Before any machine can think about the world, it has to turn the world into something it can count.", intro),
             ("Out here, everything is an arrow. Let's see why.", None)],
            [("A list of numbers is an arrow. Draw a grid, pick a starting point.", s1a),
             ("The list three, two means: three steps right, two steps up. That's a vector. A list, and an arrow, at the same time.", s1b),
             ("Change the numbers, and the arrow swings around. Every list of two numbers is one arrow on this plane.", s1c),
             ("And it doesn't stop at two. A pixel is three numbers. A house might be four. To a language model, a single word is hundreds of numbers. We can't draw seven hundred dimensions, but the maths works exactly the same.", s1d)],
            [("So, words become points. Here are some words, placed at random, the way a model starts before it has learned anything.", s2a),
             ("During training, the numbers get nudged, again and again, until words that appear in similar sentences drift close together.", s2b),
             ("Animals here. Vehicles over there. Royalty up top. Nobody told it these categories. They emerged.", s2c),
             ("Real models use hundreds of dimensions, so there's room for many kinds of closeness at once. We're squashing it flat just to look at it.", s2d)],
            Ask("pip-who-decides", "pip", "Wait, who decides the numbers for each word? Does someone type them in?", [
                [("Nobody types them, Pip. They start as random noise. Then the model plays a guessing game: predict the missing word in millions of sentences. Every wrong guess nudges the numbers a little.", None),
                 ("Words that show up in the same company, like cat and kitten, get nudged the same way, so they end up neighbours. You know a word by the company it keeps.", None)]]),
            [("Now, how does the machine measure close? With an angle. Here's cat, and here's another word.", s3a),
             ("Multiply the matching numbers and add them up. That's the dot product, and it's tied to the angle between the arrows. Pointing the same way gives plus one. At right angles, zero. Opposite, minus one.", s3b),
             ("When the arrows swing close together, the score shoots up. That single number is how search engines and chatbots decide that two things mean nearly the same.", s3c)],
            Ask("lyra-why-angle", "lyra", "Why the angle, though? Why not just measure the distance between the tips?", [
                [("Good eye, Lyra. Length often tracks something boring, like how common a word is, not what it means. A long arrow and a short arrow pointing the same way still mean nearly the same thing.", None),
                 ("The angle ignores length and keeps only direction. That's cosine similarity, and it's the default ruler for meaning.", None)]]),
            [("Here's the party trick. Arrows between words carry meaning too.", s4a),
             ("The step from man to woman is almost the same arrow as the step from king to queen. So king, minus man, plus woman, lands near queen.", s4b),
             ("Lovely. But treat it as a hint, not a law.", s4c)],
            Ask("barnaby-arith", "barnaby", "So I can add and subtract any words I like! Pizza, minus Italy, plus Japan, equals sushi. Guaranteed, every single time!", [
                [("Guaranteed? Put the potion down, Barnaby. Researchers found the famous examples were partly cherry-picked. Often the nearest answer is just one of the words you started with.", None),
                 ("The arrows capture real patterns, but they're fuzzy. Use it as intuition, never as a promise.", None)]]),
            [("Last stop on the plains. If a vector is a list of numbers, a matrix is a grid of numbers, and it moves the whole space at once.", s5a),
             ("Watch the grid. Every point gets multiplied by the same matrix. Lines stay straight and parallel, but space stretches, tilts and turns.", s5b),
             ("Stretch, turn, tilt, then bend it a little. Keep that picture in your pocket. That is exactly one layer of a neural network.", s5c)],
            [("Let's pack the bag. A list of numbers is an arrow. Words become points, and similar words sit close. Similarity is an angle. And matrices move whole spaces at once.", recap),
             ("Next, we climb the Gradient Mountains, where the machine finds good numbers by rolling downhill.", tease)],
        ]
        self.run(beats)
        self.srt(str(ROOT.parent / "out" / f"{LESSON}.srt"))
        self.manifest(ROOT.parent / "out" / f"{LESSON}.json", id=LESSON)
