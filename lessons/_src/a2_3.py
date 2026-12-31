"""2.3 Poured Into a Mould: structured output, schemas and checking."""
from agentkit import *


class A(Road):
    PLACE, TITLE, LESSON = "mill", "Poured Into a Mould", "ag-2-3"

    def construct(self):
        S = {}

        def who():
            b = bubble("Sure! Ms Okafor would like 12 rolls, ideally Friday, thanks!", (-3.8, 1.4), "left", BLUE_M, 26, 30); p = person((-4.6, -1.3), GREEN_M, 1.2); t = tx("a person: fine", (-2.2, -1.4), 28, GREEN_M); return self.s("Who reads it next?", GrowFromCenter(b), [Create(p), Write(t)])

        def who2():
            g = icon("gear", (3.4, .9), 2.6, RED_M); q = tx("which bit is the number?", (3.6, -1.0), 30, RED_M); S["g"] = g; return [Create(g), Move(Rotate(g, PI / 3), share=.4), [Write(q), highlight(q)]]

        def mould():
            f = [("name", "Ms Okafor"), ("item", "rolls"), ("count", "12"), ("day", "Friday")]; m = VGroup(*[VGroup(tx(a, (-4.6, 1.6 - i * 1.0), 30, ORANGE_M), rrect(4.0, .75, (-1.3, 1.6 - i * 1.0), color=ORANGE_M)) for i, (a, _) in enumerate(f)]); S["v"] = [tx(b, (-1.3, 1.6 - i * 1.0), 30, BLUE_M) for i, (_, b) in enumerate(f)]; return self.s("The mould", LaggedStart(*[draw(x) for x in m], lag_ratio=.3))

        def mould2():
            return [LaggedStart(*[FadeIn(x, shift=DOWN * .7) for x in S["v"]], lag_ratio=.5)]

        def js():
            c = codebox(['{', '  "name": "Ms Okafor",', '  "item": "rolls",', '  "count": 12,', '  "day": "Friday"', '}'], (4.2, .2), 21); t = tx("JSON", (4.2, -1.8), 32, INK, TITLE); return [FadeIn(c, shift=LEFT * .4), Write(t)]

        def sch():
            r = [("name", "text"), ("item", "text"), ("count", "a whole number"), ("day", "one of Mon to Sat")]; g = [VGroup(tx(a, (-4.6, 1.5 - i * .95), 32, ORANGE_M), tx(b, (-.7, 1.5 - i * .95), 30, INK)) for i, (a, b) in enumerate(r)]; S["sg"] = g; return self.s("The schema and the check", LaggedStart(*[FadeIn(x) for x in g], lag_ratio=.4))

        def sch2():
            a = VGroup(cbox("count: 12", (4.6, 1.2), 3.0, .9, GREEN_M, 28), tick((6.5, 1.2), s=.22)); b = VGroup(cbox("count: \"a dozen\"", (4.6, -.4), 3.0, .9, RED_M, 26), cross((6.5, -.4), s=.2)); t = tx("ask again", (4.6, -1.4), 28, RED_M); return [FadeIn(a), FadeIn(b), Write(t)]

        def chain():
            v = [("email in", GREY_M), ("model fills\nthe mould", BLUE_M), ("code checks", ORANGE_M), ("order placed", GREEN_M)]; b = [cbox(t, (-5.1 + i * 3.4, .7), 2.6, 1.4, c, 27) for i, (t, c) in enumerate(v)]; a = [arrow((-3.7 + i * 3.4, .7), (-3.1 + i * 3.4, .7), INK) for i in range(3)]; S["ch"] = b; return self.s("Why agents need it", draw(b[0]), *[[Create(a[i]), draw(b[i + 1])] for i in range(3)])

        def chain2():
            d = Dot([-5.1, 1.65, 0], radius=.15, color=RED_M); t = tx("every step hands clean parts to the next", (0, -1.6), 32, INK); return [FadeIn(d), Move(d.animate.move_to([5.1, 1.65, 0]), share=.6), [Write(t), highlight(t)]]

        self.go([
            [("In this room, answers get poured into moulds, so every one comes out the same shape.", self.title)],
            [("Say an order comes in by email. The model reads it, and replies in a friendly sentence. A person can use that.", who), ("But in an agent, the next reader is usually a program. And it has no idea which bit is the number.", who2)],
            [("So we give the model a mould. Four slots. Name, item, count, day.", mould), ("It pours the answer in, and each part lands in its own slot.", mould2), ("Written down for a program, it often looks like this. It's called JSON.", js)],
            Ask("brom-pipeline", "brom", "What breaks in my pipeline if it adds a friendly sentence before the JSON?", [[("The program chokes on the word sure, Brom. So use the tool's structured output setting, if it has one. It holds the model to the shape.", None)]]),
            [("The description of the mould is called a schema. It says which slots there are, and what may go in each.", sch), ("And you still check. Twelve is a number, so it passes. A dozen, in words, doesn't. Send that back.", sch2)],
            [("This is what lets an agent do real work. The email comes in, the model fills the mould, code checks it, and the order goes through.", chain), ("The right shape can still hold a wrong fact, mind. The check catches the shape. You watch the facts.", chain2)],
            [("When a program reads next, ask for a fixed shape, describe it with a schema, and check before you use it.", lambda: self.recap("a program reads it next", "a schema names every slot", "check the shape, then use it")), ("That's the mill. The wells are quieter, and a lot stranger.", None)],
        ])
