"""2.2 Standing Orders: system instructions versus the message, and writing a clear prompt."""
from agentkit import *


class A(Road):
    PLACE, TITLE, LESSON = "mill", "Standing Orders", "ag-2-2"

    def construct(self):
        S = {}

        def two():
            a = VGroup(rrect(5.4, 3.7, (-3.6, -.1), color=ORANGE_M), tx("Standing orders", (-3.6, 1.3), 32, ORANGE_M, TITLE), *[tx(x, (-3.6, .5 - i * .68), 25) for i, x in enumerate(("You help at Hill Bakery.", "Be warm and brief.", "Never promise a delivery date."))]); b = VGroup(rrect(4.6, 2.3, (3.7, .4), color=BLUE_M), tx("Today's ticket", (3.7, 1.15), 32, BLUE_M, TITLE), tx("Reply to Ms Okafor,\nher cake was late.", (3.7, .1), 26)); S["a"] = a; S["b"] = b; return self.s("Two kinds of paper", FadeIn(a), FadeIn(b))

        def two2():
            t = [tx("system instructions", (-3.6, -2.4), 30, ORANGE_M), tx("your message", (3.7, -1.3), 30, BLUE_M)]; return [[Write(t[0]), highlight(t[0])], [Write(t[1]), highlight(t[1])]]

        def every():
            o = cbox("standing orders", (-5.0, .2), 2.9, 4.4, ORANGE_M, 26, .18); m = [cbox(x, (2.2, 1.7 - i * 1.5), 6.2, 1.0, BLUE_M, 27) for i, x in enumerate(("reply about the late cake", "write Friday's sign", "price for 40 rolls?"))]; a = [arrow((-3.5, 1.7 - i * 1.5), (-1.0, 1.7 - i * 1.5), ORANGE_M) for i in range(3)]; return self.s("Said once, used every time", draw(o), LaggedStart(*[AnimationGroup(Create(x), FadeIn(y)) for x, y in zip(a, m)], lag_ratio=.6))

        def every2():
            t = tx("the ticket changes, the orders stay", (1.6, -2.6), 30, INK); return [Write(t), highlight(t)]

        def vague():
            q = bubble("Write something for my customer", (-3.7, 1.6), "right", GREY_M, 27, 34); r = bubble("Dear Valued Customer, we strive to…", (-3.7, -.4), "left", GREY_M, 25, 30); c = cross((-3.7, -1.8), s=.35); return self.s("A clear ticket", GrowFromCenter(q), GrowFromCenter(r), Create(c))

        def clear():
            v = [("what", "a short apology", BLUE_M), ("for whom", "Ms Okafor, a regular", ORANGE_M), ("good looks like", "4 lines, offer 20% off", GREEN_M), ("example", "last month's note", PURPLE_M)]; g = [VGroup(cbox(a, (1.7, 1.8 - i * 1.15), 2.5, .8, c, 25, .2), hand(b, 26).move_to([3.15, 1.8 - i * 1.15, 0], aligned_edge=LEFT)) for i, (a, b, c) in enumerate(v)]; return [LaggedStart(*[FadeIn(x, shift=RIGHT * .3) for x in g], lag_ratio=.6)]

        def why():
            v = [("Be brief.", "Be brief. She reads this on her phone, in a queue."), ("Never give a date.", "Never give a date. Our driver changes daily.")]; g = []
            for i, (a, b) in enumerate(v): g.append((tx(a, (-4.7, 1.3 - i * 1.8), 30, GREY_M), arrow((-3.0, 1.3 - i * 1.8), (-1.8, 1.3 - i * 1.8), ORANGE_M), tx(b, (2.5, 1.3 - i * 1.8), 28, GREEN_M)))
            return self.s("Give the reason", *[[Write(a), Create(b), Write(c)] for a, b, c in g])

        def why2():
            t = tx("a reason helps with the case you didn't think of", (0, -2.2), 32, INK); return [Write(t), highlight(t)]

        self.go([
            [("Every morning in the mill, two kinds of paper go up on the board.", self.title)],
            [("One is the foreman's standing orders. Who you are, how we do things here, what we never do. The other is today's ticket, one job to do now.", two), ("For a model, the first is called the system instructions. The second is just your message.", two2)],
            [("The standing orders get read with every ticket that comes in. You write them once.", every), ("So the jobs change all day, and the manner stays the same.", every2)],
            Ask("pip-same", "pip", "If I just say it in my message every time, isn't that the same?", [[("It can work, Pip, until the day you forget, or word it differently. Put it in the orders, and it's there every time.", None)]]),
            [("Now, the ticket. Ask for something for my customer, and you'll get something for nobody in particular.", vague), ("So say what you want, who it's for, and what good looks like. If you've an example, clip it on.", clear)],
            [("One more trick. Add the reason. Be brief, because she's reading on her phone, in a queue.", why), ("A rule covers the cases you thought of. A reason helps with the ones you didn't.", why2)],
            [("Standing orders for what's always true. The message for this one job. And a reason wherever it helps.", lambda: self.recap("orders: role, rules, background", "message: this one job", "what, for whom, what good is")), ("Next door, the mill pours answers into moulds.", None)],
        ])
