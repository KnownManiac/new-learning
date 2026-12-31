"""2.4 Deep Wells, Shallow Wells: reasoning models and choosing a model."""
from agentkit import *


class A(Road):
    PLACE, TITLE, LESSON = "wells", "Deep Wells, Shallow Wells", "ag-2-4"

    def construct(self):
        S = {}

        def well(x, depth, c):
            return VGroup(Line([x - .8, 1.6, 0], [x - .8, 1.6 - depth, 0], stroke_color=INK, stroke_width=5), Line([x + .8, 1.6, 0], [x + .8, 1.6 - depth, 0], stroke_color=INK, stroke_width=5), Rectangle(width=1.56, height=.6, stroke_width=0, fill_color=c, fill_opacity=.6).move_to([x, 1.3 - depth + .3, 0]), Ellipse(width=1.9, height=.4, color=INK, stroke_width=5).move_to([x, 1.6, 0]))

        def wells():
            a = well(-4.2, 1.5, BLUE_M); b = well(1.2, 4.2, PURPLE_M); S["w"] = (a, b); return self.s("Two kinds of well", FadeIn(a), FadeIn(b))

        def wells2():
            ba = Square(.45, color=ORANGE_M, fill_color=ORANGE_M, fill_opacity=.6).move_to([-4.2, 1.6, 0]); bb = ba.copy().move_to([1.2, 1.6, 0]); t = [tx("quick answer", (-4.2, -.6), 30, BLUE_M), tx("thinks first,\nthen answers", (4.3, -.6), 30, PURPLE_M)]; return [[FadeIn(ba), FadeIn(bb)], Move(ba.animate.shift(DOWN * 1.3), rate_func=there_and_back, share=.3), Write(t[0]), Move(bb.animate.shift(DOWN * 3.9), rate_func=there_and_back, share=.8), Write(t[1])]

        def think():
            q = tx("40 rolls at the fair by 9, a 20 minute drive away. The oven holds 12, for 25 minutes. When do I start?", (0, 2.05), 25, INK); s = [tx(x, (-1.4, 1.1 - i * .78), 29, PURPLE_M) for i, x in enumerate(("40 ÷ 12 is 3.3, so 4 batches", "4 × 25 is 100 minutes", "plus the 20 minute drive", "9:00 minus 2 hours"))]; a = tx("Start by 7:00", (4.8, -.5), 38, GREEN_M); return self.s("What thinking looks like", Write(q), LaggedStart(*[Write(x) for x in s], lag_ratio=.8), [Write(a), highlight(a)])

        def cost():
            v = [("time", .12, .75), ("price", .1, .7), ("hard problems", .35, .9), ("simple sorting", .88, .92)]; g = []
            for i, (n, a, b) in enumerate(v):
                y = 1.6 - i * 1.1; g.append(VGroup(tx(n, (-4.9, y), 29), *[Rectangle(width=6.6 * w, height=.33, stroke_width=0, fill_color=c, fill_opacity=.7).move_to([-3.1, y + d, 0], aligned_edge=LEFT) for w, c, d in ((a, BLUE_M, .2), (b, PURPLE_M, -.2))]))
            k = VGroup(tx("small, fast model", (5.0, 1.7), 26, BLUE_M), tx("reasoning model", (5.0, 1.15), 26, PURPLE_M)); return self.s("What it costs you", FadeIn(k), LaggedStart(*[FadeIn(x, shift=RIGHT * .3) for x in g], lag_ratio=.5))

        def cost2():
            t = tx("a sketch, not measurements", (0, -2.65), 24, GREY_M); return [Write(t)]

        def pick():
            v = [("sort 500 emails", "fast", BLUE_M), ("plan a wedding order", "reasoning", PURPLE_M), ("fix a typo", "fast", BLUE_M), ("find the error in the accounts", "reasoning", PURPLE_M)]; S["an"] = [cbox(a, (4.2, 1.7 - i * 1.1), 2.6, .8, c, 27, .2) for i, (_, a, c) in enumerate(v)]; return self.s("Which well?", LaggedStart(*[Write(tx(x, (-2.4, 1.7 - i * 1.1), 32)) for i, (x, *_) in enumerate(v)], lag_ratio=.4))

        def pick2(): return [LaggedStart(*[GrowFromCenter(x) for x in S["an"]], lag_ratio=.6)]

        def step():
            v = [("start small", BLUE_M), ("good enough?", ORANGE_M), ("then go deeper", PURPLE_M)]; b = [cbox(t, (-4.4 + i * 4.4, .6), 3.2, 1.2, c, 32) for i, (t, c) in enumerate(v)]; a = [arrow((-2.7 + i * 4.4, .6), (-1.7 + i * 4.4, .6), INK) for i in range(2)]; t = tx("try both on ten real examples", (0, -1.4), 34, INK); return self.s("When you can't decide", draw(b[0]), [Create(a[0]), draw(b[1])], [Create(a[1]), draw(b[2])], [Write(t), highlight(t)])

        self.go([
            [("Quiet now. These are the Echo Wells. Some are shallow, and some go down a very long way.", self.title)],
            [("Models come in both kinds.", wells), ("A shallow one answers straight away. A deep one, called a reasoning model, works on the problem first, and then answers.", wells2)],
            [("Here's what that work looks like. Forty rolls, a small oven, and a fair at nine. It takes the problem apart, one step at a time. Batches, minutes, the drive. Then it tells you to start by seven.", think)],
            Ask("barnaby-biggest", "barnaby", "Always pick the biggest, smartest model! Why would anyone not?", [[("Because you'd wait a minute and pay more to fix a typo, Barnaby. Nobody lowers a bucket sixty feet to wash one cup.", None)]]),
            [("Thinking takes time and money. On hard problems it's worth it. On simple sorting, both do about as well, so you're paying for nothing.", cost), ("That's my sketch, by the way. Real numbers change with every new model.", cost2)],
            [("So which well would you use for these?", pick), ("Lots of simple things, use the fast one. Several steps that depend on each other, use the deep one.", pick2)],
            [("Not sure? Start small. If the answers aren't good enough, go deeper. And test both on ten real examples of your own.", step)],
            [("How hard is it, how fast do you need it, and what does it cost. Those three choose the well.", lambda: self.recap("reasoning: hard, many steps", "fast: simple, frequent, urgent", "test on my own examples")), ("One well left. It answers beautifully, and it's empty.", None)],
        ])
