"""2.5 The Dry Well: why models make things up, and what to do about it."""
from agentkit import *


class A(Road):
    PLACE, TITLE, LESSON = "wells", "The Dry Well", "ag-2-5"

    def construct(self):
        S = {}

        def ask():
            q = bubble("Who won the 1987 Lowlight Baking Cup?", (-3.3, 1.9), "right", BLUE_M, 27, 40); a = bubble("Margaret Ellery won it, with a cardamom plait.", (-2.6, .2), "left", GREEN_M, 27, 40); return self.s("A lovely answer", GrowFromCenter(q), GrowFromCenter(a))

        def ask2():
            t = tx("there was no cup", (0, -1.7), 46, RED_M); return [Write(t), highlight(t)]

        def why():
            p = tx("The winner was …", (0, 2.1), 36, INK); v = [("Margaret", .34), ("John", .27), ("a local baker", .2), ("I don't know", .03)]; g = [VGroup(tx(w, (-4.4, 1.05 - i * .85), 30, RED_M if i == 3 else INK), Rectangle(width=12 * q, height=.45, stroke_width=0, fill_color=RED_M if i == 3 else BLUE_M, fill_opacity=.65).move_to([-2.7, 1.05 - i * .85, 0], aligned_edge=LEFT)) for i, (w, q) in enumerate(v)]; return self.s("Likely is not the same as true", Write(p), LaggedStart(*[FadeIn(x, shift=RIGHT * .3) for x in g], lag_ratio=.4))

        def why2():
            t = tx("it picks what sounds right. nothing here checks.", (0, -2.5), 32, INK); return [Write(t), highlight(t)]

        def same():
            a = VGroup(tx("knows it", (-3.7, 1.9), 34, GREEN_M, TITLE), bubble("Bread rises because yeast makes gas.", (-3.7, .6), "left", GREEN_M, 26, 24)); b = VGroup(tx("doesn't", (3.7, 1.9), 34, RED_M, TITLE), bubble("The cup began in 1951, in the old hall.", (3.7, .6), "left", RED_M, 26, 24)); return self.s("Both sound the same", FadeIn(a), FadeIn(b))

        def same2():
            t = tx("confidence is a tone of voice, not evidence", (0, -1.6), 34, INK); return [Write(t), highlight(t)]

        def risk():
            v = ["names and dates", "exact numbers", "quotes and sources", "small, local or very recent things"]; it = [VGroup(Triangle(color=RED_M, stroke_width=5).scale(.24).move_to([-4.6, 1.6 - i * 1.0, 0]), hand(x, 33).move_to([-3.9, 1.6 - i * 1.0, 0], aligned_edge=LEFT)) for i, x in enumerate(v)]; return self.s("Where wells run dry", LaggedStart(*[FadeIn(x, shift=RIGHT * .3) for x in it], lag_ratio=.6))

        def fix():
            v = [("doc", "give it the source", "\"use only this file\""), ("search", "let it look things up", "\"search, and link each claim\""), ("chat", "let it say no", "\"say if you don't know\""), ("person", "check what matters", "you, one minute")]; g = []
            for i, (n, a, b) in enumerate(v):
                y = 1.75 - i * 1.2; ic = person((-5.5, y), GREEN_M, .7) if n == "person" else icon(n, (-5.5, y), .8, GREEN_M); g.append(VGroup(ic, hand(a, 32).move_to([-4.4, y, 0], aligned_edge=LEFT), hand(b, 27, BLUE_M).move_to([1.0, y, 0], aligned_edge=LEFT)))
            return self.s("Four ways to fill the well", *[FadeIn(x, shift=RIGHT * .3) for x in g])

        def redo():
            f = icon("doc", (-5.0, .3), 1.6, ORANGE_M); fl = tx("town-records.pdf", (-5.0, -1.1), 24, ORANGE_M); q = bubble("Using this file, who won the 1987 cup? Say if it isn't there.", (.6, 1.6), "right", BLUE_M, 26, 34); a = bubble("The records don't mention a baking cup in 1987.", (.6, -.5), "left", GREEN_M, 26, 34); return self.s("Ask it again", [Create(f), Write(fl)], GrowFromCenter(q), GrowFromCenter(a), Create(tick((4.7, -.5), s=.4)))

        self.go([
            [("This is the last well on tonight's road. Lean over and ask it something.", self.title)],
            [("Who won the Lowlight Baking Cup, in nineteen eighty-seven? And back comes a name. Even the recipe.", ask), ("It's a lovely answer. There was never any cup.", ask2)],
            [("Remember the mill. A model builds an answer from whatever is likely to come next. After, the winner was, a name is very likely. I don't know is rare.", why), ("So it picks what sounds right. Nothing in that step checks whether it's true.", why2)],
            [("And here's the trap. When it knows, and when it doesn't, it uses the same calm voice.", same), ("People call the false ones hallucinations. You can't hear the difference, so don't try to.", same2)],
            Ask("kestrel-trust", "kestrel", "If it can't tell when it's wrong, why should I trust any of it?", [[("Don't trust the voice, Kestrel. Trust what you can check. Ask it to show where each claim comes from, and then go and look.", None)]]),
            [("Some places run dry more often. Names and dates, exact numbers, quotes, and anything small, local or very new.", risk)],
            [("So fill the well before you ask. Give it the source. Or let it search, and link each claim. Tell it that not knowing is fine. And check anything that matters.", fix)],
            [("Watch. The same question, with the town records attached, and permission to say no. And now it tells you the truth. It isn't there.", redo)],
            [("It writes what's likely. Give it something true to work from, and check what counts.", lambda: self.recap("it writes what's likely", "sure isn't the same as right", "give sources, allow \"I don't know\"")), ("That's as far as the road is built, traveller. Look up. The lamp's a little brighter.", None)],
        ])
