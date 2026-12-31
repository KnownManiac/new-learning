"""1.7 Label the Drawers: organising notes and files so an AI can use them."""
from agentkit import *


class A(Road):
    PLACE, TITLE, LESSON = "workshop", "Label the Drawers", "ag-1-7"

    def construct(self):
        S = {}

        def mess():
            rng = np.random.default_rng(4); ns = ["final.doc", "final2.doc", "FINAL-use this.doc", "untitled", "Screenshot 14.22", "notes", "new notes", "budget old?"]; g = VGroup(*[tx(n, (-3.8 + (i % 4) * 2.7, 1.3 - (i // 4) * 1.6 + rng.uniform(-.4, .4)), 25, GREY_M).rotate(rng.uniform(-.25, .25)) for i, n in enumerate(ns)]); S["g"] = g; return self.s("Its first day", LaggedStart(*[FadeIn(x, scale=1.4) for x in g], lag_ratio=.2))

        def mess2():
            b = bot((-5.4, -2.0), BLUE_M, .9); q = bubble("Which one is real?", (-2.6, -1.7), "left", BLUE_M, 26, 30); return [draw(b), GrowFromCenter(q)]

        def names():
            p = [("final2.doc", "2026-budget-draft.doc"), ("Screenshot 14.22", "2026-03-oven-quote.pdf"), ("notes", "meeting-priya-hiring.md")]; a = [tx(x, (-4.2, 1.5 - i * 1.3), 30, GREY_M) for i, (x, _) in enumerate(p)]; b = [tx(y, (3.0, 1.5 - i * 1.3), 30, GREEN_M) for i, (_, y) in enumerate(p)]; r = [arrow((-2.2, 1.5 - i * 1.3), (.2, 1.5 - i * 1.3)) for i in range(3)]; return self.s("Say what's inside", FadeIn(VGroup(*a)), LaggedStart(*[AnimationGroup(Create(k), Write(y)) for k, y in zip(r, b)], lag_ratio=.5))

        def one():
            f = [VGroup(icon("folder", (-4.4 + i * 4.4, .7), 1.9, c), tx(n, (-4.4 + i * 4.4, .55), 26, c)) for i, (n, c) in enumerate((("hiring", BLUE_M), ("oven", ORANGE_M), ("menu", GREEN_M)))]; S["f"] = f; return self.s("One home per project", LaggedStart(*[FadeIn(x, shift=UP * .4) for x in f], lag_ratio=.4))

        def one2():
            old = VGroup(tx("old quote v1", (0, -1.2), 26, GREY_M)); x = Line([-1.2, -1.2, 0], [1.2, -1.2, 0], stroke_color=RED_M, stroke_width=5); t = tx("archive the old copies", (0, -2.2), 32, RED_M); return [Write(old), Create(x), [Write(t), highlight(t)]]

        def plain():
            ph = icon("photo", (-4.0, .6), 1.9, GREY_M); l = tx("photo of a whiteboard", (-4.0, -.8), 26, GREY_M); d = icon("doc", (3.8, .6), 1.8, GREEN_M); l2 = tx("typed notes", (3.8, -.8), 26, GREEN_M); a = arrow((-2.3, .6), (2.3, .6), ORANGE_M, 6); t = tx("\"type this up for me\"", (0, 1.1), 28, ORANGE_M); return self.s("Words it can read", [Create(ph), Write(l)], [Create(a), Write(t)], [Create(d), Write(l2)])

        def start():
            r = rrect(8.6, 4.7, (-.6, -.5), color=ORANGE_M); h = tx("START HERE", (-.6, 1.4), 34, ORANGE_M, TITLE); l = [tx(x, (-.6, .6 - i * .66), 27) for i, x in enumerate(("This is everything for the bakery.", "hiring/   people and interviews", "oven/   quotes, we chose the blue one", "menu/   the current one is menu-2026", "Ignore archive/"))]; S["l"] = l; return self.s("A note on the door", [Create(r), Write(h)], LaggedStart(*[Write(x) for x in l], lag_ratio=.7))

        def start2():
            b = bot((5.2, -.4), BLUE_M, 1.2); return [FadeIn(b, shift=LEFT), Move(Succession(*[Indicate(x, color=BLUE_M, scale_factor=1.06) for x in S["l"]]))]

        self.go([
            [("Bellows can find any tool in the dark, because every drawer has a label.", self.title), ("Let's do the same for your files.", None)],
            [("Think of the AI as a new assistant on the first morning. It opens your folder, and finds this.", mess), ("Three finals, and a mystery screenshot. It has to guess, and it may guess wrong.", mess2)],
            [("Start with names. A good name says what's inside, so it can be found without opening it.", names)],
            [("Then give each project one home. If the oven has a folder, everything about the oven goes there.", one), ("Move old copies into an archive, so nobody reads last year's price by mistake.", one2)],
            Ask("brom-least", "brom", "My notes are a mess of screenshots. What's the least tidying that helps?", [[("Rename the ten files you use most, Brom, and write one short note on where things are. Do the rest when it annoys you.", None)]]),
            [("Next, plain words. Some tools can read a photo of a whiteboard, but typed text is quicker to search and harder to misread. So ask the AI to type it up.", plain)],
            [("Last, leave a note on the door. A small file called start here, that says what this is and where things live.", start), ("It reads that first, and knows its way around. So does the next person you hire.", start2)],
            [("Clear names, one home for each project, and a start here note.", lambda: self.recap("names that say what's inside", "one home, old copies archived", "a START HERE note")), ("The bench is set. Next stop, the market.", None)],
        ])
