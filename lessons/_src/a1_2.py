"""1.2 Meet the Helpers: Muse, Instinct and what personal agents are good for. Facts checked 31 Dec 2026 (content/agents/tools.ts)."""
from agentkit import *


class A(Road):
    PLACE, TITLE, LESSON = "cottage", "Meet the Helpers", "ag-1-2"

    def construct(self):
        S = {}

        def door():
            b = [bot((x, .4), c, 1.3) for x, c in ((-4.5, BLUE_M), (-1.5, GREEN_M), (1.5, PURPLE_M), (4.5, ORANGE_M))]
            return self.s("A queue at the door", LaggedStart(*[FadeIn(x, shift=UP * .5) for x in b], lag_ratio=.35))

        def door2():
            t = tx("same idea, different house guests", (0, -1.6), 34, INK); return [Write(t), highlight(t)]

        def muse():
            b = bot((-5.2, .9), BLUE_M, 1.3); n = tx("Muse", (-5.2, -.5), 40, BLUE_M); w = tx("from Meta", (-5.2, -1.1), 24, GREY_M)
            scr = rrect(3.6, 2.5, (-1.2, .7, 0), color=INK); cur = Triangle(color=INK, fill_color=INK, fill_opacity=1).scale(.13).rotate(.6).move_to([-2.4, 1.3, 0]); S["cur"] = cur
            l = tx("its own computer, which you can watch", (-1.2, -1.0), 22, GREY_M); return self.s("Muse", draw(b), [Write(n), Write(w)], [Create(scr), FadeIn(cur), Write(l)], Move(cur.animate.move_to([-.2, .2, 0])))

        def muse2():
            q = bubble("Spend $48 on tickets?", (4.2, 1.5), "left", ORANGE_M, 26, 16); y = cbox("Approve", (3.4, -.2), 1.7, .75, GREEN_M, 24, .3); n = cbox("No", (5.3, -.2), 1.3, .75, RED_M, 24, .15); return [GrowFromCenter(q), pop(y, n)]

        def muse3():
            t = tx("good for: errands, bookings, planning", (0, -2.3), 34, GREEN_M); return [Write(t), highlight(t)]

        def inst():
            n = tx("Instinct", (-5.0, 2.0), 40, GREEN_M); p = VGroup(phone((-5.0, -.7), 4.4), bot((-5.0, -.6), GREEN_M, 1.0)); S["ph"] = p
            m = [bubble("Move my 3pm and tell Sam", (-1.0, 1.6), "right", BLUE_M, 24, 26), bubble("Done. Sam's fine with 4.", (-1.0, .1), "left", GREEN_M, 24, 26)]; return self.s("Instinct", [Write(n), FadeIn(p)], *[GrowFromCenter(x) for x in m])

        def inst2():
            ic = VGroup(labelled("mail", "mail", (3.0, 1.7), .75), labelled("cal", "calendar", (5.2, 1.7), .75), labelled("doc", "work files", (3.0, -.1), .75), labelled("chat", "chat", (5.2, -.1), .75)); return [LaggedStart(*[FadeIn(i, scale=.6) for i in ic], lag_ratio=.3)]

        def inst3():
            t = tx("good for: living in your text messages", (0.6, -2.0), 34, GREEN_M); return [Write(t), highlight(t)]

        def shape():
            rows = [("where do you talk to it?", "app, or your messages"), ("what can it reach?", "the accounts you connect"), ("when does it ask first?", "money, sending, deleting"), ("what does it learn from?", "check the training setting")]
            g = [VGroup(cbox(a, (-3.2, 1.75 - i * 1.15), 5.6, .85, BLUE_M, 26), tx(b, (3.3, 1.75 - i * 1.15), 26, INK)) for i, (a, b) in enumerate(rows)]; return self.s("Four questions to ask", LaggedStart(*[FadeIn(x, shift=RIGHT * .4) for x in g], lag_ratio=.5))

        def poor():
            a = VGroup(labelled("bank", "bills nobody checks", (-3.6, .6), 1.3, INK, 28)); b = VGroup(labelled("folder", "your company's data", (3.0, .6), 1.3, INK, 28)); S["pb"] = (a, b)
            return self.s("What to keep off its plate", FadeIn(a), Create(cross((-3.6, .6), s=1.0)), FadeIn(b), Create(cross((3.0, .6), s=1.0)))

        def poor2():
            t = tx("made for one person, not for a team", (0, -1.9), 34, RED_M); return [Write(t), highlight(t)]

        self.go([
            [("In twenty twenty-six, helpers started turning up at everyone's door.", self.title), ("Let's meet two of them, and learn how to judge the next one.", None)],
            [("They look alike in the queue. Each one promises to run your errands.", door), ("But each was built around a different way of working, and that's what you choose between.", door2)],
            [("This is Muse, from Meta. It works on its own computer in the cloud, and you can watch it click around.", muse), ("When something matters, like spending money, it stops and asks you.", muse2), ("That suits errands, bookings and planning a trip.", muse3)],
            [("This is Instinct. You mostly talk to it by text message, as if it were a friend.", inst), ("Connect your mail, calendar and chat, and it can act across them.", inst2), ("That suits people who run their day from their messages.", inst3)],
            Ask("barnaby-newest", "barnaby", "Surely the newest one does everything, so I only need that one!", [[("Newest only tells you when it arrived, Barnaby. Pick the one whose habits fit your errand.", None)]]),
            [("By the time you watch this there'll be more of them. So ask every one the same four questions. Where do I talk to it, what can it reach, when does it ask first, and what does it learn from me?", shape)],
            [("And some errands don't belong with any of them yet. Bills that nobody checks, and your company's data.", poor), ("These are made for one person. They don't have the controls a team needs.", poor2)],
            [("Match the helper to the errand, and ask the four questions.", lambda: self.recap("Muse: errands you can watch", "Instinct: your messages", "keep company data out")), ("The up to date list is on Haggle's tool picks page. Nib has a question for you.", None)],
        ])
