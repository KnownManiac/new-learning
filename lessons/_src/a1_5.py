"""1.5 Hands in Your Folders: Claude Code and Codex for coding and everything else."""
from agentkit import *


class A(Road):
    PLACE, TITLE, LESSON = "workshop", "Hands in Your Folders", "ag-1-5"

    def construct(self):
        S = {}
        NAMES_ = ["IMG_4471.jpg", "scan(2).pdf", "receipt.jpg", "final_v3.pdf", "IMG_4502.jpg", "untitled.pdf"]

        def win():
            w = rrect(4.6, 4.3, (-3.8, -.4), color=GREY_M); b = bubble("Here's how to sort your receipts…", (-3.8, .6), "left", GREY_M, 25, 20); f = icon("folder", (3.6, -.1), 2.2, ORANGE_M); g = rline([0, 2, 0], [0, -2.6, 0], color=RED_M, sw=6); return self.s("Behind the glass", [Create(w), GrowFromCenter(b)], Create(f), Create(g))

        def win2():
            t = tx("it can't reach your files", (3.6, -2.2), 30, RED_M); return [Write(t), highlight(t)]

        def hands():
            f = rrect(5.2, 4.6, (2.9, -.4), color=ORANGE_M); h = tx("Receipts", (2.9, 1.5), 28, ORANGE_M, TITLE); fs = VGroup(*[tx(n, (1.7 + (i % 2) * 2.5, .6 - (i // 2) * .95), 21, GREY_M) for i, n in enumerate(NAMES_)]); b = bot((-4.2, .3), BLUE_M, 1.6); S["fs"] = fs; S["b"] = b
            return self.s("Inside the folder", [Create(f), Write(h)], FadeIn(fs, lag_ratio=.1), draw(b))

        def hands2():
            t = tx("Claude Code   ·   Codex", (-4.2, -1.4), 26, BLUE_M); return [Write(t), Move(S["b"].animate.move_to([-1.0, .4, 0]).scale(.75))]

        def three():
            v = [("read", "open every file", BLUE_M), ("change", "rename, edit, create", ORANGE_M), ("run", "small programs, for the fiddly bits", GREEN_M)]; c = [VGroup(cbox(a, (-4.2, 1.5 - i * 1.5), 2.6, 1.0, k, 34), tx(t, (1.6, 1.5 - i * 1.5), 30, INK)) for i, (a, t, k) in enumerate(v)]; return self.s("Three things it can do", *[FadeIn(x, shift=RIGHT * .4) for x in c])

        def rec():
            old = VGroup(*[tx(n, (-4.6, 1.7 - i * .72), 24, GREY_M) for i, n in enumerate(NAMES_[:5])]); S["old"] = old; return self.s("A job with no coding in it", FadeIn(old, lag_ratio=.15), GrowFromCenter(bubble("Put these in one table, by month", (.0, 2.1), "right", BLUE_M, 24, 34)))

        def rec2():
            x0 = .2; rows = [("date", "shop", "total"), ("3 Nov", "Flour Mill", "£84.20"), ("9 Nov", "Gas Co", "£61.00"), ("2 Dec", "Flour Mill", "£79.90"), ("total", "", "£225.10")]; g = VGroup()
            for i, r in enumerate(rows):
                for j, t in enumerate(r): g.add(tx(t, (x0 + 1.0 + j * 2.0, 1.0 - i * .68), 25, BLUE_M if i == 0 else GREEN_M if i == 4 else INK)) if t else None
            ln = VGroup(*[Line([x0, .68 - i * .68, 0], [x0 + 6, .68 - i * .68, 0], stroke_color="#D9D4C7", stroke_width=2) for i in range(4)]); fr = rrect(6.2, 3.7, (x0 + 3, -.35), color=GREEN_M); return [Create(arrow((-3.2, .2), (-.1, .2), ORANGE_M, 6)), [Create(fr), Create(ln)], Move(LaggedStart(*[FadeIn(m, shift=LEFT * .5) for m in g], lag_ratio=.12))]

        def safe():
            it = checklist([("point it at one folder", None), ("keep a copy of anything precious", None), ("ask for the plan before it starts", None), ("look at what changed", None)], (-4.6, 1.6), 32, 1.0); S["it"] = it; return self.s("Before you let it loose", LaggedStart(*[FadeIn(r, shift=RIGHT * .3) for r in it], lag_ratio=.6))

        def safe2():
            return [LaggedStart(*[Create(tick((-4.6 + .2, 1.65 - i * 1.0), s=.24)) for i in range(4)], lag_ratio=.5)]

        self.go([
            [("These next tools are called coding tools, and the name puts people off.", self.title), ("That's a shame, because most of what they do isn't code.", None)],
            [("In an ordinary chat window, the helper sits behind glass. It can tell you how to sort your receipts.", win), ("But it can't reach out and touch them.", win2)],
            [("Claude Code and Codex go through the glass. You point one at a folder on your computer.", hands), ("And it climbs in, and works right where your files are.", hands2)],
            [("In there it can do three things. It can read, it can change things, and it can run small programs to handle the fiddly parts.", three)],
            Ask("pip-code", "pip", "I can't code. Is Claude Code still for me?", [[("Yes, Pip. You say what you want in plain words. If it needs some code to get there, that's its problem.", None)]]),
            [("Say you've a folder of badly named receipts. You ask for one table, sorted by month.", rec), ("It opens each one, reads the shop and the total, and builds the table. No copying, no pasting.", rec2)],
            [("Since it can change real files, take some care. One folder, a copy of anything precious, and ask for the plan first.", safe), ("Then look over what it changed, the way you would with anyone new.", safe2)],
            [("They work inside your folders, they can change files and run things, and that helps with far more than code.", lambda: self.recap("it works inside your folders", "it reads, changes and runs", "one folder, keep a copy")), ("Next, how to stop asking for the same thing twice.", None)],
        ])
