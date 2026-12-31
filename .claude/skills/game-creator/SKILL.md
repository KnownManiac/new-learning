---
name: game-creator
description: Game creator mode for this repo, the AI-learning quest game. Start here for any question about building or changing the game. It covers running it locally, how the pieces fit, adding a landscape (region), adding a lesson with its quiz, cards and boss, art, voices, music and story, collaborating, testing, and keeping costs down. Use it before reading code, so answers come from here first.
---

# Game creator mode

This is the main reference for working on the game. Answer from here first, and read code only for what it doesn't cover. Making the videos themselves is covered by the `lesson-video` skill (`.claude/skills/lesson-video/SKILL.md`).

## What the game is

A calm, dark, mobile-first quest that teaches how AI works. The look is called "Night Lantern": painterly night scenes, lantern glow, navy and amber.

- **Map.** You travel a painted map of regions. Each region is one AI topic.
- **Lessons.** Each region has a narrated whiteboard lesson video. Old Quill teaches, and five classmates ask questions in their own voices.
- **Quiz and boss.** After the video comes a short quiz, then a boss (the "guardian") whose questions you must answer to clear the region and open the next one.
- **Fog creatures.** Ideas you've learned come back later as fog creatures on the map (spaced repetition, FSRS). You answer them to keep your lanterns bright.
- **Tutor.** Pause any video and ask the live tutor (Claude Opus 5.5). It sees the frame and the lesson's board code, then explains step by step, drawing on the paused frame as it speaks.
- **Journal.** A Journal page and generative background music complete it.

The current direction (answering creatures, honest progress, a 150-video story across 7 realms) is in `design/plan-v2.md`. Its 13 decisions are still waiting for Giri's approval, so don't build from it without checking. `design/ui-spec.md` is the visual spec, and `design/encounters-spec.md` covers the creatures.

## The second world: the Errand Road (Agent AI)

The Agent AI course is a separate world at `/agents`, with its own map, story, points and revision. Its full design is `design/agents-world.md`. Five places (15 lessons) are built; ten more show as locked.

| Path | What |
|---|---|
| `content/agents/world.ts` | Places, map positions, lessons, gate questions, rubrics, hints, model answers, prologue |
| `content/agents/voices.ts` | Every fixed spoken line, by character and moment |
| `content/agents/cards.ts` | Revision cards: front, back, four options |
| `content/agents/tools.ts` | Current tool picks, shown at `/agents/picks`. Re-check and update `CHECKED` when prices or products change. |
| `src/lib/light.ts` | The points: 10 for watching, 60/40/25/10 for the gate, 10 x answer quality, ranks, what opens next |
| `src/lib/judge.ts` | Claude grades typed or spoken answers 0 to 3 against a rubric. A failed call never counts as a miss. |
| `src/lib/agents.ts` | World state, and how these lessons plug into the shared player and tutor |
| `src/app/(road)/agents`, `(focus)/gate/[id]`, `(focus)/night` | Map, living gates, revision games |
| `src/components/road/` | `Creature` (sprite animation), `GateScene` (doors, bolts), `Maren` (the guide), `Light` (the ring) |
| `src/lib/client/roadVoice.ts` | Plays recorded lines, drives mouths from loudness, synthesizes creature and gate sounds |
| `lessons/_src/a1_1.py` to `a2_5.py` | The lessons. They share `agentkit.py` (icons, bubbles, the `Road` base class). |

**Open a new place on the road:**

1. In `world.ts`, set `built: true`, add a `keeper` and its `lessons`. Lesson ids look like `ag-3-1`, with module `a3_1`.
2. Add the keeper's lines to `voices.ts` with a Deepgram voice nobody else uses, then run `python3 tools/voices.py`. It records only new or changed lines.
3. Add the keeper's id to the `keeper` enum in `src/app/api/tts/route.ts`, to `Who` and `CHIRP` in `roadVoice.ts`, and to `KEEPER` and `PLACE` in `agentkit.py`.
4. Add a creature sheet and a `gate-<place>` scene to `art/gen_agents.sh`, run it, then run `art/cut_agents.py`. Measure the doors and add them to `DOOR` in `GateScene.tsx`. Save a 3:2 crop of the open gate as `lessons/_src/art/<place>.png`.
5. Write the lessons, check drafts with `sheetn.py`, then `tools/render_road.sh a3_1 a3_2` renders and publishes them.
6. Add 4 cards per lesson to `cards.ts`.

