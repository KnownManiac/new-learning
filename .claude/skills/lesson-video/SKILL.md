---
name: lesson-video
description: Make a narrated, hand-drawn whiteboard lesson video for the game (Manim drawings, Deepgram voices, burned-in captions, and the data file the app reads). Use when anyone wants to set up the video engine on their computer, write or edit a lesson, add a classmate question, change a voice, render, check frames, fix timing, or publish a video into the app.
---

# Lesson videos

Every lesson is a short video drawn on a cream whiteboard while Old Quill narrates. One classmate raises a hand and asks a question. Lessons in the Agent AI world run about 90 seconds; lessons in the first world run 3 to 4 minutes.

**What you need:** one key, `DEEPGRAM_API_KEY`, for the voices. Claude Code writes the lesson script, and it can run on a Claude Pro or Max subscription. The video tools never call Claude, so they don't need an Anthropic key.

## How a lesson becomes a video

1. You write `lessons/_src/a3_1.py`. Each spoken phrase is paired with the drawing that appears while it's spoken.
2. `render.sh` sends each new line to Deepgram, draws the board in time with the voice, and burns in captions.
3. You look at a sheet of frames and fix what overlaps.
4. `publish.sh` copies the video, captions and data file into the app. The player, chapters, tutor and gate pick them up from there.

## Set up once per computer

**1. The game itself.** Follow "Download and play on your computer" in `README.md`. Put your Deepgram key in `.env.local` as `DEEPGRAM_API_KEY`. That file is never committed.

**2. Manim** (the drawing engine), with Python 3.11 or newer:

```bash
pipx install manim==0.19.0
pipx inject manim av pillow
```

If you don't have pipx: `brew install pipx` on a Mac, or `python3 -m pip install --user pipx`. To use your own virtual environment instead, install `lessons/_src/requirements.txt` into it and set `MANIM` to its `bin/manim`.

**3. Fonts.** Macs already have the two handwriting fonts (Noteworthy and Marker Felt). On Windows or Linux, install two free handwriting fonts and name them:

```bash
export WB_HAND_FONT="Patrick Hand" WB_TITLE_FONT="Kalam"
```

**4. LaTeX, only for lessons with equations** (`eq(...)`). No Agent AI lesson uses it. On a Mac: `brew install --cask mactex-no-gui`. On Linux: `sudo apt install texlive-latex-extra texlive-fonts-extra dvisvgm`.

**5. Check it works.** This renders a 25 second sample and costs about a cent:

```bash
cd lessons/_src && ./render.sh l0_template L0 "-ql"
```

You should see `OK L0`. The video is at `lessons/_src/media/l0_template/videos/l0_template/480p15/L0.mp4`. On Windows, run these commands in WSL.

## Write a lesson

For the Agent AI world, copy the lesson closest to yours and change it. `a1_1.py` is a good first example, `a2_1.py` has charts and motion, and `a2_3.py` has code on the board. All of them use the `Road` base class and the helpers in `agentkit.py`:

```python
"""3.1 One line on what this lesson teaches."""
from agentkit import *


class A(Road):                                  # the class is always called A
    PLACE, TITLE, LESSON = "cottage", "A Short Title", "ag-3-1"   # place id, title, lesson id

    def construct(self):
        S = {}                                  # keep drawings here to reuse in a later phrase

        def chat():
            q = bubble("Table for two on Friday, please", (-3, 1), "right", BLUE_M, 26)
            return self.s("It answers", GrowFromCenter(q))     # self.s("...") starts a new section

        def point():
            t = tx("the work is still yours", (0, -2), 32, RED_M)
            return [Write(t), highlight(t)]

        self.go([
            [("An opening line.", self.title)],                # draws the title card
            [("You ask for a table.", chat), ("And then you do the work.", point)],
            Ask("pip-why", "pip", "The classmate's question?", [[("Quill's answer.", None)]]),
            [("The closing line.", lambda: self.recap("first idea", "second idea", "third idea"))],
        ])
```

**How timing works**

- A phrase is a pair: the words, and a function that returns what to draw while they're spoken. Use `None` to draw nothing.
- Phrases in the same list are spoken in one go, so the voice flows.
- Each drawing gets the time its words take. Several steps in one phrase share that time.
- `Move(...)` stretches to fill the rest of the phrase. Use it for things that keep moving.

**Helpers you'll use most**

