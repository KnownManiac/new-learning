"""1.8 One Stall, One Light: creative tools for video, images, voice and music. Names checked 31 Dec 2026 (content/agents/tools.ts)."""
from agentkit import *


class A(Road):
    PLACE, TITLE, LESSON = "market", "One Stall, One Light", "ag-1-8"

    def construct(self):
        S = {}

        def film():
            r = rrect(5.0, 3.0, (-3.6, .3), color=INK); p = Triangle(color=INK, fill_color=INK, fill_opacity=.8).rotate(-PI / 2).scale(.55).move_to([-3.6, .3, 0]); t = tx("30 seconds, for the bakery", (-3.6, -1.7), 28, GREY_M); return self.s("One film, four crafts", [Create(r), FadeIn(p)], Write(t))

        def film2():
            v = [("doc", "script", INK), ("cam", "pictures", RED_M), ("mic", "voice", BLUE_M), ("music", "music", GREEN_M)]; g = [labelled(n, l, (1.6 + (i % 2) * 2.9, 1.5 - (i // 2) * 2.5), 1.15, c, 28) for i, (n, l, c) in enumerate(v)]; return [LaggedStart(*[FadeIn(x, scale=.5) for x in g], lag_ratio=.4)]

        def stalls():
            v = [("cam", "video", "Higgsfield", RED_M), ("photo", "images", "Midjourney", ORANGE_M), ("mic", "voice", "ElevenLabs", BLUE_M), ("music", "music", "Suno", GREEN_M)]; g = []
            for i, (n, j, e, c) in enumerate(v):
                x = -4.9 + i * 3.27; aw = VGroup(*[Polygon([x - 1.3 + k * .52, 1.9, 0], [x - .78 + k * .52, 1.9, 0], [x - .78 + k * .52, 1.35, 0], [x - 1.04 + k * .52, 1.15, 0], [x - 1.3 + k * .52, 1.35, 0], stroke_color=c, stroke_width=3, fill_color=c, fill_opacity=.55 if k % 2 == 0 else .08) for k in range(5)]); g.append(VGroup(rrect(2.6, 3.5, (x, -.4), color=c), aw, icon(n, (x, .1), 1.0, c), tx(j, (x, -.95), 32, c, TITLE), tx(e, (x, -1.65), 24, GREY_M)))
            S["g"] = g; return self.s("The stalls", LaggedStart(*[FadeIn(x, shift=UP * .4) for x in g], lag_ratio=.5))

        def stalls2():
            t = tx("names change, the four jobs don't", (0, -2.75), 32, INK); return [Write(t), highlight(t)]

        def mix():
            h = cbox("one shop,\nmany video models", (0, 1.1), 4.4, 1.5, RED_M, 30); m = [cbox(f"model {x}", (-4 + i * 4, -1.3), 2.5, .9, GREY_M, 26) for i, x in enumerate("ABC")]; a = [arrow((0 + (i - 1) * 1.2, .3), (-4 + i * 4, -.8), RED_M) for i in range(3)]; return self.s("Some stalls sell everything", draw(h), LaggedStart(*[AnimationGroup(Create(x), FadeIn(y)) for x, y in zip(a, m)], lag_ratio=.4))

        def mix2():
            t = tx("you pay in credits, so test short clips first", (0, -2.6), 30, RED_M); return [Write(t), highlight(t)]

        def order():
            v = [("1  script", INK), ("2  pictures", RED_M), ("3  voice", BLUE_M), ("4  music", GREEN_M), ("5  put together", PURPLE_M)]; b = [cbox(t, (-5.3 + i * 2.65, 1.1), 2.35, 1.0, c, 24) for i, (t, c) in enumerate(v)]; ar = [arrow((-4.1 + i * 2.65, 1.1), (-3.85 + i * 2.65, 1.1), INK, 3) for i in range(4)]; S["b"] = b; return self.s("The order that works", LaggedStart(*[draw(x) for x in b], lag_ratio=.5))

        def order2():
            b = bot((-5.3, -1.1), BLUE_M, 1.1); q = bubble("Shot 1: warm bread, close up, steam rising. Shot 2: hands on the counter…", (-.4, -1.0), "left", BLUE_M, 25, 40); return [draw(b), GrowFromCenter(q)]

        def rights():
            it = checklist([("may I sell what it makes?", None), ("did I use my own photos and voice, or ask first?", None), ("does it say AI made it, where that matters?", None)], (-5.4, 1.4), 32, 1.25); return self.s("Before you publish", LaggedStart(*[FadeIn(r, shift=RIGHT * .3) for r in it], lag_ratio=.6))

        def rights2():
            t = tx("free plans often say no to selling", (0, -2.5), 32, RED_M); return [Write(t), highlight(t)]

        self.go([
            [("Welcome to the Lantern Market. Every stall here sells one kind of light, and they all shout.", self.title)],
            [("Say you want a thirty second film for the bakery.", film), ("It sounds like one thing. But listen closely and it's four. A script, some pictures, a voice and some music.", film2)],
            [("So you visit more than one stall. Video at a place like Higgsfield. Images at one like Midjourney. A voice from ElevenLabs. A tune from Suno.", stalls), ("These names will change. One of the famous video apps closed in twenty twenty-six. The four jobs stay.", stalls2)],
            [("Some stalls, like Higgsfield, stock several video models under one roof. That's handy for trying a few.", mix), ("You usually pay in credits, and video eats them fast, so test with short clips.", mix2)],
            Ask("barnaby-lunch", "barnaby", "One prompt, the whole film, done by lunch!", [[("You'll have something by lunch, Barnaby. To get the film you pictured, make it in pieces, and fix the piece that's wrong.", None)]]),
            [("Here's an order that works. Script, pictures, voice, music, then put them together.", order), ("Your everyday assistant writes the script and the prompts. The stalls do the making.", order2)],
            [("Before you publish, three quick questions. May I sell this, did I have permission for the faces and voices, and should I say it's AI?", rights), ("Read the plan. Free ones often don't let you sell what you make.", rights2)],
            [("Split the job into crafts, match each to a specialist, and let your assistant write the prompts.", lambda: self.recap("script, pictures, voice, music", "a specialist for each", "check the rights first")), ("Haggle keeps a list of today's stalls on the tool picks page.", None)],
        ])