**Test without playing through:** `POST /api/dev/road?gates=N&ready=1` puts the local test user in front of gate N+1. It resets that user's Errand Road progress.

## Run it locally

```bash
git clone https://github.com/KnownManiac/new-learning && cd new-learning
pnpm install
cp .env.example .env.local      # fill in the keys you were sent; never commit this file
pnpm exec next typegen          # once after cloning: generates route types, or tsc fails on RouteContext/LayoutProps
pnpm dev                        # http://localhost:3000, then "Local test sign-in"
```

| Setting in `.env.local` | Needed for |
|---|---|
| `ANTHROPIC_API_KEY` | The tutor and the journal |
| `DEEPGRAM_API_KEY` | Voices (tutor speech, classmates), speech-to-text, and rendering lessons |
| `SESSION_SECRET` | Sign-in cookies. Any long random string. |
| `ALLOW_DEV_LOGIN=1` | A "Local test sign-in" button on `/signin`. Local only, ignored in production. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `ALLOWED_EMAILS` | Real Google sign-in. The client must allow your origin; the email list is the allowlist. |
| `OPENAI_API_KEY` | Only for generating new art with `tools/img.py` |

**Data.** User data is a local JSON file, `data/db.json`. It's created on first sign-in, it's gitignored, and each collaborator has their own. Delete it to start over.

**Networking.** If server-side calls hang (some networks have broken IPv6), run with `NODE_OPTIONS="--no-network-family-autoselection --dns-result-order=ipv4first" pnpm dev`.

**Next.js.** This is Next.js 16 with `cacheComponents`. A page that uses `useParams`, `usePathname` or `useSearchParams` must sit inside a `<Suspense>`, or the build fails with a prerender error. Read `AGENTS.md` before changing framework code.

## Where things live

| Path | What |
|---|---|
| `content/course.ts` | **All course content.** Regions, lesson titles, intro and outro lines, quiz questions, flashcards, bosses, badges, concepts, placement test, story text. |
| `content/lessons/<lessonId>.json` | Lesson manifest written by the video engine: chapters, every spoken line with times, classmate questions. Don't edit by hand. |
| `public/lessons/<lessonId>.mp4` / `.vtt` | Published lesson video and captions |
| `lessons/_src/` | The video engine and one Python file per lesson (see the `lesson-video` skill) |
| `public/art/` | Art the app shows: `map.webp`, `bosses/`, `cast/`, `creatures/` (webp, 640px) |
| `art/` | Full-size source PNGs and the scripts that generated them (`gen_bosses.sh`, `gen_creatures.sh`, `gen_wb_cast.py`, `cast.json`) |
| `src/app/(main)` | Tab pages: map (`page.tsx`), journal, you |
| `src/app/(focus)` | Full-screen flows: `learn/[id]` (video and tutor), `quiz/[id]`, `boss/[id]`, `encounter` (fog creatures), `placement` |
| `src/app/api/*` | Server routes: progress, quiz, review (creatures), tutor, tts, stt, journal, auth |
| `src/lib/course.ts` | Merges `content/course.ts` with the lesson manifests |
| `src/lib/progress.ts` | Region unlocking, mastery, the map snapshot |
| `src/lib/game.ts`, `rewards.ts` | XP values, levels, streak, badges |
| `src/lib/srs.ts` | FSRS scheduling and which creature a card becomes |
| `src/lib/tutor.ts` | The tutor's prompt, its context (frame, narration, board source) and its tools |
| `src/lib/cast.ts` | Characters: names, Deepgram voices, colours, personalities |
| `src/components/MapLayer.tsx` | Map motion: lit trail, fog over locked regions, creatures, the party token |
| `src/lib/client/music.ts`, `sfx.ts` | Generative music by mood, and synthesized sound effects (no audio files) |
| `tools/` | `img.py` (image generation), `shoot.mjs` (screenshot a page), `e2e.mjs`, `journey.mjs`, `tutortest.mjs` (browser tests) |

## Add a new landscape (region)

A region is one place on the map with one lesson, a quiz, about 4 flashcards and a guardian. Do these in order; every step is required unless marked optional.

