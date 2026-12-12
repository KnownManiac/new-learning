"""Region 6 · Reward Wastes — Learning from trial, error and treasure."""
from kit import *

LESSON = "reward-wastes"


class L6(Lecture):
    def construct(self):
        sc = self; S = {}
        rng = np.random.default_rng(6)

        def intro():
            return title_card(sc, "reward", "Trial, Error and Treasure", "Reward Wastes · lesson 6")

        # ---------- 1. the loop ----------
        def s1a():
            ag = VGroup(rrect(3.2, 1.8, (-3.6, 0.4, 0), color=BLUE_M, sw=5), tx("agent", (-3.6, 0.65), 34, BLUE_M), tx("chooses actions", (-3.6, 0.1), 22, GREY_M))
            en = VGroup(rrect(3.2, 1.8, (3.6, 0.4, 0), color=GREEN_M, sw=5), tx("world", (3.6, 0.65), 34, GREEN_M), tx("responds", (3.6, 0.1), 22, GREY_M))
            a1 = rarrow((-1.9, 1.0), (1.9, 1.0), color=GREY_M); l1 = tx("action", (0, 1.35), 26, INK)
            a2 = rarrow((1.9, -0.2), (-1.9, -0.2), color=GREY_M); l2 = tx("new situation + reward", (0, -0.55), 26, ORANGE_M)
            S["loop"] = VGroup(ag, en, a1, l1, a2, l2)
            return [*section_steps(sc, S, "Learning by doing"), [draw(ag), draw(en)], [Create(a1), Write(l1)], [Create(a2), Write(l2)]]

        def s1b():
            n = tx("no answer key, only a score after acting", (0, -2.0), 28, RED_M)
            return [Write(n), highlight(n)]

        # ---------- 2. explore or exploit ----------
        true = np.array([0.35, 0.7, 0.5])
        T = 120
        est_hist, cnt_hist = [], []
        est = np.zeros(3); cnt = np.zeros(3)
        for t in range(T):
            a = rng.integers(3) if rng.random() < 0.15 or t < 3 else int(np.argmax(est))
            r = float(rng.random() < true[a])
            cnt[a] += 1; est[a] += (r - est[a]) / cnt[a]
            est_hist.append(est.copy()); cnt_hist.append(cnt.copy())

        def s2a():
            chests = VGroup()
            for i in range(3):
                x = -4.4 + i * 2.2
                chests.add(VGroup(rrect(1.4, 0.9, (x, 1.5, 0), color=ORANGE_M, sw=4).set_fill("#C98840", 0.25),
                                  rline((x - 0.7, 1.75), (x + 0.7, 1.75), color=ORANGE_M, sw=3), tx(f"chest {'ABC'[i]}", (x, 0.75), 24, INK)))
            S["chests"] = chests
            return [*section_steps(sc, S, "Explore or exploit?"), Create(chests, lag_ratio=0.3)]

        def s2b():
            k = ValueTracker(0.0); S["k2"] = k
            o = np.array([-5.4, -2.6])
            def bars():
                t = min(int(k.get_value()), T - 1)
                e, c = est_hist[t], cnt_hist[t]
                g = VGroup()
                for i in range(3):
                    x = -4.4 + i * 2.2
                    g.add(Rectangle(width=0.8, height=0.03 + 2.4 * e[i], fill_color=BLUE_M, fill_opacity=0.7, stroke_width=0).move_to([x, o[1], 0], aligned_edge=DOWN))
                    g.add(DashedLine([x - 0.55, o[1] + 2.4 * true[i], 0], [x + 0.55, o[1] + 2.4 * true[i], 0], color=GREEN_M, stroke_width=3))
                    g.add(tx(f"opened {int(c[i])}×", (x, o[1] - 0.3), 20, GREY_M))
                g.add(tx(f"try {t + 1}", (-1.0, 0.1), 24, INK))
                return g
            b = always_redraw(bars)
            leg = VGroup(tx("blue: what the agent believes", (3.6, 0.4), 24, BLUE_M), tx("green dashes: the truth", (3.6, -0.05), 24, GREEN_M),
                         tx("15% of the time: try something random", (3.6, -0.9), 24, ORANGE_M))
            return [FadeIn(b), Write(leg), Move(k.animate.set_value(T - 0.01), rate_func=linear)]

        # ---------- 3. learning a path ----------
        GW, GH = 7, 4; CELL = 0.82; G0 = np.array([-5.6, -2.3])
        goal = (6, 3); pit = (4, 1); walls = {(2, 1), (2, 2), (4, 3)}
        def C(i, j): return np.array([G0[0] + (i + 0.5) * CELL, G0[1] + (j + 0.5) * CELL, 0])
        # value iteration snapshots
        V = np.zeros((GW, GH)); snaps = [V.copy()]
        for it in range(14):
            nv = V.copy()
            for i in range(GW):
                for j in range(GH):
                    if (i, j) in walls or (i, j) == goal or (i, j) == pit: continue
                    best = -9
                    for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        a, b = i + di, j + dj
                        if not (0 <= a < GW and 0 <= b < GH) or (a, b) in walls: a, b = i, j
                        rwd = 1.0 if (a, b) == goal else (-1.0 if (a, b) == pit else -0.04)
                        val = rwd + (0 if (a, b) in (goal, pit) else 0.9 * V[a, b])
                        best = max(best, val)
                    nv[i, j] = best
            V = nv; snaps.append(V.copy())

        def s3a():
            cells = VGroup()
            for i in range(GW):
                for j in range(GH):
                    cells.add(rrect(CELL * 0.94, CELL * 0.94, C(i, j), color=GREY_M, sw=2))
            wl = VGroup(*[Square(CELL * 0.9, fill_color=INK, fill_opacity=0.8, stroke_width=0).move_to(C(*w)) for w in walls])
            gl = Star(n=5, outer_radius=0.3, inner_radius=0.13, color=ORANGE_M, fill_color=ORANGE_M, fill_opacity=0.9).move_to(C(*goal))
            pl = VGroup(rcircle(0.28, C(*pit), color=RED_M, fill=RED_M, fill_opacity=0.25), rline(C(*pit)[:2] + [-0.15, -0.15], C(*pit)[:2] + [0.15, 0.15], color=RED_M), rline(C(*pit)[:2] + [-0.15, 0.15], C(*pit)[:2] + [0.15, -0.15], color=RED_M))
            S["grid"] = VGroup(cells, wl, gl, pl)
            return [*section_steps(sc, S, "Learning a path"), Create(cells, lag_ratio=0.01), [FadeIn(wl), DrawBorderThenFill(gl), Create(pl)]]

        def s3b():
            k = ValueTracker(0.0); S["k3"] = k
            def heat():
                t = min(int(k.get_value()), len(snaps) - 1); v = snaps[t]
                g = VGroup()
                for i in range(GW):
                    for j in range(GH):
                        if (i, j) in walls or (i, j) in (goal, pit): continue
                        x = v[i, j]
                        col = interpolate_color(ManimColor(BG), ManimColor(GREEN_M), float(np.clip(x, 0, 1))) if x >= 0 else interpolate_color(ManimColor(BG), ManimColor(RED_M), float(np.clip(-x, 0, 1)))
                        g.add(Square(CELL * 0.86, fill_color=col, fill_opacity=0.85, stroke_width=0).move_to(C(i, j)))
                        g.add(tx(f"{x:.2f}", C(i, j)[:2], 15, INK))
                return g
            h = always_redraw(heat)
            n = VGroup(tx("value: how good is it to stand here?", (3.6, 1.6), 24, GREEN_M), tx("it spreads back from the treasure", (3.6, 1.15), 24, GREY_M))
            return [FadeIn(h), Write(n), Move(k.animate.set_value(len(snaps) - 0.01), rate_func=linear)]

        def s3c():
            V = snaps[-1]; path = [(0, 0)]
            for _ in range(20):
                i, j = path[-1]
                if (i, j) == goal: break
                nb = [(i + di, j + dj) for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= i + di < GW and 0 <= j + dj < GH and (i + di, j + dj) not in walls]
                nxt = max(nb, key=lambda c: 1.0 if c == goal else (-1 if c == pit else V[c]))
                path.append(nxt)
            line = VMobject(stroke_color=BLUE_M, stroke_width=6).set_points_as_corners([C(*p) for p in path])
            walker = Dot(C(0, 0), radius=0.14, color=BLUE_M)
            return [FadeIn(walker), Move(Create(line), MoveAlongPath(walker, line.copy()))]

        # ---------- 4. RLHF ----------
        def s4a():
            q = VGroup(rrect(5.6, 0.75, (-3.3, 2.1, 0), color=INK, sw=3), tx("“Explain gravity to a 7-year-old”", (-3.3, 2.1), 24))
            A = VGroup(rrect(4.0, 1.3, (-5.0 + 0.4, 0.55, 0), color=GREY_M, sw=3), tx("A: clear, kind,", (-4.6, 0.75), 22), tx("right length", (-4.6, 0.35), 22))
            B = VGroup(rrect(4.0, 1.3, (-0.6 + 0.4, 0.55, 0), color=GREY_M, sw=3), tx("B: rambles about", (-0.2, 0.75), 22), tx("general relativity", (-0.2, 0.35), 22))
            pick = VGroup(tx("a person prefers A", (-2.4, -0.55), 26, GREEN_M))
            S["prefs"] = VGroup(q, A, B, pick)
            return [*section_steps(sc, S, "Rewards from people"), draw(q), [draw(A), draw(B)], Write(pick)]

        def s4b():
            rm = VGroup(rrect(3.4, 1.3, (4.0, 0.9, 0), color=ORANGE_M, sw=5), tx("reward model", (4.0, 1.1), 28, ORANGE_M), tx("learns a score", (4.0, 0.6), 22, GREY_M))
            ar = rarrow((0.4, -0.55), (2.6, 0.5), color=GREY_M)
            bt = MathTex(r"P(A \succ B) = \sigma\big(r(A) - r(B)\big)", font_size=34, color=INK).move_to([4.5, -0.45, 0])
            pol = VGroup(rrect(5.0, 0.9, (0.0, -2.05, 0), color=BLUE_M, sw=4), tx("chatbot tuned to earn high scores", (0.0, -2.05), 24, BLUE_M))
            ar2 = rarrow((2.5, 0.2), (1.0, -1.55), color=GREY_M)
            return [[Create(ar), draw(rm)], Write(bt), [Create(ar2), draw(pol)]]

        def recap():
            c = card("Reward Wastes: what you carry", ["act, get a reward, adjust: no answer key",
                                                       "explore a little, exploit what works",
                                                       "value spreads back from rewards to earlier steps",
                                                       "you get what you reward, not what you meant",
                                                       "RLHF: people's preferences become the reward"], (0, 0.4), w=9.8, size=27)
            return [sc.sec("Recap"), [*sc.wipe(), draw(c)]]

        def tease():
            return [Write(tx("Next: the Black Box itself, where everything we've learned comes together.", (0, -2.7), 26, GREY_M))]

        beats = [
            [("Welcome to the Reward Wastes. Out here there are no teachers and no answer keys. Only chests, cacti, and the occasional nasty surprise.", intro),
             ("This is reinforcement learning. Let's dig in.", None)],
            [("The setup is a loop. An agent takes an action. The world responds with a new situation, and a reward.", s1a),
             ("Nobody tells it the right move. It only gets a score after acting, and must work out what led to the good scores.", s1b)],
            [("Here's the simplest version. Three chests, each paying out at a different, hidden rate.", s2a),
             ("The agent keeps a running guess for each chest, mostly opens its favourite, and sometimes tries one at random. Over a hundred tries, its beliefs settle near the truth, and it finds chest B.", s2b)],
            Ask("pip-explore", "pip", "Why waste tries on random chests? Why not just keep opening the best one so far?", [
                [("Because the best one so far might just have been lucky early on, Pip. If you never look around, you can get stuck with a second-rate chest forever.", None),
                 ("A little exploring early, and mostly exploiting what works. That balance shows up everywhere, from game-playing A I to how you pick restaurants.", None)]]),
            [("Real tasks take many steps before any reward. Here's a small maze, with treasure in the corner and a pit to avoid.", s3a),
             ("Over many tries, the agent learns how good it is to stand on each square. The value spreads backward from the treasure, one step at a time, and turns red near the pit.", s3b),
             ("Now just walk uphill on value, and the path finds itself.", s3c)],
            Ask("kestrel-wrong-reward", "kestrel", "And if the reward you designed is slightly wrong? What then?", [
                [("Then you get exactly what you rewarded, Kestrel, not what you meant. In one famous boat racing game, an agent found it could score more by spinning in circles hitting the same targets, never finishing the race.", None),
                 ("It's called reward hacking, and it's one of the central worries in A I safety.", None)]]),
            [("So how do you reward a chatbot? Nobody can write a formula for a good answer. Instead, people compare two answers and pick the better one.", s4a),
             ("A reward model learns to give each answer a score, so that preferred answers score higher. Then the chatbot is tuned with reinforcement learning to earn high scores, on a short leash so it doesn't drift into nonsense. That's R L H F.", s4b)],
            Ask("barnaby-confident", "barnaby", "Then reward it for sounding confident! Confident answers are correct answers. Everyone knows that.", [
                [("Barnaby, you are the living counterexample. If raters reward answers that sound confident or flattering, the model learns to sound confident and flattering, even when it's wrong.", None),
                 ("That's a known failure called sycophancy, and labs work hard to reward honesty instead, including saying I don't know.", None)]]),
            [("Pack the bag. Act, get a reward, adjust. Explore a little, exploit what works. Value spreads back from rewards. You get what you reward, not what you meant. And with R L H F, people's preferences become the reward.", recap),
             ("Next, the Black Box itself, where everything we've learned comes together.", tease)],
        ]
        self.run(beats)
        self.srt(str(ROOT.parent / "out" / f"{LESSON}.srt"))
        self.manifest(ROOT.parent / "out" / f"{LESSON}.json", id=LESSON)
