---
name: lesson-video
description: Make a narrated, hand-drawn whiteboard lesson video for the game (Manim animation + Deepgram voices + burned-in captions + the manifest the app reads). Use when anyone asks how to set up the video engine, write or edit a lesson script, add a classmate question, change a voice, render, fix timing, or publish a video into the app.
---

# Lesson videos: setup and generation

Every lesson in the game is one 3 to 4 minute video drawn on a cream whiteboard while Old Quill narrates, with classmates who raise a hand and ask questions in their own voices. The engine lives in `lessons/_src/`. You write a lesson as Python; one command renders it; one more puts it in the app.

```
lesson script (lessons/_src/lN_name.py)
   │  each phrase → Deepgram voice (cached in lessons/_src/audio/)
   │  each phrase's drawing → Manim, timed to that phrase
   ▼
render.sh  →  lessons/_src/media/videos/<module>/<quality>/<Scene>.mp4   (captions burned in)
           →  lessons/out/<lesson-id>.json  (chapters, every spoken line with times, classmate questions)
           →  lessons/out/<lesson-id>.srt
   ▼
publish.sh →  public/lessons/<lesson-id>.mp4 + .vtt,  content/lessons/<lesson-id>.json
   ▼
the app reads the manifest: chapters become scrubber sections and quiz clips, the script feeds the tutor
```

## 1. Setup (once per machine)

### Keys

| Key | What for | Where to get it | Cost |
|---|---|---|---|
| `DEEPGRAM_API_KEY` | Narration and classmate voices (Aura-2) | console.deepgram.com | about $0.03 per 1,000 characters, so a 3 minute lesson is about $0.08. Re-renders are free because audio is cached by text. |
| `OPENAI_API_KEY` | Only to generate new art (region vignettes, portraits) with `tools/img.py` | platform.openai.com | about $0.20 per high-quality image |
| `ANTHROPIC_API_KEY` | Not needed for videos. Needed by the app (tutor, journal) and handy for drafting scripts with Claude | console.anthropic.com | |

Put them in `.env.local` at the repo root (copy `.env.example`). It is gitignored; never commit keys. The engine looks for a key in this order: the shell environment, then `.env.local`, then the file named by `OPENSTUDY_ENV`.

### Software

1. **Python 3.11+ and Manim Community 0.19** in their own environment. Easiest:
   ```bash
   pipx install manim==0.19.0
   pipx inject manim av pillow
   ```
   `render.sh` finds Manim in this order: `$MANIM`, the pipx venv at `~/.local/pipx/venvs/manim/bin/manim`, then `manim` on your PATH. If you use a plain venv instead: `python -m venv .venv && .venv/bin/pip install -r lessons/_src/requirements.txt`, then `export MANIM=$PWD/.venv/bin/manim`.
2. **LaTeX** for equations (`MathTex`). macOS: `brew install --cask mactex-no-gui` (or BasicTeX plus `sudo tlmgr install standalone preview doublestroke relsize fundus-calligra wasysym physics dvisvgm rsfs wasy cm-super`). Linux: `sudo apt install texlive-latex-extra texlive-fonts-extra dvisvgm`.
3. **Fonts.** The board uses the macOS fonts Noteworthy (hand) and Marker Felt (titles). On Linux or Windows install any handwriting font and set `WB_HAND_FONT` and `WB_TITLE_FONT`, for example `export WB_HAND_FONT="Patrick Hand" WB_TITLE_FONT="Kalam"` (both free on Google Fonts). Without them Manim falls back to a plain font and prints a warning.
4. **Check it works** (renders a 25 second sample for about one cent):
   ```bash
   cd lessons/_src
   ./render.sh l0_template L0 "-ql"
   ```
   You should see `OK L0` and a video at `lessons/_src/media/videos/l0_template/480p15/L0.mp4`. If it says `FAIL`, the last 30 lines of `log_L0.txt` are printed; see Troubleshooting.

## 2. Write a lesson

Copy `lessons/_src/l0_template.py` to `lN_short_name.py` and read `l2_gradient.py` as the reference example. The shape:

```python
from kit import *
LESSON = "gradient-mountains"          # lessonId: the app and file names use this

class L2(Lecture):
    def construct(self):
        sc = self; S = {}                # S holds drawn things you want to reuse later

        def s1a():                       # a visual step: returns a list of animations
            ax = axes2(...)
            S["axes"] = ax
            return [*section_steps(sc, S, "Wrong answers have a height"), Create(ax)]

        beats = [
            [("Spoken phrase one.", s1a), ("Spoken phrase two.", s1b)],   # one beat = one voice request
            Ask("kestrel-fog", "kestrel", "Her question?", [[("Quill's answer.", None)]]),
        ]
        self.run(beats)
        self.srt(str(ROOT.parent / "out" / f"{LESSON}.srt"))
        self.manifest(ROOT.parent / "out" / f"{LESSON}.json", id=LESSON)
```

### How timing works

- A **beat** is a list of `(text, visual)` segments spoken in one Deepgram request, so the voice flows naturally.
- Each segment gets a time slot proportional to its length. Its visual runs **while that phrase is spoken**, so the drawing lands on the word that names it.
- Several animations in one step share the slot. `Move(anim)` stretches to fill whatever is left of the phrase, for motion that keeps going (a ball rolling, a weight sliding). `alive(mob, fn)` keeps something moving forever after it's drawn; `still(mob)` stops it.
- `section_steps(sc, S, "Title")` starts a **section**: a big title, then a heading. Sections are what the app shows as scrubber segments, what quiz questions and cards link to (`ch: "Title"`), and what the tutor uses to find its place. Aim for 5 or 6 per lesson. **Never rename a section once questions point at it** without updating `content/course.ts`.
- `sc.wipe(*keep)` fades everything except what you list.

