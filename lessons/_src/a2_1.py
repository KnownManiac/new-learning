"""2.1 Beads on a String: tokens, context windows and sampling."""
from agentkit import *


class A(Road):
    PLACE, TITLE, LESSON = "mill", "Beads on a String", "ag-2-1"

    def construct(self):
        S = {}
        C = [BLUE_M, ORANGE_M, GREEN_M, PURPLE_M, RED_M]

        def tok():
            t = tx("The baker's unbelievable bread", (0, 1.9), 40, INK); r = tokens(["The", " baker", "'s", " un", "believ", "able", " bread"], (0, .3), 34, C); S["r"] = r; return self.s("Words become beads", Write(t), LaggedStart(*[FadeIn(x, shift=DOWN * .6) for x in r], lag_ratio=.3))

        def tok2():
            n = VGroup(*[tx(str(i + 1), (x.get_x(), -.45), 24, GREY_M) for i, x in enumerate(S["r"])]); t = tx("4 words, 7 tokens", (0, -1.6), 36, INK); return [LaggedStart(*[Write(x) for x in n], lag_ratio=.3), [Write(t), highlight(t)]]

        def ctx():
            fr = rrect(9.4, 1.5, (0, .9), color=RED_M, sw=6); l = tx("context window: all it can see right now", (0, 2.05), 28, RED_M); S["bd"] = VGroup(*[Circle(radius=.3, color=C[i % 5], fill_color=C[i % 5], fill_opacity=.45, stroke_width=3).move_to([-4.2 + i * .7, .9, 0]) for i in range(13)]); S["fr"] = fr
            return self.s("A string of fixed length", Create(fr), Write(l), LaggedStart(*[FadeIn(b, shift=LEFT * .5) for b in S["bd"]], lag_ratio=.15))

        def ctx2():
            new = VGroup(*[Circle(radius=.3, color=C[i % 5], fill_color=C[i % 5], fill_opacity=.45, stroke_width=3).move_to([4.9 + i * .7, .9, 0]) for i in range(3)]); lost = VGroup(*S["bd"][:3]); t = tx("the oldest beads slide out of sight", (-2.6, -1.0), 32, INK); return [FadeIn(new), Move(S["bd"].animate.shift(LEFT * 2.1), new.animate.shift(LEFT * 2.1), lost.animate.shift(LEFT * 2.1).set_opacity(.12), share=.6), [Write(t), highlight(t)]]

        def ctx3():
            t = tx("some tools squeeze them into a short summary instead", (0, -2.1), 28, GREY_M); return [Write(t)]

        W = [("bread", .46), ("cake", .24), ("rolls", .17), ("news", .09), ("socks", .04)]

        def sam():
            p = tx("The baker sells warm …", (0, 2.1), 38, INK); g = [VGroup(tx(w, (-4.4, 1.1 - i * .78), 30), Rectangle(width=9.5 * q, height=.45, stroke_width=0, fill_color=BLUE_M, fill_opacity=.65).move_to([-3.3, 1.1 - i * .78, 0], aligned_edge=LEFT), tx(f"{int(q * 100)}%", (-3.3 + 9.5 * q + .55, 1.1 - i * .78), 26, GREY_M)) for i, (w, q) in enumerate(W)]; S["g"] = g; return self.s("Choosing the next bead", Write(p), LaggedStart(*[FadeIn(x, shift=RIGHT * .4) for x in g], lag_ratio=.35))

        def sam2():
            d = VGroup(rrect(1.0, 1.0, (4.6, .2), color=RED_M, sw=5), *[Dot([4.6 + a, .2 + b, 0], radius=.08, color=RED_M) for a, b in ((-.25, .25), (0, 0), (.25, -.25))]); ring = lambda i: SurroundingRectangle(S["g"][i][0], color=RED_M, buff=.12, stroke_width=5); a = ring(0); b = ring(1); return [FadeIn(d), Move(Rotate(d, TAU), share=.4), Create(a), Move(ReplacementTransform(a, b), share=.8)]

        def temp():
            lo = [.85, .1, .03, .01, .01]; hi = [.28, .23, .2, .16, .13]; g = VGroup()
            for x0, v, n, c in ((-6.0, lo, "low temperature", BLUE_M), (.7, hi, "high temperature", RED_M)):
                g.add(VGroup(tx(n, (x0 + 2.5, 1.9), 32, c, TITLE), *[Rectangle(width=.75, height=max(.05, 3.1 * h), stroke_width=0, fill_color=c, fill_opacity=.65).move_to([x0 + .5 + i, -1.6, 0], aligned_edge=DOWN) for i, h in enumerate(v)], Line([x0, -1.6, 0], [x0 + 5, -1.6, 0], stroke_color=INK, stroke_width=3)))
            t = [tx("nearly always the favourite", (-3.5, -2.2), 27, BLUE_M), tx("more surprises", (3.2, -2.2), 27, RED_M)]; return self.s("The temperature dial", FadeIn(g[0]), Write(t[0]), FadeIn(g[1]), Write(t[1]))

        self.go([
            [("We've come up the hill to the Bead Mill. This is where your helper turns words into beads.", self.title)],
            [("A model doesn't read words the way you do. It chops text into small pieces, called tokens.", tok), ("Short words are often one token. Longer ones get split. So here, four words became seven.", tok2)],
            Ask("lyra-token", "lyra", "So is a token a word? How many is a page?", [[("A bit less than a word, Lyra. In English, plan on around four tokens for every three words. A full page is several hundred.", None)]]),
            [("Now, the string those beads sit on has a fixed length. That's the context window. It's everything the model can see at once.", ctx), ("Keep talking, and the string fills. New beads come on, and the oldest slide off the end. It can't see those any more.", ctx2), ("Some tools shrink the old part into a summary, so a little of it stays.", ctx3)],
            [("When it writes, it adds one bead at a time. For each, it weighs up what could come next.", sam), ("Then it draws one, a little like rolling a weighted dice. Usually bread. Now and then, cake. That's called sampling, and it's why one prompt can give two answers.", sam2)],
            [("Some tools give you a dial for this, called temperature. Turn it low, and you nearly always get the favourite. Turn it high, and you get more surprises.", temp)],
            [("Text becomes tokens, the window only holds so many, and each next one is drawn with a bit of luck.", lambda: self.recap("text is chopped into tokens", "the window is a fixed length", "next token: a weighted draw")), ("Tally will count your answer. Every bead.", None)],
        ])
