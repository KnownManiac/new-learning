"""Region 7 · The Black Box — Everything comes together."""
from kit import *

LESSON = "black-box"


class L7(Lecture):
    def construct(self):
        sc = self; S = {}

        def intro():
            return title_card(sc, "blackbox", "Opening the Black Box", "The Black Box · lesson 7")

        # ---------- 1. inside the box ----------
        stages = [("question", INK, "“Why is the sky blue?”"), ("tokens", GREY_M, "Why·is·the·sky·blue·?"),
                  ("vectors", BLUE_M, "Vector Plains"), ("attention", RED_M, "dozens of layers"),
                  ("next-word odds", ORANGE_M, "“Sunlight” 41%"), ("the answer", GREEN_M, "Sunlight scatters…")]
        XS = np.linspace(-5.6, 5.6, len(stages))

        def s1a():
            boxes = VGroup()
            for (t, c, sub), x in zip(stages, XS):
                y = 0.9 if list(XS).index(x) % 2 == 0 else -0.6
                boxes.add(VGroup(rrect(2.1, 1.25, (x, y, 0), color=c, sw=4), tx(t, (x, y + 0.2), 24, c), tx(sub, (x, y - 0.25), 16, GREY_M)))
            ars = VGroup(*[rarrow(boxes[i][0].get_right() + LEFT * 0.05, boxes[i + 1][0].get_left() + RIGHT * 0.05, color=GREY_M, sw=3) for i in range(len(stages) - 1)])
            S["pipe"] = VGroup(boxes, ars)
            return [*section_steps(sc, S, "Inside the box"), *[[draw(b)] + ([Create(ars[i - 1])] if i else []) for i, b in enumerate(boxes)]]

        def s1b():
            boxes, ars = S["pipe"]
            path = VMobject().set_points_as_corners([b[0].get_center() for b in boxes])
            spark = Dot(radius=0.13, color=ORANGE_M).move_to(boxes[0][0].get_center())
            glow = Dot(radius=0.3, color=ORANGE_M, fill_opacity=0.25).move_to(spark)
            glow.add_updater(lambda m: m.move_to(spark))
            S["spark"] = VGroup(spark, glow)
            loop = CurvedArrow(boxes[-1][0].get_bottom() + DOWN * 0.1, boxes[1][0].get_bottom() + DOWN * 0.1, angle=-0.6, color=GREEN_M, stroke_width=3)
            ll = tx("each new word goes back in", (0, -2.5), 22, GREEN_M)
            return [FadeIn(spark), FadeIn(glow), Move(MoveAlongPath(spark, path), rate_func=linear, share=0.75), [Create(loop), Write(ll)]]

        # ---------- 2. how it got that way ----------
        def s2a():
            steps = [("1 · pretraining", "predict the next word on a huge library", "gradient descent + backprop", BLUE_M),
                     ("2 · fine-tuning", "learn from good example answers", "same maths, better data", ORANGE_M),
                     ("3 · RLHF", "people's preferences become rewards", "the Reward Wastes", GREEN_M)]
            cards = VGroup()
            for i, (t, a, b, c) in enumerate(steps):
                y = 1.5 - i * 1.5
                cards.add(VGroup(rrect(7.4, 1.2, (-1.6, y, 0), color=c, sw=4), tx(t, (-3.9, y), 28, c), tx(a, (-0.3, y + 0.2), 22, INK), tx(b, (-0.3, y - 0.25), 18, GREY_M)))
            S["train"] = cards
            return [*section_steps(sc, S, "How it got that way"), *[draw(cd) for cd in cards]]

        def s2b():
            # the cube, fog thinning
            c = np.array([5.1, 0.1]); s = 1.1
            top = Polygon([c[0], c[1] + s, 0], [c[0] + s, c[1] + s / 2, 0], [c[0], c[1], 0], [c[0] - s, c[1] + s / 2, 0], fill_color="#3A3550", fill_opacity=1, stroke_color=INK)
            left = Polygon([c[0] - s, c[1] + s / 2, 0], [c[0], c[1], 0], [c[0], c[1] - s, 0], [c[0] - s, c[1] - s / 2, 0], fill_color="#26223A", fill_opacity=1, stroke_color=INK)
            right = Polygon([c[0] + s, c[1] + s / 2, 0], [c[0], c[1], 0], [c[0], c[1] - s, 0], [c[0] + s, c[1] - s / 2, 0], fill_color="#1A1828", fill_opacity=1, stroke_color=INK)
            cube = VGroup(top, left, right); S["cube"] = cube
            fog = VGroup(*[Circle(radius=0.6 + 0.3 * np.sin(i), fill_color=GREY_M, fill_opacity=0.35, stroke_width=0)
                           .move_to([c[0] + 0.9 * np.cos(i * 1.1), c[1] + 0.9 * np.sin(i * 1.7), 0]) for i in range(9)])
            S["fog"] = fog
            return [DrawBorderThenFill(cube), FadeIn(fog), Move(fog.animate.set_opacity(0.08).scale(1.12), share=0.8)]

        # ---------- 3. why it makes things up ----------
        def s3a():
            pr = tx("“The 1987 paper by Dr. Elsa Moreau proved …”", (-1.2, 1.8), 28, INK)
            opts = [("that", 0.38), ("the", 0.27), ("a", 0.15), ("nothing (she doesn't exist)", 0.01)]
            g = VGroup()
            for i, (w, p) in enumerate(opts):
                y = 0.7 - i * 0.55
                g.add(VGroup(tx(w, (-3.2, y), 24, INK if p > 0.05 else RED_M),
                             Rectangle(width=0.05 + 5 * p, height=0.3, fill_color=BLUE_M, fill_opacity=0.7, stroke_width=0).move_to([-0.6, y, 0], aligned_edge=LEFT)))
            n = VGroup(tx("it was trained to continue text fluently,", (0, -1.9), 26, INK), tx("not to say “I can't know that”", (0, -2.35), 26, RED_M))
            return [*section_steps(sc, S, "Why it makes things up"), Write(pr), FadeIn(g, lag_ratio=0.2), [Write(n[0]), Write(n[1])]]

        # ---------- 4. peeking inside ----------
        def s4a():
            c = np.array([-3.4, -0.1]); s = 1.5
            outline = VGroup(Polygon([c[0], c[1] + s, 0], [c[0] + s, c[1] + s / 2, 0], [c[0], c[1], 0], [c[0] - s, c[1] + s / 2, 0], color=INK),
                             Polygon([c[0] - s, c[1] + s / 2, 0], [c[0], c[1], 0], [c[0], c[1] - s, 0], [c[0] - s, c[1] - s / 2, 0], color=INK),
                             Polygon([c[0] + s, c[1] + s / 2, 0], [c[0], c[1], 0], [c[0], c[1] - s, 0], [c[0] + s, c[1] - s / 2, 0], color=INK))
            rng = np.random.default_rng(3)
            pts = [c + rng.uniform([-1.1, -1.1], [1.1, 1.1]) for _ in range(40)]
            lights = VGroup(*[Dot([*p, 0], radius=0.05, color=GREY_M) for p in pts])
            t = ValueTracker(0.0); S["t4"] = t
            feats = [(3, "bridges", ORANGE_M), (11, "deception", RED_M), (24, "code bugs", BLUE_M), (33, "the colour blue", GREEN_M)]
            def glow():
                g = VGroup(); k = t.get_value()
                for n, (idx, name, col) in enumerate(feats):
                    a = np.clip(k * 4 - n, 0, 1)
                    if a <= 0: continue
                    p = pts[idx]
                    g.add(Dot([*p, 0], radius=0.09 + 0.12 * a, color=col, fill_opacity=0.9))
                    g.add(Line([*p, 0], [1.2, 1.6 - n * 0.85, 0], color=col, stroke_width=2, stroke_opacity=a))
                    g.add(tx(name, (2.6, 1.6 - n * 0.85), 26, col).set_opacity(a))
                return g
            gl = always_redraw(glow)
            return [*section_steps(sc, S, "Peeking inside"), [Create(outline), FadeIn(lights)], FadeIn(gl), Move(t.animate.set_value(1.0))]

        def s4b():
            n = tx("turn a feature up, and the model's behaviour changes", (0, -2.6), 26, INK)
            return [Write(n), highlight(n)]

        def recap():
            c = card("The whole journey", ["Vector Plains: everything is a list of numbers",
                                           "Gradient Mountains: learning is rolling downhill",
                                           "Neural Forest: bends, layers, and passing the blame",
                                           "Attention Citadel: words decide where to look",
                                           "Diffusion Isles: pictures pulled out of noise",
                                           "Reward Wastes: you get what you reward",
                                           "Black Box: one big next-word guesser, partly understood"], (0, 0.2), w=10.4, size=25)
            return [sc.sec("The journey"), [*sc.wipe(), draw(c)]]

        def finale():
            return [Write(tx("The fog never fully lifts. But now you know the shape of what's inside.", (0, -3.0), 26, GREY_M))]

        beats = [
            [("And here we are, traveller. The Black Box. The storm that hid how the machines think. You've crossed every region to reach it.", intro),
             ("Let's open it, using everything you've learned.", None)],
            [("When you ask a chatbot a question, here's the whole trip. Your words are split into tokens. Each token becomes a vector. Dozens of attention layers mix them. Out comes the odds for every possible next word.", s1a),
             ("One word is picked, added to the text, and the whole thing runs again. Every answer you've ever read from a chatbot was written this way, one word at a time.", s1b)],
            [("How did it get that way? Three stages. First, pretraining: predict the next word across a vast library, using gradient descent and backprop. Then fine-tuning on good example answers. Then R L H F, where people's preferences become rewards.", s2a),
             ("Nothing in there was programmed by hand. Every behaviour was grown, by rolling downhill, billions of times. Which is exactly why it's a black box.", s2b)],
            Ask("pip-thinking", "pip", "So... is it thinking? Like, is there someone in there?", [
                [("No one's in there, Pip. It's computation, all the way down. But it's not a simple lookup table either. Inside, it builds rich representations of concepts, and combines them in useful ways.", None),
                 ("Whether you call that thinking depends on what you mean by thinking, and that's a question for philosophers, and for you.", None)]]),
            [("Here's the catch you should never forget. Ask about a paper that doesn't exist, and it keeps going anyway, because its training rewarded fluent continuations, not saying I can't know that. That's a hallucination.", s3a)],
            Ask("barnaby-growth", "barnaby", "Hmm. Confident, fluent, and wrong. That sounds rather like... me. Perhaps I should check my facts before I sell them?", [
                [("Barnaby! Character growth! Quick, someone write this down.", None),
                 ("And yes, that's the fix for machines too. Ground answers in real sources, check them, and reward honest uncertainty. Trust, but verify.", None)]]),
            [("Can we see inside at all? Partly. Researchers have found features, directions in those huge vectors that light up for specific ideas, like bridges, deception, or bugs in code.", s4a),
             ("Turn one of those features up, and the model's behaviour changes, which proves the feature really matters. It's slow, careful work, but the fog is thinning.", s4b)],
            Ask("kestrel-see-inside", "kestrel", "Partly. So we still can't fully explain why it says what it says?", [
                [("Not fully, Kestrel. We can explain pieces, some features and some circuits, but not the whole machine. That's why interpretability is one of the most important open problems in the field.", None),
                 ("Your doubt isn't cynicism. It's the right instinct.", None)]]),
            [("Look how far you've come. Everything is a list of numbers. Learning is rolling downhill. Networks bend and pass the blame. Words decide where to look. Pictures come out of noise. You get what you reward. And the black box is a giant next-word guesser that we're only beginning to understand.", recap),
             ("The fog never fully lifts. But now you know the shape of what's inside. Well travelled, my friend.", finale)],
        ]
        self.run(beats)
        self.srt(str(ROOT.parent / "out" / f"{LESSON}.srt"))
        self.manifest(ROOT.parent / "out" / f"{LESSON}.json", id=LESSON)