| Helper | Draws |
|---|---|
| `self.title`, `self.s("Name", ...)`, `self.recap(...)` | Title card, new section, closing list with the gatekeeper |
| `tx("words", (x, y), size, color)` | Handwriting |
| `bubble("words", (x, y), "left" or "right", color, size, wrap)` | Chat bubble |
| `cbox("label", (x, y), w, h, color, size)` | Filled box |
| `arrow((x1, y1), (x2, y2), color)` | Hand-drawn arrow |
| `icon(name, (x, y), size, color)`, `labelled(...)` | Mail, cal, folder, card, lock, key, gear, globe, doc, mic, cam, music, chart, slides, clock, chat, bank, heart, photo, search |
| `bot(...)`, `person(...)`, `phone(...)` | Figures |
| `checklist([...])`, `tick`, `cross`, `tokens([...])`, `codebox([...])` | Lists, marks, word pieces, code |
| `highlight(thing)` | Yellow highlighter |

The board runs from x = -7 to 7 and y = 4 to -4. Keep drawings between y = 2.6 and y = -3, because the heading sits above and captions sit below.

**Writing for the ear**

- One idea per section, 4 to 6 sections, and one picture per phrase.
- Use short sentences and plain words. Read it aloud before you render.
- Use real numbers and one running example. The tutor reads this file to explain a paused frame, so specifics help it.
- Cover everything the lesson's gate question asks about. Check its `rubric` in `world.ts`.
- Check facts about products and prices on the web first. Keep anything that changes often in `content/agents/tools.ts`, not in the video.

**Classmates.** One question per Agent AI lesson. Each has a job:

| Who | Asks |
|---|---|
| `pip` | The beginner question everyone is too shy to ask |
| `lyra` | The precise one |
| `brom` | The practical one: what does it cost, where does it break |
| `kestrel` | The sceptical one |
| `barnaby` | Something exciting and wrong, which Quill corrects kindly |

If a word is said wrong, add how it should sound to `SAY` in `wb.py`. Captions keep the normal spelling.

**Lessons in the first world** use `Lecture` from `kit.py` and can have equations. Copy `l2_gradient.py`.

## Render, check, publish

Run these from `lessons/_src`.

**1. Draft,** in about a minute:

```bash
./render.sh a3_1 A "-ql"
```

**2. Look at it.** This puts 24 frames on one picture:

```bash
~/.local/pipx/venvs/manim/bin/python sheetn.py media/a3_1/videos/a3_1/480p15/A.mp4 sheet.png 24
```

Open `sheet.png` and look for text that overlaps, drawings cut off at an edge, and anything under the captions. Fix and draft again. Only changed lines cost money, because voices are cached by their text. Delete `sheet.png` when you're done.

**3. Full quality, into the app:**

```bash
../../tools/render_road.sh a3_1
```

Name several lessons to render them together. Each takes a few minutes. This needs the lesson id `ag-3-1` to match the file name `a3_1.py`. For any other lesson, run the two steps yourself:

```bash
./render.sh l8_name L8
./publish.sh l8_name L8 my-lesson-id
```

**4. Watch it in the game** with the sound on.

**5. Commit** the `.py` file, `public/lessons/<id>.mp4` and `.vtt`, and `content/lessons/<id>.json`. Git ignores the working files in `media/`, `audio/` and `lessons/out/`.

A new lesson also needs an entry in the world's content, with its gate question and revision cards. See the `new-world` skill.

## What it costs

| Thing | About |
|---|---|
| Voices for a 90 second lesson | $0.04 |
| Voices for a 3 minute lesson | $0.08 |
| Rendering again with the same words | Free |
| Writing the script with Claude Code on a subscription | Included in the plan |

## When something goes wrong

| What you see | Do this |
|---|---|
| `manim not found` | Redo setup step 2, or set `MANIM` to the program's path |
| `DEEPGRAM_API_KEY not found` | Add it to `.env.local` in the repo's main folder |
| `FAIL` and a long error | Read the last lines. The full log is `lessons/_src/log_<module>.txt` |
| A LaTeX error | Install LaTeX, or use `tx(...)` instead of `eq(...)` |
| Plain-looking text | Install handwriting fonts (setup step 3) |
| Drawings come too early or late | Split or join phrases. Timing follows the length of the words |
| A LaTeX or text error only when rendering several at once | Render that one again on its own |
| `couldn't find ffmpeg` | Ignore it. This version of Manim doesn't need it |
