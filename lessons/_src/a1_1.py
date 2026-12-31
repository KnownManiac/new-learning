"""1.1 Answers or Errands: what separates a chatbot from a personal agent."""
from agentkit import *


class A(Road):
    PLACE, TITLE, LESSON = "cottage", "Answers or Errands", "ag-1-1"

    def construct(self):
        S = {}

        def chat():
            p = phone((-4.4, -0.35), 5.7); q = bubble("Table for two on Friday, please", (-4.4, 1.3), "right", BLUE_M, 20, 17)
            S["p"] = VGroup(p, q); return self.s("It answers", draw(p), GrowFromCenter(q))

        def chat2():
            a = bubble("Try Lumen. Their number is 555 0142.", (-4.4, -0.4), "left", GREEN_M, 20, 17)
            S["a"] = a; return [GrowFromCenter(a)]

        def you_do():
            me = person((1.0, 0.6), INK, 1.5); todo = checklist([("ring them", None), ("wait on hold", None), ("pick a time", None), ("add it to the calendar", None)], (2.6, 1.6), 26, 0.75)
            t = tx("the work is still yours", (3.4, -2.0), 30, RED_M); S["todo"] = todo
            return [Create(me), LaggedStart(*[FadeIn(r, shift=RIGHT * .3) for r in todo], lag_ratio=.4), [Write(t), highlight(t)]]

        def agent():
            b = bot((-4.6, 0.2), BLUE_M, 1.7); g = bubble("Table for two on Friday, please", (-4.2, 2.35), "right", BLUE_M, 20, 32)
            S["b"] = b; return self.s("It goes and does", GrowFromCenter(g), draw(b))

        def tools():
            its = [("cal", "calendar", 2.0), ("globe", "booking site", 0.2), ("mail", "your email", -1.6)]
            ic = VGroup(*[labelled(n, l, (0.2, y), 0.8) for n, l, y in its]); ar = VGroup(*[arrow((-3.4, 0.1), (-0.8, y), BLUE_M) for *_, y in its])
            S["ic"] = ic; return [LaggedStart(*[AnimationGroup(Create(a), FadeIn(i)) for a, i in zip(ar, ic)], lag_ratio=.5)]

        def steps():
            r = VGroup(*[VGroup(tick((2.6, y), s=.25), hand(t, 26, INK).move_to([3.1, y, 0], aligned_edge=LEFT)) for t, y in (("you're free at 7:30", 2.0), ("table booked", 0.2), ("invite sent", -1.6))])
            return [LaggedStart(*[AnimationGroup(Create(x[0]), Write(x[1])) for x in r], lag_ratio=.6)]

        P = [(-2.9, 1.5), (2.9, 1.5), (0, -1.7)]

        def loop():
            bx = [cbox("look", P[0], 2.5, 1.1, BLUE_M, 32), cbox("act", P[1], 2.5, 1.1, ORANGE_M, 32), cbox("check", P[2], 2.5, 1.1, GREEN_M, 32)]
            S["bx"] = bx; return self.s("Round and round", *[draw(b) for b in bx])

        def loop2():
            ar = [CurvedArrow(np.array([-1.5, 1.8, 0]), np.array([1.5, 1.8, 0]), angle=-.6, color=INK), CurvedArrow(np.array([2.9, .8, 0]), np.array([1.4, -1.5, 0]), angle=-.5, color=INK), CurvedArrow(np.array([-1.4, -1.5, 0]), np.array([-2.9, .8, 0]), angle=-.5, color=INK)]
            d = Dot(radius=.17, color=RED_M).move_to([P[0][0], P[0][1] + .75, 0]); path = Circle(radius=2.35).stretch(1.25, 0).rotate(PI * .83).move_to([0, 0, 0]).reverse_direction()
            return [[Create(a) for a in ar], FadeIn(d), Move(MoveAlongPath(d, path), rate_func=linear, hold=.1), ]

        def loop3():
            t = tx("until the goal is met", (0, 0.1), 32, GREEN_M); return [Write(t), highlight(t)]

        def test():
            a = VGroup(tx("chatbot", (-3.6, 2.0), 38, GREY_M), bubble("Here's how to do it.", (-3.6, .7), "left", GREY_M, 26)); b = VGroup(tx("agent", (3.4, 2.0), 38, BLUE_M), bubble("It's done. Here's what I did.", (3.4, .7), "left", BLUE_M, 26))
            return self.s("One test", Create(rline([0, 2.4, 0], [0, -1.0, 0], color=GREY_M)), FadeIn(a), FadeIn(b))

        def test2():
            t = tx("Who is doing the work after the reply?", (0, -1.9), 36, INK); return [Write(t), highlight(t)]

        def both():
            t = tx("many apps now do both", (0, -2.7), 28, GREY_M); return [Write(t)]

        self.go([
            [("Evening, traveller. Nearly every app now says it has an agent inside.", self.title), ("So let's learn to tell a helper that talks from a helper that works.", None)],
            [("You ask a chatbot for a table on Friday.", chat), ("It replies with a nice restaurant, and a phone number.", chat2), ("Then it stops. You make the call, you pick the time, you write it down. The words were its job, and the work is still yours.", you_do)],
            [("Give the same line to a personal agent, and it treats it as an errand.", agent), ("It reaches for the things you let it use: your calendar, a booking site, your email.", tools), ("It sees you're free at seven thirty, books the table, and sends the invite.", steps)],
            [("Underneath is a simple loop. It looks at where things stand, it acts, and it checks what happened.", loop), ("Then it goes round again. If the table is gone, it tries another time.", loop2), ("It keeps going until the goal is met, or until it needs you.", loop3)],
            Ask("pip-number", "pip", "If I ask for a table and it gives me the phone number, is that an agent?", [[("Not that time, Pip. It handed you information and left you the errand. An agent would come back and say, it's booked.", None)]]),
            [("So here's a test that works on any product, whatever the label says.", test), ("After the reply, who is doing the work?", test2), ("Plenty of apps can do both, so ask it about the job in front of you.", both)],
            [("A chatbot answers. An agent takes steps, with tools you gave it, until the goal is met.", lambda: self.recap("a chatbot answers", "an agent acts, with your tools", "it loops until the goal is met")), ("Nib is waiting at the gate. Wipe your feet.", None)],
        ])