1. **Pick the place and its metaphor.** The place should be the idea: gradient descent is walking down a mountain in fog, attention is a library where every word whispers to every other. The guardian is that topic's most common misunderstanding given a body, for example the Avalanche Ogre is "bigger steps learn faster". `design/plan-v2.md` section 5 already names 28 regions with metaphors and guardians, so reuse those.
2. **Content.** Add a `RegionSrc` to `REGIONS` in `content/course.ts`, in journey order, because array order is unlock order. Copy an existing region. You need:
   - an `id`, which is a short slug like `marsh`
   - the region `name` and `topic`
   - a `lessonId` and a lesson `title` and `subtitle`
   - Quill's `intro` and `outro` lines
   - a `boss` with `name`, `title`, `taunt` and 3 `questions`
   - a `badge`
   - 4 `quiz` questions
   - 4 `cards`
   - a `deepDive`

   Add any new concept ids to `CONCEPTS`.
3. **Map position.** Add `id: [x%, y%]` to `POS` and a one-line blurb to `BLURB`, both in `src/app/(main)/page.tsx`. Add the id to `ORDER` in `src/components/MapLayer.tsx`. Positions are percentages of `public/art/map.webp`; find them by opening the map and reading coordinates, or with `tools/shoot.mjs`. If the current painting has no room, a new map needs painting (see Art).
4. **Colour.** Add the region's tint to `REGION_COLOR` in `src/components/Creature.tsx`. It tints the fog creatures from this region.
5. **Guardian art.** Add a line to `art/gen_bosses.sh` in the same style, generate it, then convert it to `public/art/bosses/<id>.webp` (see Art).
6. **Lesson vignette.** Add `lessons/_src/art/<id>.png`, a 3:2 painting of the place used on the lesson's title card.
7. **The lesson video.** Make and publish it with the `lesson-video` skill. Then add `"<lessonId>": "<python module>"` to `SRC` in `src/lib/tutor.ts`, so the tutor can read the board.
8. **Placement (optional).** Add a question to `PLACEMENT` in `content/course.ts` so fast-track learners can skip the region.
9. **Check it.** Run `pnpm exec tsc --noEmit` and `pnpm lint`, then walk the region on the phone layout: map, video, quiz, boss, map again.

A region whose video isn't published yet still shows on the map, with its button reading "Video still rendering". The app handles a missing manifest.

## Add or change a lesson's learning content

**Quiz questions** (`quiz`, 4 per region):

```ts
{ id: "v3", q: "Why use the angle instead of the distance?", options: [...], answer: 1,
  explain: "One line on why.", concept: "cosine", ch: "Similarity is an angle", speaker?: "barnaby" }
```

- `ch` must exactly match a section title in the video. It powers the "rewatch this moment" clip.
- `speaker` makes a classmate ask the question.
- Vary the position of the right answer. Today almost every question uses `answer: 1`, which is a known problem.

**Cards** (`cards`, about 4 per region) become fog creatures after the lesson.

- Write `front` as a real question someone could answer from memory, not a bare term.
- Keep `back` to one or two sentences.
- `ch` links the card to its clip.

**Boss** (`boss.questions`, 3 today, passing at 2):

- Make them harder than the quiz.
- Write each as a scenario or a misconception to catch, not a definition.

**Lesson script.** Edit the lesson's `.py` file, re-render and publish it (see `lesson-video`). Changed lines cost voice credits; unchanged lines are cached.

## Characters, voices, music and story

- **Cast** is defined in `src/lib/cast.ts` (app) and `VOICES`, `NAMES`, `COLORS` in `lessons/_src/wb.py` (videos). Keep the two in step.

  | Character | Role | Personality |
  |---|---|---|
  | Old Quill | Guide | Warm, a little dry |
  | Pip | Newcomer | Asks plain questions |
  | Lyra | Mathlete | Wants precision |
  | Brom | Builder | Practical |
  | Kestrel | Skeptic | Doubts everything |
  | Barnaby | Hype merchant | Confidently wrong, kindly corrected |

  Voices are Deepgram Aura-2 models. Each character has a different one.

