"""Region 4 · Attention Citadel — Words that look at each other."""
from kit import *

LESSON = "attention-citadel"


class L4(Lecture):
    def construct(self):
        sc = self; S = {}

        def intro():
            return title_card(sc, "attention", "Words That Look at Each Other", "Attention Citadel · lesson 4")

        words = ["The", "animal", "didn't", "cross", "the", "street", "because", "it", "was", "too", "tired"]
        Y0 = -0.4

        def token_row(ws, y=Y0, size=26):
            boxes = VGroup()
            x = -6.6
            for w in ws:
                t = hand(w, size, INK)
                wbox = t.width + 0.35
                c = np.array([x + wbox / 2, y, 0])
                boxes.add(VGroup(rrect(wbox, 0.62, c, color=GREY_M, sw=2.5), t.move_to(c)))
                x += wbox + 0.14
            boxes.shift(RIGHT * (-boxes.get_center()[0]))
            return boxes

        # ---------- 1. tokens ----------
        def s1a():
            row = token_row(words); S["row"] = row
            return [*section_steps(sc, S, "Words in a row"), Create(row, lag_ratio=0.1)]

        def s1b():
            vecs = VGroup()
            for b in S["row"]:
                c = b.get_center()
                bars = VGroup(*[Rectangle(width=0.08, height=0.15 + 0.5 * abs(np.sin(i * 1.7 + c[0])), fill_color=BLUE_M, fill_opacity=0.7, stroke_width=0)
                                .move_to([c[0] - 0.15 + 0.1 * i, c[1] - 0.9, 0], aligned_edge=UP) for i in range(4)])
                vecs.add(bars)
            n = tx("each word becomes a vector, from the Vector Plains", (0, -2.4), 26, GREY_M)
            S["vecs"] = vecs
            return [FadeIn(vecs, lag_ratio=0.05), Write(n)]

        # ---------- 2. who should "it" look at ----------
        def s2a():
            row = S["row"]; it = row[7]
            hl = SurroundingRectangle(it, color=RED_M, buff=0.06, stroke_width=4)
            base = np.ones(len(words)) / len(words)
            focus = np.array([0.02, 0.62, 0.02, 0.03, 0.01, 0.12, 0.03, 0.05, 0.02, 0.02, 0.06])
            focus2 = np.array([0.02, 0.08, 0.02, 0.05, 0.02, 0.66, 0.03, 0.05, 0.02, 0.02, 0.03])
            s = ValueTracker(0.0); S["att_s"] = s
            S["focus2"] = focus2; S["mode"] = {"m": 0}
            def weights():
                k = s.get_value()
                if k <= 1: return (1 - k) * base + k * focus
                return (2 - k) * focus + (k - 1) * focus2
            def arcs():
                g = VGroup(); w = weights()
                src = it.get_top()
                for i, b in enumerate(row):
                    if i == 7: continue
                    dst = b.get_top()
                    g.add(ArcBetweenPoints(src + UP * 0.05, dst + UP * 0.05, angle=PI / 2.2 if dst[0] < src[0] else -PI / 2.2,
                                           color=RED_M, stroke_width=1 + 22 * w[i], stroke_opacity=0.25 + 0.75 * min(1, w[i] * 2.5)))
                return g
            a = always_redraw(arcs)
            S["arcs"] = a
            return [*section_steps(sc, S, "Who should it look at?", S["row"], S["vecs"]), Create(hl), FadeIn(a),
                    Move(s.animate.set_value(1.0))]

        def s2b():
            row = S["row"]
            new = hand("wide", 26, INK).move_to(row[10][1])
            return [Transform(row[10][1], new), Move(S["att_s"].animate.set_value(2.0))]

        def s2c():
            n = tx("same word, different context, different focus", (0, -2.4), 28, RED_M)
            return [FadeOut(S["vecs"]), Write(n), highlight(n)]

        # ---------- 3. query, key, value ----------
        def s3a():
            items = [("Query", "what am I looking for?", BLUE_M), ("Key", "what do I contain?", ORANGE_M), ("Value", "what do I pass on?", GREEN_M)]
            cards = VGroup()
            for i, (t, d, c) in enumerate(items):
                x = -4.4 + i * 4.4
                cards.add(VGroup(rrect(3.9, 1.5, (x, 1.3, 0), color=c), tx(t, (x, 1.6), 34, c), tx(d, (x, 1.0), 24, INK)))
            S["qkv"] = cards
            return [*section_steps(sc, S, "Query, key, value"), *[draw(cd) for cd in cards]]

        def s3b():
            names = ["The", "animal", "street", "it", "tired"]
            raw = np.array([0.4, 3.1, 1.2, 0.9, 1.6])
            sharp = ValueTracker(0.0); S["sharp"] = sharp
            o = np.array([-5.6, -2.7])
            def bars():
                k = sharp.get_value()
                z = raw * (0.15 + 0.85 * k)
                p = np.exp(z) / np.exp(z).sum()
                g = VGroup()
                for i, (nm, pv) in enumerate(zip(names, p)):
                    x = o[0] + i * 1.05
                    g.add(Rectangle(width=0.7, height=0.05 + 2.4 * pv, fill_color=RED_M, fill_opacity=0.75, stroke_width=0).move_to([x, o[1], 0], aligned_edge=DOWN))
                    g.add(tx(nm, (x, o[1] - 0.3), 20, GREY_M))
                    g.add(tx(f"{pv:.2f}", (x, o[1] + 0.25 + 2.4 * pv), 18, INK))
                return g
            b = always_redraw(bars)
            f = MathTex(r"\text{score} = q \cdot k", font_size=40, color=INK).move_to([3.4, -0.6, 0])
            f2 = MathTex(r"\text{weights} = \mathrm{softmax}(\text{scores})", font_size=36, color=RED_M).move_to([3.4, -1.4, 0])
            f3 = MathTex(r"\text{out} = \textstyle\sum \text{weight}_i \, v_i", font_size=40, color=GREEN_M).move_to([3.4, -2.2, 0])
            S["f3"] = f3
            return [FadeIn(b), Write(f), Write(f2), Move(sharp.animate.set_value(1.0))]

        def s3c():
            return [Write(S["f3"]), highlight(S["f3"])]

        # ---------- 4. many heads, then predict ----------
        def s4a():
            heads = VGroup()
            labels = [("head 1: who is “it”?", RED_M), ("head 2: grammar", BLUE_M), ("head 3: nearby words", GREEN_M)]
            for i, (l, c) in enumerate(labels):
                y = 1.7 - i * 0.95
                heads.add(VGroup(rrect(4.6, 0.75, (-3.6, y, 0), color=c, sw=3), tx(l, (-3.6, y), 24, c)))
            stack = VGroup(*[rrect(3.2, 0.5, (3.0, 1.9 - i * 0.62, 0), color=GREY_M, sw=2.5) for i in range(5)])
            stl = tx("× dozens of layers", (3.0, -1.4), 26, GREY_M)
            return [*section_steps(sc, S, "Many heads, then a guess"), *[draw(h) for h in heads], [Create(stack, lag_ratio=0.15), Write(stl)]]

        def s4b():
            prompt = tx("The animal was too tired to …", (-2.6, -2.2), 30, INK)
            opts = [("walk", 0.46), ("move", 0.22), ("sleep", 0.12), ("cross", 0.08), ("banana", 0.001)]
            g = VGroup()
            for i, (w, p) in enumerate(opts):
                y = -1.75 - i * 0.32 + 0.0
                g.add(VGroup(tx(w, (2.0, -1.55 - i * 0.36), 22, INK),
                             Rectangle(width=0.05 + 3.2 * p, height=0.22, fill_color=BLUE_M, fill_opacity=0.7, stroke_width=0)
                             .move_to([2.6, -1.55 - i * 0.36, 0], aligned_edge=LEFT),
                             tx(f"{p:.0%}" if p >= 0.01 else "~0%", (2.9 + 3.2 * p + 0.35, -1.55 - i * 0.36), 18, GREY_M)))
            back = Rectangle(width=13.4, height=2.3, fill_color=BG, fill_opacity=0.95, stroke_width=0).move_to([0, -2.25, 0])
            return [FadeIn(back), Write(prompt), FadeIn(g, lag_ratio=0.2)]

        def recap():
            c = card("Attention Citadel: what you carry", ["every word becomes a vector",
                                                           "attention: each word decides whom to look at",
                                                           "query · key = score; softmax = focus; mix the values",
                                                           "many heads, many layers, one next-word guess"], (0, 0.4), w=9.8, size=27)
            return [sc.sec("Recap"), [*sc.wipe(), draw(c)]]

        def tease():
            return [Write(tx("Next: the Diffusion Isles, where pictures are pulled out of pure noise.", (0, -2.7), 26, GREY_M))]

        beats = [
            [("Welcome to the Attention Citadel. From that great eye at the top, every word in a sentence can see every other word. This is the heart of every modern chatbot.", intro),
             ("Let's climb the stairs.", None)],
            [("First, words in a row. A sentence is split into tokens.", s1a),
             ("And each token becomes a vector, a list of numbers, exactly like we saw on the plains.", s1b)],
            [("Now the hard part. In this sentence, what does it refer to? You know instantly. The animal. A machine has to work it out.", s2a),
             ("Change one word. The street was too wide. Now it means the street, and the focus slides across the sentence.", s2b),
             ("Same word, different context, different focus. That shifting spotlight is attention.", s2c)],
            Ask("kestrel-understand", "kestrel", "So does it actually understand what it means? Or is it just pattern matching?", [
                [("Honest answer, Kestrel: it learned patterns from billions of sentences, and those patterns track meaning remarkably well. Whether that counts as understanding is a real debate among researchers.", None),
                 ("What's not debated: it can still be confidently wrong. So keep your loupe handy.", None)]]),
            [("How does a word choose where to look? Each word makes three vectors. A query, a key, and a value.", s3a),
             ("The query of it is compared with every key using the dot product. Similar directions score high. A softmax turns the scores into weights that add up to one, and the biggest score takes most of the spotlight.", s3b),
             ("Finally, it collects a weighted mix of everyone's values. Its new vector now carries a bit of animal inside it.", s3c)],
            Ask("lyra-rootd", "lyra", "In the paper it's softmax of Q K transpose over root d, times V. Why divide by root d?", [
                [("Because dot products grow with the number of dimensions, Lyra. With big vectors, the scores get huge, and the softmax turns into a spike that puts everything on one word.", None),
                 ("Dividing by the square root of the dimension keeps the scores in a sensible range, so the focus stays soft and the gradients stay healthy.", None)]]),
            [("One spotlight isn't enough. A transformer runs many attention heads side by side. One tracks who it is, another grammar, another nearby words. Then it stacks dozens of these layers.", s4a),
             ("At the very top, the last vector is turned into a probability for every possible next word. Pick one, add it to the sentence, and repeat. That's how a chatbot writes.", s4b)],
            Ask("barnaby-bigger", "barnaby", "So bigger always means smarter! A trillion parameters, a trillion I Q! Step right up!", [
                [("Scale did help enormously, Barnaby, I'll give you that. But not always, and not for free. Data quality, training choices and fine-tuning matter just as much, and the gains shrink as you grow.", None),
                 ("Plenty of small, well-trained models beat bigger ones at real tasks. Size is a tool, not a guarantee.", None)]]),
            [("Pack the bag. Every word is a vector. Attention lets each word decide where to look. Query dot key gives a score, softmax gives the focus, and the values get mixed. Many heads, many layers, one next-word guess.", recap),
             ("Next, the Diffusion Isles, where pictures are pulled out of pure noise.", tease)],
        ]
        self.run(beats)
        self.srt(str(ROOT.parent / "out" / f"{LESSON}.srt"))
        self.manifest(ROOT.parent / "out" / f"{LESSON}.json", id=LESSON)