### Building blocks (`wb.py`, `kit.py`)

| Helper | Draws |
|---|---|
| `title_card(sc, region, title, sub)` | Opening card with `lessons/_src/art/<region>.png` |
| `section_steps(sc, S, title)` | Section title and heading (marks a chapter) |
| `tx(text, (x, y), size, color)` / `hand(...)` | Handwritten text |
| `eq(tex, (x, y), size)` | An equation (LaTeX) |
| `rline`, `rrect`, `rcircle`, `rarrow`, `arrow_vec` | Wobbly hand-drawn shapes |
| `axes2`, `grid` | Hand-drawn axes and a grid |
| `card(title, lines, center)` | A boxed list (recaps) |
| `highlight(mob)` | Yellow highlighter swipe |
| `draw(group)` | Sketch a group stroke by stroke |
| Colours | `INK`, `BLUE_M`, `RED_M`, `GREEN_M`, `ORANGE_M`, `GREY_M`, `HL` |

The board is 14.22 units wide (x from -7.11 to 7.11) and 8 tall (y from 4 to -4). Keep the bottom 0.8 units clear: captions sit at y = -3.62.

### Classmates

`Ask(id, who, question, answer_beats)` shows the classmate's portrait with a raised hand, speaks the question in their voice, then Quill answers. Learners can skip these in the app. Use about 3 per lesson, each with a job:

| Who | Voice (Deepgram) | Their job in a lesson |
|---|---|---|
| quill (narrator) | aura-2-draco-en | Explains, warm, a little dry |
| pip | aura-2-aries-en | The plain beginner question everyone is too shy to ask |
| lyra | aura-2-pandora-en | Wants it precise: the formula, the general case |
| brom | aura-2-hyperion-en | Practical: does it work, what does it cost, where does it break |
| kestrel | aura-2-helena-en | Skeptic: "how can it possibly know..." |
| barnaby | aura-2-atlas-en | Says something exciting and wrong, gets corrected kindly |

Voices are set in `VOICES` in `wb.py` and must match `src/lib/cast.ts` (the app uses the same voices for the tutor and the classmates' lines). To add a character: add them to both, plus `NAMES` and `COLORS` in `wb.py`, and a portrait at `lessons/_src/portraits/<who>.png`.

### Pronunciation

Captions show the written text; the voice reads `SAY` substitutions in `wb.py` (for example `"RLHF": "R L H F"`, `"QKᵀ": "Q K transpose"`). Add an entry when Deepgram mispronounces something.

### Writing style

- One idea per section, one picture per phrase. If a phrase has nothing to draw, it's probably too long.
- Use the place as the metaphor (descending in fog for gradient descent, a library where every word whispers for attention).
- Concrete numbers on the board. The tutor reads the board source to explain a paused frame, so real values help it.
- End with a recap card ("what you carry") and a one-line tease of the next region.
- Have Claude draft it: give it `l2_gradient.py`, this file, and the topic. Then review it as you would any script.

## 3. Render and check

```bash
cd lessons/_src
./render.sh l2_gradient L2 "-ql"                  # fast draft, 480p15, under a minute
~/.local/pipx/venvs/manim/bin/python sheetn.py media/l2_gradient/videos/l2_gradient/480p15/L2.mp4 /tmp/sheet.png 16
                                                  # 16 timestamped frames in one image: check layout and overlaps
./render.sh l2_gradient L2                        # final, 1080p30, a few minutes
```

The first render of a lesson calls Deepgram once per beat; after that, audio comes from `lessons/_src/audio/` and only changed lines cost anything. Look at the contact sheet before the final render: overlapping text and things drawn off the edge are the usual problems.

## 4. Publish into the app

```bash
./publish.sh l2_gradient L2 gradient-mountains            # copies the 1080p video, captions and manifest
./publish.sh l2_gradient L2 gradient-mountains 480p15     # publish a draft quality instead
```

This writes `public/lessons/<id>.mp4` and `.vtt`, and `content/lessons/<id>.json`. The app reloads it on the next request. If the lesson is new, it also needs an entry in `content/course.ts` (see the game-creator skill), and its module name added to `SRC` in `src/lib/tutor.ts` so the tutor can read the board.

Commit the `.py`, the published `.mp4`, `.vtt` and `.json`. Don't commit `lessons/_src/media/`, `audio/` or `lessons/out/` (they are gitignored caches).

## Troubleshooting

| Symptom | Fix |
|---|---|
| `manim not found` | Install it (Setup step 1) or `export MANIM=/path/to/manim` |
| `DEEPGRAM_API_KEY not found` | Add it to `.env.local` at the repo root |
| LaTeX error in the log | Install LaTeX (Setup step 2), or replace that `eq(...)` with `tx(...)` |
| Text in a plain font | Install a handwriting font and set `WB_HAND_FONT` / `WB_TITLE_FONT` |
| A word sounds wrong | Add it to `SAY` in `wb.py` |
| Drawing lands too early or late | Split or merge phrases: timing follows phrase length |
| Quiz clip or tutor points at the wrong part | A section was renamed; update `ch:` in `content/course.ts` |
| `couldn't find ffmpeg` warning | Harmless: Manim 0.19 uses PyAV |
