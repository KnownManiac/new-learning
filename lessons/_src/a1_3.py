"""1.3 Which Keys to Hand Over: least access, approvals, widening trust."""
from agentkit import *


class A(Road):
    PLACE, TITLE, LESSON = "cottage", "Which Keys to Hand Over", "ag-1-3"

    def construct(self):
        S = {}

        def ring():
            b = bot((-4.6, -.2), BLUE_M, 1.6); names = [("mail", "email"), ("cal", "calendar"), ("folder", "files"), ("card", "payments"), ("lock", "passwords"), ("photo", "photos")]
            g = VGroup(*[labelled(n, l, (-.6 + (i % 3) * 2.6, 1.4 - (i // 3) * 2.4), .95, INK, 24) for i, (n, l) in enumerate(names)]); S["g"] = g; S["b"] = b
            return self.s("The whole keyring", draw(b), LaggedStart(*[FadeIn(x, scale=.6) for x in g], lag_ratio=.25))

        def ring2():
            t = tx("\"Allow everything?\"", (1.9, -2.6), 34, RED_M); return [Write(t), highlight(t)]

        def job():
            q = bubble("Tell me what's on this week", (-3.6, 2.0), "right", BLUE_M, 26, 30); b = bot((-4.6, -.3), BLUE_M, 1.4); c = labelled("cal", "calendar", (-.4, -.2), 1.2, GREEN_M, 26); k = tx("read only", (-.4, -1.7), 28, GREEN_M)
            return self.s("Just this door", GrowFromCenter(q), draw(b), [Create(arrow((-3.6, -.3), (-1.5, -.2), GREEN_M)), FadeIn(c)], Write(k))

        def job2():
            g = VGroup(*[VGroup(labelled(n, l, (2.6 + i * 1.8, -.2), .9, GREY_M, 22), cross((2.6 + i * 1.8, -.2), s=.5)) for i, (n, l) in enumerate((("mail", "email"), ("card", "payments"), ("lock", "passwords")))]); return [LaggedStart(*[FadeIn(x) for x in g], lag_ratio=.4)]

        def job3():
            t = tx("only what this job needs", (0, -2.6), 36, INK); return [Write(t), highlight(t)]

        def cost():
            ax = axes2((-5.4, -2.3), 10.6, 4.6); xl = tx("harder to undo", (3.6, -2.75), 24, GREY_M); yl = tx("hurts more", (-4.4, 2.25), 24, GREY_M); its = [("read a page", -4.2, -1.8, GREEN_M), ("draft a note", -2.0, -1.1, GREEN_M), ("move a meeting", .1, -.2, ORANGE_M), ("send an email", 2.0, .7, RED_M), ("delete files", 3.4, 1.35, RED_M), ("pay someone", 4.4, 2.0, RED_M)]
            S["its"] = [VGroup(Dot([x, y, 0], radius=.11, color=c), hand(t, 24, INK).next_to([x, y, 0], UP, buff=.14)) for t, x, y, c in its]; return self.s("How bad is a mistake?", Create(ax[0]), [Write(xl), Write(yl)], LaggedStart(*[FadeIn(i, scale=.5) for i in S["its"]], lag_ratio=.4))

        def cost2():
            r = Polygon([.9, 2.75, 0], [5.6, 2.75, 0], [5.6, .3, 0], [.9, .3, 0], color=RED_M, fill_color=RED_M, fill_opacity=.1, stroke_width=4); t = tx("ask me first", (4.3, -.1), 30, RED_M); return [Create(r), Write(t)]

        def trust():
            st = [("read only", GREEN_M), ("draft, I send", BLUE_M), ("send small things", ORANGE_M), ("on its own", PURPLE_M)]; bs = [cbox(t, (-4.6 + i * 3.05, -1.7 + i * .95), 2.8, .9, c, 24) for i, (t, c) in enumerate(st)]; b = bot((-4.6, -.65), BLUE_M, .85); S["b2"] = b
            pts = [np.array([-4.6 + i * 3.05, -.65 + i * .95, 0]) for i in range(3)]; return self.s("Trust is a staircase", LaggedStart(*[draw(x) for x in bs], lag_ratio=.4), FadeIn(b), Move(Succession(*[b.animate(path_arc=-1.2).move_to(p) for p in pts[1:]])))

        def trust2():
            t = tx("something odd? step back down", (-2.2, 2.0), 28, RED_M); return [Write(t), Move(S["b2"].animate(path_arc=1.0).move_to([-1.55, .3, 0]))]

        def never():
            l = icon("lock", (-3.4, .6), 1.9, RED_M); c = icon("card", (.2, .6), 1.6, RED_M); t = VGroup(tx("passwords", (-3.4, -1.0), 30), tx("card numbers", (.2, -1.0), 30)); return self.s("Never in the chat", [Create(l), Create(c)], Write(t))

        def never2():
            m = icon("key", (4.4, .6), 1.6, GREEN_M); t = tx("connect the account,\nor use a password manager", (4.4, -1.1), 25, GREEN_M); return [Create(m), Write(t)]

        self.go([
            [("An agent can only use the doors you unlock. So tonight we sort the keys.", self.title)],
            [("Setting one up, you'll be offered the whole keyring. Email, calendar, files, payments.", ring), ("One friendly button that says, allow everything. Don't press it yet.", ring2)],
            [("Start from the job. If you want to know what's on this week, it needs your calendar, and only to read it.", job), ("It doesn't need your email, your payments or your passwords.", job2), ("People call that least access. Give it only what this job needs.", job3)],
            [("Next, picture it getting something wrong. A bad draft costs you nothing. A payment or a deleted folder is hard to take back.", cost), ("So for anything costly, or hard to undo, keep the final yes for yourself.", cost2)],
            Ask("kestrel-inbox", "kestrel", "Why would I give it my inbox at all? What's the worst that happens?", [[("It could send something you didn't mean, or obey an email written to trick it. So let it read and draft first, and press send yourself.", None)]]),
            [("Trust goes up like a staircase. Read only, then drafts, then small things on its own.", trust), ("If it does something odd, take it back down a step. That's what the steps are for.", trust2)],
            [("Two things never go in the chat. Passwords and card numbers.", never), ("Sign in through the account's own page instead, or let a password manager fill it in.", never2)],
            [("Match the keys to the job, keep the final yes on costly things, and widen slowly.", lambda: self.recap("only the keys the job needs", "approve what can't be undone", "start small, widen slowly")), ("That's the cottage done, once Nib lets you by.", None)],
        ])
