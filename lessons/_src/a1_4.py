"""1.4 Set the Bench Once: Claude for daily use (instructions, projects, memory, connectors)."""
from agentkit import *


class A(Road):
    PLACE, TITLE, LESSON = "workshop", "Set the Bench Once", "ag-1-4"

    def construct(self):
        S = {}

        def again():
            b = [bubble("I run a small bakery, I like short answers, and…", (-4.4 + i * 4.4, 1.2 - i * .5), "right", c, 24, 18) for i, c in enumerate((BLUE_M, ORANGE_M, RED_M))]; d = [tx(x, (-4.4 + i * 4.4, -.6 - i * .5), 26, GREY_M) for i, x in enumerate(("Monday", "Tuesday", "Wednesday"))]
            return self.s("Saying it again", *[[GrowFromCenter(x), Write(y)] for x, y in zip(b, d)])

        def again2():
            t = tx("four tools on the wall fix this", (0, -2.6), 34, INK); return [Write(t), highlight(t)]

        def ins():
            n = rrect(5.4, 3.9, (-3.4, -.2), color=ORANGE_M); h = tx("How I like to work", (-3.4, 1.3), 30, ORANGE_M, TITLE); l = VGroup(*[tx(x, (-3.4, .5 - i * .62), 26) for i, x in enumerate(("I run a bakery in Leeds", "keep answers short", "use pounds, not dollars", "ask if you're unsure"))])
            return self.s("Instructions", [Create(n), Write(h)], LaggedStart(*[Write(x) for x in l], lag_ratio=.6))

        def ins2():
            c = [cbox(f"chat {i + 1}", (3.6, 1.5 - i * 1.4), 2.6, .95, BLUE_M, 26) for i in range(3)]; a = [arrow((-.5, -.2), (2.1, 1.5 - i * 1.4), ORANGE_M) for i in range(3)]; return [LaggedStart(*[AnimationGroup(Create(x), FadeIn(y)) for x, y in zip(a, c)], lag_ratio=.4)]

        def proj():
            g = VGroup()
            for x, n, c, its in ((-4.2, "Wedding cakes", RED_M, ("price list", "past orders", "photos")), (0, "Shop accounts", GREEN_M, ("receipts", "tax notes", "budget")), (4.2, "Newsletter", BLUE_M, ("old issues", "tone guide", "ideas"))):
                g.add(VGroup(rrect(3.6, 3.7, (x, -.2), color=c), tx(n, (x, 1.2), 28, c, TITLE), *[tx(t, (x, .35 - i * .65), 25) for i, t in enumerate(its)]))
            S["g"] = g; return self.s("Projects", *[draw(x) for x in g])

        def proj2():
            t = tx("one drawer for each kind of work", (0, -2.65), 32, INK); return [Write(t), highlight(t)]

        def mem():
            b = bot((-4.4, .2), BLUE_M, 1.6); th = VGroup(*[Circle(radius=r, color=PURPLE_M, stroke_width=4).move_to(p) for r, p in ((.1, [-3.2, 1.3, 0]), (.17, [-2.8, 1.65, 0]))]); cl = Ellipse(width=7, height=2.7, color=PURPLE_M, stroke_width=4).move_to([1.7, 1.1, 0]); n = VGroup(*[tx(x, (1.7, 1.75 - i * .62), 26) for i, x in enumerate(("closed on Mondays", "Priya does the icing", "hates the word artisan"))])
            return self.s("Memory", draw(b), [Create(th), Create(cl)], LaggedStart(*[Write(x) for x in n], lag_ratio=.6))

        def mem2():
            t = tx("open it and check it now and then", (1.4, -1.6), 30, RED_M); return [Write(t), highlight(t)]

        def con():
            b = bot((0, .1), BLUE_M, 1.5); pos = [("mail", "email", -4.6, 1.6), ("cal", "calendar", 4.6, 1.6), ("folder", "drive", -4.6, -1.3), ("chat", "team chat", 4.6, -1.3)]; ic = [labelled(n, l, (x, y), .95, INK, 24) for n, l, x, y in pos]; ln = [rline([np.sign(x) * 1.1, .1, 0], [x - np.sign(x) * .95, y, 0], color=GREEN_M, sw=5) for *_, x, y in pos]; S["ln"] = ln
            return self.s("Connectors", draw(b), LaggedStart(*[AnimationGroup(FadeIn(i), Create(l)) for i, l in zip(ic, ln)], lag_ratio=.4))

        def con2():
            ds = [Dot(l.get_end(), radius=.12, color=ORANGE_M) for l in S["ln"]]; ends = [np.array([np.sign(d.get_x()) * 1.1, .1, 0]) for d in ds]; return [[FadeIn(d) for d in ds], Move(*[d.animate.move_to(e) for d, e in zip(ds, ends)])]

        self.go([
            [("Welcome to the workshop. Bellows sets the bench at night, so the morning starts easy.", self.title)],
            [("Most people start every chat from nothing. Who I am, what I do, how I like it.", again), ("I'll use Claude here, and other assistants have similar tools for this.", again2)],
            [("First, instructions. Write down, once, how you like to work.", ins), ("Every new chat reads that note before it reads you.", ins2)],
            [("Second, projects. Each one keeps its own files, notes and chats together.", proj), ("Ask about wedding cakes, and it isn't digging through your tax receipts.", proj2)],
            [("Third, memory. As you work, it keeps small facts it picked up along the way.", mem), ("It can keep a wrong one too. So open the list now and then, and fix it.", mem2)],
            Ask("brom-first", "brom", "Projects or memory. Which one do I set up first on a Monday?", [[("Instructions first, Brom, that's five minutes. Then one project for the work you do most. Memory fills itself in.", None)]]),
            [("Fourth, connectors. They plug your apps in, like mail, calendar and files.", con), ("So instead of pasting things in, you say, check my calendar, and it goes and looks.", con2)],
            [("Instructions for how you work, projects for each kind of work, memory for what it learns, and connectors for where your things live.", lambda: self.recap("instructions: how I work", "projects: one per kind of work", "memory + connectors: my context")), ("Now, let's put it to work inside your folders.", None)],
        ])
