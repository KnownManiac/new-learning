"""1.10 A Small Basket: choosing a small set of tools without overpaying."""
from agentkit import *


class A(Road):
    PLACE, TITLE, LESSON = "market", "A Small Basket", "ag-1-10"

    def construct(self):
        S = {}

        def bill():
            v = [("chat assistant", 20), ("another one", 20), ("video", 19), ("meetings", 14), ("slides", 9), ("images", 10)]; r = rrect(5.4, 4.9, (-3.3, -.5), color=INK); g = [VGroup(hand(n, 27).move_to([-5.6, 1.4 - i * .62, 0], aligned_edge=LEFT), hand(f"${p}", 27).move_to([-.95, 1.4 - i * .62, 0], aligned_edge=RIGHT)) for i, (n, p) in enumerate(v)]; ln = rline([-5.6, -2.2, 0], [-.95, -2.2, 0]); S["g"] = g; return self.s("How it creeps up", Create(r), LaggedStart(*[FadeIn(x, shift=DOWN * .2) for x in g], lag_ratio=.4), Create(ln))

        def bill2():
            t = tx("$92 a month", (3.4, .9), 46, RED_M); y = tx("$1,104 a year", (3.4, -.3), 40, RED_M); return [Write(t), [Write(y), highlight(y)]]

        def week():
            d = [("email", 5, BLUE_M), ("quotes", 3, BLUE_M), ("notes", 3, BLUE_M), ("newsletter", 1, BLUE_M), ("video", .25, ORANGE_M)]; g = [VGroup(tx(n, (-4.6, 1.6 - i * .85), 30), Rectangle(width=1.25 * v, height=.45, stroke_width=0, fill_color=c, fill_opacity=.7).move_to([-3.2, 1.6 - i * .85, 0], aligned_edge=LEFT), tx("once a month" if v < 1 else f"{v}x", (-3.2 + 1.25 * v + (1.1 if v < 1 else .5), 1.6 - i * .85), 24, GREY_M)) for i, (n, v, c) in enumerate(d)]; return self.s("Start from your week", LaggedStart(*[FadeIn(x, shift=RIGHT * .4) for x in g], lag_ratio=.4))

        def bask():
            b = VGroup(Polygon([-6, .9, 0], [-1.6, .9, 0], [-2.3, -1.7, 0], [-5.3, -1.7, 0], stroke_color=ORANGE_M, stroke_width=5), ArcBetweenPoints(np.array([-5.4, .9, 0]), np.array([-2.2, .9, 0]), angle=-2.2, color=ORANGE_M, stroke_width=5)); g = cbox("one good\nassistant", (-3.8, -.1), 2.3, 1.2, BLUE_M, 28, .2); S["bk"] = b; return self.s("The basket", Create(b), FadeIn(g, shift=DOWN * 1.2))

        def bask2():
            q = [("does the assistant already do it?", "yes: leave it"), ("do I need it every week?", "no: leave it"), ("is the result clearly better?", "yes: add it")]; g = [VGroup(tx(a, (2.7, 1.6 - i * 1.35), 28), tx(b, (2.7, 1.12 - i * 1.35), 25, GREEN_M if i == 2 else RED_M)) for i, (a, b) in enumerate(q)]; return [LaggedStart(*[FadeIn(x) for x in g], lag_ratio=.6)]

        def pay():
            v = [("free", GREEN_M), ("one month", BLUE_M), ("a year", ORANGE_M)]; b = [cbox(t, (-4.4 + i * 4.4, .7), 2.9, 1.2, c, 34) for i, (t, c) in enumerate(v)]; a = [arrow((-2.8 + i * 4.4, .7), (-1.6 + i * 4.4, .7)) for i in range(2)]; n = tx("only after three months of using it", (3.7, -.6), 24, GREY_M); return self.s("Pay slowly", draw(b[0]), [Create(a[0]), draw(b[1])], [Create(a[1]), draw(b[2])], Write(n))

        def pay2():
            t = tx("on the 1st: what did I not open?", (0, -2.0), 36, INK); return [Write(t), highlight(t)]

        def after():
            g = [VGroup(tx(n, (-2.4, 1.3 - i * 1.0), 34), tx(p, (2.8, 1.3 - i * 1.0), 34, c)) for i, (n, p, c) in enumerate((("one assistant", "$20", INK), ("meetings", "$14", INK), ("video, only in launch month", "$19", GREY_M)))]; t = tx("$34 most months, instead of $92", (0, -2.1), 38, GREEN_M); return self.s("The same bill, after", LaggedStart(*[FadeIn(x) for x in g], lag_ratio=.5), [Write(t), highlight(t)])

        self.go([
            [("Haggle likes a customer who leaves with a small basket. They come back.", self.title)],
            [("Here's how it goes wrong. Twenty here, nineteen there, and one you forgot about.", bill), ("Ninety-two dollars a month. Over eleven hundred a year.", bill2)],
            [("So don't start with the stalls. Start with your week. What do you do, and how often? This baker writes email daily, and makes a video once a month.", week)],
            [("Put one good general assistant in the basket first. It covers most of that list.", bask), ("Then make every other tool earn its place. Does the assistant already do it? Do I need it weekly? Is it clearly better?", bask2)],
            Ask("lyra-overlap", "lyra", "Are two tools that each do eighty percent better than one that does ninety-five?", [[("Usually not, Lyra. They tend to do the same eighty, and you pay twice. Add a second tool for the part the first one can't do.", None)]]),
            [("Then pay slowly. Use the free plan, then one month, and only take the yearly deal once it's a habit.", pay), ("And on the first of each month, ask what you didn't open. Cancel that.", pay2)],
            [("Here's our baker again. One assistant, a meeting tool, and video only in the month they need it.", after)],
            [("Start from your week, one assistant first, and pay by the month.", lambda: self.recap("start from my week", "one assistant, then specialists", "monthly, and cancel the unused")), ("You can live with a helper now. Up the hill, we look inside one.", None)],
        ])
