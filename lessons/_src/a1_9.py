"""1.9 The First Pass: work tools for research, meetings, writing, slides and data, and what to check."""
from agentkit import *


class A(Road):
    PLACE, TITLE, LESSON = "market", "The First Pass", "ag-1-9"

    def construct(self):
        S = {}

        def two():
            a = cbox("first pass", (-3.6, .7), 4.0, 1.5, BLUE_M, 38); b = cbox("second pass", (3.6, .7), 4.0, 1.5, GREEN_M, 38); return self.s("Two passes", draw(a), Create(arrow((-1.5, .7), (1.5, .7), INK, 6)), draw(b))

        def two2():
            t = [tx("the tool, in minutes", (-3.6, -.7), 30, BLUE_M), tx("you, where it counts", (3.6, -.7), 30, GREEN_M)]; return [Write(t[0]), [Write(t[1]), highlight(t[1])]]

        def res():
            q = bubble("Do ovens hold heat better in stone or steel?", (-3.4, 1.9), "right", BLUE_M, 24, 40); a = rrect(5.6, 2.7, (-3.4, -.5), color=INK); l = [tx(x, (-3.4, .4 - i * .7), 26) for i, x in enumerate(("Stone holds heat longer. [1]", "Steel heats up faster. [2]", "Most bakers prefer stone. [3]"))]; S["l"] = l; return self.s("Research", GrowFromCenter(q), Create(a), LaggedStart(*[Write(x) for x in l], lag_ratio=.6))

        def res2():
            d = [VGroup(icon("doc", (1.6 + i * 2.0, .4), 1.3, c), tx(f"[{i + 1}]", (1.6 + i * 2.0, -.75), 26, c)) for i, c in enumerate((GREEN_M, GREEN_M, RED_M))]; m = [tick((1.6, -1.5), s=.25), tick((3.6, -1.5), s=.25), tx("one blog,\n2014", (5.6, -1.6), 24, RED_M)]; return [LaggedStart(*[FadeIn(x) for x in d], lag_ratio=.3), LaggedStart(Create(m[0]), Create(m[1]), Write(m[2]), lag_ratio=.6)]

        def meet():
            w = VGroup(*[Line([-6 + i * .16, -.1 - h, 0], [-6 + i * .16, -.1 + h, 0], stroke_color=BLUE_M, stroke_width=4) for i, h in enumerate(np.abs(np.sin(np.arange(20) * .9)) * .8 + .1)]); r = rrect(5.0, 3.4, (3.3, -.1), color=ORANGE_M); h = tx("Actions", (3.3, 1.2), 30, ORANGE_M, TITLE); l = [tx(x, (3.3, .45 - i * .75), 27) for i, x in enumerate(("Priya: order flour", "Sam: call the oven firm", "launch on the 15th"))]; S["m"] = l; return self.s("Meetings", Create(w), Create(arrow((-2.5, -.1), (.5, -.1), INK, 5)), [Create(r), Write(h)], LaggedStart(*[Write(x) for x in l], lag_ratio=.5))

        def meet2():
            c = Ellipse(width=1.3, height=.75, color=RED_M, stroke_width=5).move_to(S["m"][2]).shift(RIGHT * .72); t = tx("we said the 5th", (3.3, -2.3), 30, RED_M); return [Create(c), [Write(t), highlight(t)]]

        def wr():
            v = [("doc", "writing", "a draft from your notes", "is it true, and does it sound like me?"), ("slides", "slides", "a first deck", "one idea per slide?"), ("chart", "data", "sums and charts", "does the total match the source?")]; g = []
            for i, (n, a, b, c) in enumerate(v): g.append(VGroup(labelled(n, a, (-5.4, 1.75 - i * 1.65), .8, INK, 24), tx(b, (-1.7, 1.75 - i * 1.65), 28, BLUE_M), tx(c, (3.7, 1.75 - i * 1.65), 25, GREEN_M)))
            return self.s("Writing, slides, data", *[FadeIn(x, shift=RIGHT * .4) for x in g])

        def hurt():
            t = tx("Where would a confident mistake hurt most?", (0, 1.4), 36, INK); v = [("a number", -4.4), ("a name", -1.5), ("a date", 1.4), ("a promise", 4.3)]; b = [cbox(x, (p, -.3), 2.4, 1.0, RED_M, 30) for x, p in v]; return self.s("Where to look hardest", [Write(t), highlight(t)], pop(*b))

        self.go([
            [("Work tools are the loudest stalls in the market. Each one says it will do your job for you.", self.title)],
            [("Think of it as two passes. The tool makes the first pass, quickly.", two), ("You make the second, slowly, only where it counts.", two2)],
            [("Take research. A tool like Perplexity reads the web and answers with little numbers, for its sources.", res), ("Click them. Two of these are solid. The third is one old blog post, so I wouldn't repeat it.", res2)],
            [("Take meetings. A notetaker listens, then hands you a summary and a list of actions.", meet), ("Check the names, the dates, and who promised what. It heard the fifteenth. We said the fifth.", meet2)],
            Ask("kestrel-notes", "kestrel", "The meeting notes look right. How would I know if they aren't?", [[("They always look right, Kestrel, that's the trouble. Read them within the hour, while you still remember, and fix the actions first.", None)]]),
            [("The rest work the same way. Drafts from your notes. A first deck. Sums and charts from your data. Each saves you the blank page, and each has its own thing to check.", wr)],
            [("If you're short of time, ask where a confident mistake would hurt most. Numbers, names, dates and promises. Start there.", hurt)],
            [("Let the tool do the first pass. Open the sources, check the names and numbers, and put your own name on it last.", lambda: self.recap("the tool drafts, I check", "open the sources", "numbers, names, dates first")), ("One stall left. The one where you decide what to pay for.", None)],
        ])