- **Portraits.** For videos, portraits go in `lessons/_src/portraits/<who>.png`: a whiteboard-sketch style generated from `art/cast.json` by `art/gen_wb_cast.py`. For the app, they go in `public/art/cast/<who>.webp` and `<who>-face.webp`.
- **Music.** Music is generated live in the browser by `src/lib/client/music.ts`, with no files. Add a mood to `MOODS` and map a route to it in `src/components/Music.tsx`.
- **Sound effects.** Sound effects are synthesized in `src/lib/client/sfx.ts`.
- **Story.** The prologue and finale are in `STORY` in `content/course.ts`; each region has an intro and outro. The larger story is in `design/plan-v2.md` section 5. It covers the Lantern Country, why there is fog, Quill's secret, the cast arcs, and the 7 realms and 28 regions. Its 13 decisions still need Giri's approval, so don't write canon from it until they're approved.

## Art

All art is generated with `tools/img.py` (OpenAI `gpt-image-2`, about $0.20 per high-quality image), in one shared style. Copy the `STYLE` string from `art/gen_bosses.sh` or `art/gen_creatures.sh` and only change the subject.

```bash
python3 tools/img.py art/bosses/marsh.png "Old Surefoot: a tall heron ... <STYLE>" 1024x1024 high
```

Convert full-size PNGs to what the app ships (640px webp, plus a 96px face crop for small icons). Any Python with Pillow works:

```python
from PIL import Image
im = Image.open("art/bosses/marsh.png").convert("RGB")
im.resize((640, 640), Image.LANCZOS).save("public/art/bosses/marsh.webp", quality=82)
```

**Art rules:**

- Use original designs, and nothing that resembles an existing film, book or game character.
- Keep it family-friendly, with no text in images.
- Use a dark background with lantern light.
- Keep the source PNG in `art/` and commit the script line that made it, so anyone can regenerate it.

**Design decisions.** In Claude Code sessions on this project, design and story decisions go to the Fable model and building goes to Opus. Write new screens to match `design/ui-spec.md`.

## Collaborating

- **Branches.** Branch from `main` and open a pull request. Keep a pull request to one region, one lesson or one feature.
- **Keys** are shared privately by the project owner. Never commit `.env*` (only `.env.example`), and never paste keys into code, issues or chat. The app reads keys at runtime only and never logs them.
- **Before a pull request**, run `pnpm exec tsc --noEmit` and `pnpm lint`, then attach phone and desktop screenshots of anything visual. To take them:

  ```bash
  BASE=http://localhost:3000 node tools/shoot.mjs / map.png phone
  ```

- **Testing tools.** Playwright tools sign in with the local test login:
  - `tools/e2e.mjs` runs a full lesson, quiz and boss.
  - `tools/journey.mjs` covers map progress and creatures. It first seeds a part-way journey through `POST /api/dev/seed?cleared=N`, which only works locally for the dev user.
  - `tools/tutortest.mjs` asks the tutor at a timestamp.
- **Commit what others need to reproduce your work.** That means the lesson `.py`, published `.mp4`, `.vtt` and `.json`, art PNGs and webps, and generation scripts. Don't commit caches: `lessons/_src/media`, `lessons/_src/audio`, `lessons/out` and `data/`.
- **Two people on one lesson** is hard to merge, because the `.py` is one file and the video is binary. Split work by region.

## Keeping costs down

| Thing | Rough cost | How to keep it low |
|---|---|---|
| Lesson voice (Deepgram) | ~$0.08 per 3 minute lesson | Audio is cached by text: only changed lines cost. Draft at `-ql`. |
| Image generation | ~$0.20 per image | Iterate on the prompt with `medium` quality and 1024px, and use `high` only for the final. Reuse the `STYLE` strings. |
| Tutor (Opus) | Cents per question | The system prompt and board source are prompt-cached. Test with `tools/tutortest.mjs` rather than by hand. |
| Claude Code time | The biggest cost | Point Claude at this skill and `lesson-video` first. Give it one region or one file at a time, and the example to copy (`l2_gradient.py`, an existing `REGIONS` entry). |

## Known gaps

- Errand Road scoring trusts the browser for which revision answers were right. That's fine locally; move the check to the server before opening the app to the public.

- Region data is spread across 5 places: `content/course.ts`, `POS` and `BLURB` in the map page, `ORDER` in `MapLayer.tsx`, `REGION_COLOR` in `Creature.tsx`, and `SRC` in `tutor.ts`. Moving them all into `content/course.ts` would make adding a region a one-file change.
- The map is one painting with 7 fixed spots. More regions need a new painting, or the realm and world maps from `design/plan-v2.md` section 6.
- The prompts used for `public/art/map.webp` and the lesson vignettes weren't saved. Write any new ones into a script under `art/`.
