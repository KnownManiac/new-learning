"""Template lesson: copy this file to start a new one (see .claude/skills/lesson-video/SKILL.md).
Render a draft:  ./render.sh l0_template L0 "-ql"     (about 40 seconds of video, ~$0.01 of narration)"""
from kit import *

LESSON = "template-lesson"   # the lessonId used in content/course.ts and public/lessons/<id>.mp4


class L0(Lecture):
    def construct(self):
        sc = self; S = {}

        def intro():
            # region art comes from art/<region>.png; a missing file just shows the title
            return title_card(sc, "vector", "A Template Lesson", "Region name · lesson 0")

        def s1a():
            # section_steps() starts a chapter: it becomes a scrubber section, a quiz clip and a tutor anchor
            a = arrow_vec(np.array([-3, -1.5]), (3, 2), BLUE_M)
            S["a"] = a
            return [*section_steps(sc, S, "One idea per section"), GrowArrow(a)]

        def s1b():
            lab = tx("each phrase gets its own drawing", (2.2, 1.6), 30, INK)
            return [Write(lab), highlight(lab)]

        def s1c():
            # Move(...) stretches to fill the rest of the phrase, so motion stays locked to the voice
            dot = Dot([-3, -1.5, 0], radius=0.1, color=RED_M)
            return [FadeIn(dot), Move(dot.animate.move_to([0, 0.5, 0]))]

        def recap():
            c = card("What you carry", ["one idea per section", "draw while the voice speaks"], (0, 0.4), w=8, size=28)
            return [sc.sec("Recap"), [*sc.wipe(), draw(c)]]

        beats = [
            # a beat = one narration request; each (text, visual) segment draws while that phrase is spoken
            [("Welcome. This is the smallest lesson that still has every moving part.", intro)],
            [("A lesson is a list of beats.", s1a),
             ("Each phrase can draw something while it is spoken.", s1b),
             ("And motion can keep going until the phrase ends.", s1c)],
            # a classmate question: their voice asks, Old Quill answers; learners can skip these
            Ask("pip-why", "pip", "Why split it into beats at all?", [
                [("So the drawing always lands on the word that names it, Pip.", None)]]),
            [("That's it. Copy this file and start drawing.", recap)],
        ]
        self.run(beats)
        self.srt(str(ROOT.parent / "out" / f"{LESSON}.srt"))
        self.manifest(ROOT.parent / "out" / f"{LESSON}.json", id=LESSON)
