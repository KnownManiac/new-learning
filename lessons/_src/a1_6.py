"""1.6 The Jig and the Bell: skills versus scheduled tasks."""
from agentkit import *


class A(Road):
    PLACE, TITLE, LESSON = "workshop", "The Jig and the Bell", "ag-1-6"

    def construct(self):
        S = {}

        def thrice():
            b = [bubble("Make it three bullets, plain words, end with the deadline…", (-4.5 + i * 4.5, 1.0), "right", BLUE_M, 22, 20) for i in range(3)]; n = [tx(x, (-4.5 + i * 4.5, -.7), 34, c, TITLE) for i, (x, c) in enumerate((("once", GREY_M), ("twice", ORANGE_M), ("three times", RED_M)))]; return self.s("The third time", *[[GrowFromCenter(x), Write(y)] for x, y in zip(b, n)])

        def thrice2():
            t = tx("stop explaining. save it.", (0, -2.1), 36, INK); return [Write(t), highlight(t)]

        def jig():
            r = rrect(5.4, 4.5, (-3.6, -.4), color=ORANGE_M); h = tx("Skill: weekly update", (-3.6, 1.35), 28, ORANGE_M, TITLE); l = [tx(f"{i + 1}.  {x}", (-3.6, .55 - i * .72), 25) for i, x in enumerate(("read this week's notes", "three bullets, plain words", "end with the next deadline", "here's a good example"))]; return self.s("The jig: a skill", [Create(r), Write(h)], LaggedStart(*[Write(x) for x in l], lag_ratio=.6))

        def jig2():
            q = bubble("Do my weekly update", (3.6, 1.6), "right", BLUE_M, 26, 24); a = bubble("Done, your way.", (3.6, -.2), "left", GREEN_M, 26, 24); return [GrowFromCenter(q), Create(arrow((2.4, .8), (-.7, .3), ORANGE_M)), GrowFromCenter(a)]

        def jig3():
            t = tx("it waits until you need it", (3.6, -1.9), 28, INK); return [Write(t), highlight(t)]

        def bell():
            c = VGroup(Circle(radius=1.7, color=BLUE_M, stroke_width=6).move_to([-4.2, -.1, 0]), *[Line(np.array([-4.2, -.1, 0]) + 1.5 * np.array([np.cos(a), np.sin(a), 0]), np.array([-4.2, -.1, 0]) + 1.66 * np.array([np.cos(a), np.sin(a), 0]), stroke_color=BLUE_M, stroke_width=4) for a in np.arange(12) * PI / 6]); o = np.array([-4.2, -.1, 0]); h = Line(o, o + [-.78, -.45, 0], stroke_color=INK, stroke_width=8); m = Line(o, o + [0, 1.35, 0], stroke_color=RED_M, stroke_width=5); m.rotate(PI, about_point=o); S["m"] = m; S["o"] = o
            return self.s("The bell: a scheduled task", Create(c), [Create(h), Create(m)], Move(Rotate(m, -PI, about_point=o)))

        def bell2():
            d = [VGroup(tx(x, (-.4 + i * 1.6, 1.6), 28, INK), cbox("8:00", (-.4 + i * 1.6, .5), 1.35, .85, BLUE_M, 24)) for i, x in enumerate(("Mon", "Tue", "Wed", "Thu", "Fri"))]; t = [tick((-.4 + i * 1.6, -.5), s=.24) for i in range(5)]; return [LaggedStart(*[FadeIn(x) for x in d], lag_ratio=.3), Move(LaggedStart(*[Create(x) for x in t], lag_ratio=.6))]

        def bell3():
            t = tx("it runs whether you remember or not", (2.7, -1.8), 30, INK); return [Write(t), highlight(t)]

        def which():
            q = [("\"tidy these notes my way\"", "skill", ORANGE_M), ("\"every weekday, sum up my inbox\"", "task", BLUE_M), ("\"write a quote for this order\"", "skill", ORANGE_M), ("\"on the 1st, chase unpaid bills\"", "task", BLUE_M)]; S["ans"] = [cbox(a, (4.6, 1.8 - i * 1.15), 2.0, .8, c, 28, .2) for i, (_, a, c) in enumerate(q)]; t = [tx(x, (-1.9, 1.8 - i * 1.15), 30) for i, (x, *_) in enumerate(q)]; return self.s("Which one?", LaggedStart(*[Write(x) for x in t], lag_ratio=.4))

        def which2(): return [LaggedStart(*[GrowFromCenter(x) for x in S["ans"]], lag_ratio=.5)]

        def both():
            j = cbox("skill\nhow to do it", (-3.6, .5), 3.6, 1.7, ORANGE_M, 30); b = cbox("scheduled task\nwhen to do it", (3.6, .5), 3.6, 1.7, BLUE_M, 30); p = tx("+", (0, .5), 60, INK); t = tx("Friday at 4, run my weekly update", (0, -1.7), 34, GREEN_M); return self.s("Better together", FadeIn(j), [Write(p), FadeIn(b)], [Write(t), highlight(t)])

        self.go([
            [("On Bellows's wall there's a jig, for cutting the same shape every time. And there's a bell.", self.title)],
            [("You explain a job once. Fine. Twice, hmm. By the third time, you're the one doing the repeating.", thrice), ("That's your sign to save it.", thrice2)],
            [("A saved job is called a skill. It's a short page of instructions, the steps, the style, and a good example.", jig), ("Next time you just name the job, and it follows the page.", jig2), ("A skill waits on the wall until the work comes up.", jig3)],
            Ask("lyra-method", "lyra", "What exactly is stored in a skill? Is it the answer, or the method?", [[("The method, Lyra. The answer changes with every order. The way you like it done doesn't.", None)]]),
            [("The bell is different. A scheduled task runs at a time you set.", bell), ("Every weekday at eight, say, it reads your inbox and leaves you a summary.", bell2), ("You don't have to ask. You don't even have to be awake.", bell3)],
            [("So, which is which? Listen for what starts it.", which), ("If it starts when you ask, make a skill. If it starts when the clock says so, make a scheduled task.", which2)],
            [("And they work well together. The skill knows how, and the task knows when.", both)],
            [("Save the method as a skill. Put the clock on a task. And check the first few runs yourself.", lambda: self.recap("skill: how, when I ask", "task: when, without me", "check the first few runs")), ("One bench left to tidy. The drawers.", None)],
        ])
