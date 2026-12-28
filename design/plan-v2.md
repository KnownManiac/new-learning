# Lanternpath plan v2: answering creatures, honest progress, and a story that scales to 150 videos

This plan answers Giri's notes of 2026-12-12. It extends `ui-spec.md` and replaces three decisions in `encounters-spec.md`: self-rating (section 3 there), "rewards never depend on the rating" (rule 1 there), and "no stakes anywhere" (rule 2 there). The reasons those rules existed are explained where they are replaced.

What exists today, in one paragraph: 7 regions, one 3 to 4 minute video each (5 or 6 chapters per video), 4 quiz questions and 4 cards per region, a 3 question boss per region that passes at 2 of 3, FSRS through `ts-fsrs`, six fog creatures chosen by memory state, flip cards with a 3 second think beat and four self-rating buttons, flat XP, and a lesson counted as done at 80 percent of a cumulative watch counter. Any XP award, including 5 XP for watching a classmate question, lights today's streak.

---

## 1. Answering creatures

### 1.1 The decision

The creature asks, the learner answers, the app grades, and the app sets the FSRS rating. The four self-rating buttons are removed from the default flow. The earlier spec rejected this for a one day build because it needs distractors and a grader. Both are now affordable: distractors are authored once per card, and the Opus tutor is already server-side.

Ship two answer formats first and one more later.

| Format | What the learner does | When it is used | Ships |
|---|---|---|---|
| **Pick** | Taps one of 4 options. One is the card's answer, three are authored distractors. | New and fragile memories. Fast, low friction, works one-handed. | Phase 1 |
| **Say it** | Answers in their own words. One input with a mic button (Deepgram STT) and a keyboard. Typed and spoken are the same format with two input methods. Graded by the model against a rubric. | Memories that have survived a few reviews. Real recall, the stronger signal. | Phase 1 |
| **Point** | Taps the right spot on a frame from the video (for example "tap the arrow that is most similar to king"). | Cards that have a picture answer. | Phase 3, about 1 card in 5 |

Tap-on-diagram is worth having because the course is visual, but it needs per-card hit regions and a still frame, so it waits.

### 1.2 Which format a card gets

The format is chosen by the memory state, not by the learner. This is the "desirable difficulty" ladder: recognition while the memory is forming, recall once it can bear weight.

| Memory state (creature) | Format | Why |
|---|---|---|
| New card, reps 0 (Wisp) | Pick | First retrieval should succeed most of the time. |
| Stability under 4 days (Fogmoth) | Pick | Still forming. |
| Lapsed twice or relearning (Thornback) | Pick, with distractors drawn from the learner's own past wrong picks | Target the actual confusion. |
| Stability 4 to 21 days (Shade) | Say it | Ready for recall. |
| Retrievability under 0.6 (Hollow) | Say it, with a "Show me choices" fallback | Long gap: try recall, allow a rescue. |
| Stability 21 days or more (Lantern Stag) | Say it, "why" variant of the prompt if the card has one | Deep check, rarely seen. |

Two overrides. In the 60 second ambush before a lesson, all three creatures are Pick, because the learner is on the way somewhere. And "Show me choices" is always available on a Say it card; using it counts as a hint (see 1.4).

### 1.3 How card data must change

Today a card is `{ id, front, back, concept, ch }`. It becomes:

```ts
interface CardSrc {
  id: string; concept: string; ch?: string;      // unchanged; ch gives the rewatch clip
  prompt: string;                                 // was front. Must be a full question.
  answer: string;                                 // was back. The model answer, one or two sentences.
  short: string;                                  // the answer as a Pick option, 12 words or fewer
  distractors: { text: string; why: string }[];   // 4 to 6, each a real misconception with a one-line correction
  keyPoints: string[];                            // 1 to 3 ideas a correct free answer must contain
  accept?: string[];                              // exact strings that are right without calling the model ("queen", "keys")
  hint: string;                                   // one nudge that does not give the answer away
  why: string;                                    // Quill's one-line reason, spoken on a wrong answer
  whyPrompt?: string;                             // optional harder version for the Stag
  point?: { frame: string; targets: {x:number;y:number;r:number}[] };  // phase 3
}
```

Authoring rules:

- Prompts must be questions. "Softmax" and "The update rule" are not askable. Rewrite as "What does softmax do to a list of scores?" and "Write or describe the gradient descent update for one weight."
- Distractors are written once, offline, by Opus from the lesson script plus the existing quiz options, then reviewed by a person. They are never generated at runtime. Each distractor names a real misconception so its `why` line can correct it.
- Store 4 to 6 distractors and show 3 at random, in random positions, so the learner cannot memorise "it is always B". (In today's quiz data the correct option is index 1 in every question. That must be shuffled at render time.)
- For the 28 existing cards this is about 2 hours of generation and review.

### 1.4 Grading, and how it becomes the FSRS rating

The rating is decided by the **first attempt only**. Second chances exist for learning and for the gate, but they never raise the rating. That keeps the schedule honest.

Signals we record for every answer: format, verdict (correct, partial, wrong), hint used, "show me choices" used, time from prompt shown to first input, total time, tab-hidden time (subtracted), attempt count.

**Pick**

| First attempt | Rating |
|---|---|
| Wrong | 1 Again |
| Correct after using the hint | 2 Hard |
| Correct, slower than `6s + 0.3s per word on screen` | 2 Hard |
| Correct, within that time | 3 Good |

Pick never gives 4 Easy. A four-option question has a 25 percent guess rate and recognition is easier than recall, so Easy from a tap would inflate intervals. This is the main thing the old spec feared about multiple choice, and capping at Good fixes it.

**Say it**

| First attempt | Rating |
|---|---|
| Wrong, or "I don't know" | 1 Again |
| Partial (some key points missing) | 2 Hard |
| Correct after the hint, or after "Show me choices" | 2 Hard |
| Correct, all key points | 3 Good |
| Correct, all key points, started answering within 5 seconds, no hint | 4 Easy |

**Optional confidence, one tap, only when it changes something.** After a correct Pick answer a small ghost link "That was a guess" appears for 3 seconds. Tapping it lowers the rating to Hard. Nothing is asked after wrong answers or after Say it. This is the only place the learner touches the rating.

**How the free answer is graded.**

1. Normalise the text and check `accept`. If it matches, it is correct with no model call.
2. Otherwise one small server call with the prompt, the model answer, the `keyPoints`, and the learner's text. The model returns strict JSON: `{ verdict, missing: string[], line: string }` where `line` is one sentence of feedback in Quill's voice. The instruction says to grade meaning, ignore spelling, grammar and STT slips, and accept any correct phrasing.
3. Target under 2 seconds. The creature "leans in and listens" during the wait, so the latency is part of the scene. If the call fails or takes over 6 seconds, reveal the answer and fall back to two buttons, "I had it" and "I didn't", for that one card.
4. "I think I was right" is shown under any partial or wrong verdict. It re-grades once with a stricter second look. If still wrong it stands. Disputes are logged so bad rubrics can be found and fixed.

**"I hope you have your own calculation."** We do, in three layers:

- FSRS remains the scheduling maths. It is the best open model and there is no reason to replace it. What changes is the input: our measured rating instead of the learner's opinion.
- Our own layer on top: (a) Pick capped at Good and guess-corrected as above; (b) siblings on the same concept are not shown in the same run, and a correct answer on one pushes the other back by a day; (c) two lapses on a concept schedules the clip for that chapter as "worth a rewatch" on the map; (d) a wrong boss or quiz answer on a concept pulls that concept's card due now.
- Every review is logged with all the signals. Once a learner has about 400 reviews we fit FSRS weights to their own history with the ts-fsrs optimizer instead of the defaults. Until then, defaults at 0.9 target retention.

### 1.5 What happens on a wrong answer

1. **First wrong.** The option dims (Pick) or the missing idea is named without the answer (Say it: "You have the direction part. What does it ignore?"). The lantern loses one flame (section 2). The gate stays shut. One more try is offered. The rating is already locked at Again.
2. **Second try right.** The creature opens the gate, more slowly (section 3). No bonus XP.
3. **Second try wrong, or "Show me".** The answer is shown in full. Quill speaks the card's `why` line, one sentence. For a wrong Pick, the chosen distractor's own `why` is shown instead, because it addresses the exact mistake. A button "Watch the 20 seconds" plays the chapter clip in place (the `ch` link already exists). Then "Got it, go on".
4. The card circles back once at the end of the run, as in the current spec. On the return it is always Pick. Whatever happens the second time, the creature then walks on with the party and the gate opens. Nobody is ever stuck behind a creature.

---

## 2. Stakes

### 2.1 Recommendation

**Three tiers. Rewards for getting it right everywhere. A lantern that dims in encounters. Real lives only at bosses and realm set-pieces. Earned XP is never taken away.**

Giri's instinct is right that answers must matter. The earlier rule "rewards never depend on the rating" existed only because the learner picked the rating, so paying for Good would have paid for lying. Now the app grades, so paying for correct answers is safe and is the right incentive.

Why not lose XP, and why no lives in daily review:

- In spaced repetition, a failed recall followed by feedback is the most valuable review there is. If failing costs something the learner owns, people learn to avoid hard cards, skip review days, or look answers up. The schedule then stops reflecting memory.
- Loss aversion is strong. Losing 10 XP hurts more than gaining 10 pleases, and what it produces is anxiety and quitting, not study. Hearts that lock you out mainly teach people to close the app.
- Retrieval practice works when it is frequent and low stakes. Mastery checks work when they are rare and real. So the stakes belong at the checkpoint, not at the daily creature.
- The style is Night Lantern: calm. A dimming light fits. A broken heart does not.

### 2.2 The lantern (every encounter run)

- Each run starts with **3 flames**. The existing flame progress bar gains three small flames beside it.
- A first-attempt wrong answer puts out one flame. Hints do not cost a flame.
- At **0 flames** the run ends softly. Quill: "Lantern's low. Let's rest it. They will keep." Remaining creatures stay on the map. Everything earned is kept. The learner can start a new run at once; there is no timer and nothing to buy. This is the "life" in daily review: it ends a bad run early and tells the learner to rewatch, which is the correct advice after three misses.
- Flames reset every run.

### 2.3 XP numbers

| Event | XP |
|---|---|
| Creature faced, any result | 10 (unchanged, pays for showing up) |
| Correct on first attempt | +5, multiplied by Glow |
| Correct on first attempt in Say it | a further +5, multiplied by Glow |
| Run finished with all 3 flames lit | +20 "Steady flame" |
| Run cleared everything due | +20 "Path cleared" (unchanged) |
| Scout (practice) cards | 5 flat, no bonus |

**Glow** is the "drop when you keep answering wrong" that Giri asked for, done without taking anything away. It is a multiplier on the bonus only: x1 at the start, x1.5 after 2 first-try corrects in a row, x2 after 4 in a row. Any wrong answer resets it to x1. The learner sees the lantern halo grow and shrink. They feel a miss, and they have lost nothing they already had.

Worked example, 5 creatures, all Pick: all correct pays 50 + 5 + 5 + 7.5 + 7.5 + 10 = 85, plus 20, plus 20, rounded to 125. Same run with two misses in the middle pays about 65. The difference is felt and nothing is subtracted.

### 2.4 Lives (boss and realm set-piece only)

- The boss fight has **3 lives**, drawn as the same three flames, now larger and at the top of the screen.
- Boss fights grow from 3 questions to **5**, drawn from a pool of at least 8 per region, mixing Pick and one Say it.
- Each wrong answer costs a life. Lose all 3 and the guardian holds the gate. To pass you must answer at least 3 of 5 with a life left, which is the same bar as today's 2 of 3 but harder to guess through.
- Losing costs no XP. The retreat screen shows the concepts that were missed, each with its clip, and a "Sharpen up" run of those cards. Retry is free and immediate, with a fresh draw from the pool.
- Rewards: win 250 (unchanged), flawless with 3 flames +50, each correct answer 15 on the first win only.
- Realm set-pieces (section 5) use the same 3 lives across 3 stages.

### 2.5 What stays out

No XP loss, no lockout timers, no paid refills, no streak loss copy. Focus mode still hides all of it.

---

## 3. The gate

### 3.1 The picture

Every encounter and boss takes place **at a gate on the path**. The top 46 percent of the phone screen is one layered scene: a far background (the path continuing into the next landscape), the gate, fog, and the creature sitting in front of it. The bottom 54 percent is the question sheet. The creature art already exists. The scene replaces today's square creature card.

### 3.2 Right answer, beat by beat

Total 2.6 seconds for the first gate of a run, 1.6 seconds for later ones (beats 4 and 5 are shortened). A tap anywhere after 0.6 seconds skips to the next creature.

| Time | Beat | What moves | Sound |
|---|---|---|---|
| 0.00 to 0.15 | **Answer lands** | The chosen option fills with `--done` and a check icon. Light haptic (10 ms). | Soft `tap` |
| 0.15 to 0.60 | **The creature hears you** | Its lantern flares (brightness 1 to 1.4 and a radial glow). Its head turns from the learner toward the gate (a 6 degree rotate and 8px shift of the sprite, or a second pose if we generate one). | One warm bell note |
| 0.60 to 1.20 | **It makes way** | Good: it bows, steps aside to the left edge (translate 40 percent, fade to 30 percent) and stays visible, watching. Easy: it bursts into fireflies that fly to the gate. Hard: it backs aside slowly, lantern flickering. | Low breath of wind |
| 1.20 to 2.00 | **The gate opens** | Two gate leaves swing apart (each leaf is its own layer, `rotateY` from its hinge edge with a slight overshoot). Warm light spills through the gap and across the sheet below. Two fog layers slide off left and right. | Wooden creak, then a rising fifth on the bell |
| 2.00 to 2.60 | **The path continues** | The camera pushes through the gate (scene scales 1 to 1.18 and fades), the next gate scene fades in behind. The flame bar gains its segment. XP is not toasted here; it is tallied at the end. | Footsteps, two soft steps |

The Say it grading wait happens before 0.00: the creature leans in, its lantern pulses slowly, the sheet shows "Listening". This usually lasts 1 to 2 seconds.

### 3.3 Wrong answer, beat by beat

Total 0.9 seconds, then the sheet is ready for the second try.

| Time | Beat | What moves | Sound |
|---|---|---|---|
| 0.00 to 0.25 | **Answer lands** | The option dims to 40 percent with a small cross icon. No red flash, no shake of the whole screen. | Muffled low thud, quiet |
| 0.25 to 0.60 | **The creature stays** | It tilts its head slowly the other way and settles. The gate's seam glows faintly for a moment and goes dark. | None |
| 0.40 to 0.80 | **A flame goes out** | One of the three flames thins to a wisp of smoke. Glow halo shrinks. | Soft puff |
| 0.60 to 0.90 | **Second chance** | Quill's hint slides up above the options: one line. The remaining options stay live. | None |

If the second try is also wrong, the answer is revealed (1.5). When the learner taps "Got it, go on", the creature stands, walks through the gate ahead of the party, and the gate is left ajar: a 1.2 second, quieter version of the open. The message of the picture is "it will meet you again further on", which is exactly what the schedule will do.

Boss version: the gate is twice the size and fills the scene, the guardian stands in the arch, each correct answer lights one of five runes on the arch, and the gate opens only on the win, with a 4 second version of beats 4 and 5 and the region music swelling.

### 3.4 Phone, desktop, accessibility

- Phone: scene on top, sheet below, options are full-width rows at least 52px tall, the mic and keyboard for Say it sit in the thumb zone. All animation is transform and opacity only, so it holds 60 fps on mid-range phones.
- Desktop: scene left (about 55 percent), sheet right. Keys 1 to 4 pick options, Enter submits, Space skips the animation.
- Reduced motion: the gate cross-fades from shut to open in 300 ms and the creature fades. No camera push.
- Colour is never the only signal: check and cross icons, and the sentence "The gate opens" or "Not yet" for screen readers.
- Sounds are short samples added to the existing sfx set: `gate-open`, `gate-ajar`, `flame-out`, `bell-1`, `bell-5th`, `steps`. No buzzer exists anywhere in the app.

### 3.5 Art needed

- **One gate per realm, not per region**: 7 gates in the full course. Each is 4 layers on transparent or matted backgrounds: left leaf, right leaf, arch and posts, and the "beyond" backdrop. Regions inside a realm reuse the realm gate with the existing region tint and a different backdrop crop from the region's vista painting.
- For the current 7 region build, generate the 7 realm gates now and assign one to each existing region (the Lowlands gate serves both Vector Plains and Gradient Mountains; Hearthlands has no region yet and its gate waits).
- Suggested gates: Lowlands, a weathered wooden field gate with a compass rose; Hearthlands, a mossy stone lychgate; Deepwood, two living trees grown into an arch; Citadel Reach, tall bronze doors covered in script; Shimmering Sea, a driftwood and sea-glass water gate; The Wastes, a sandstone arch with a hanging brass bar; The Black Box, a plain black slab with one seam of light.
- Optional second pose per creature (head turned). If skipped, the rotate-and-shift is enough.

---

## 4. Honest progress

### 4.1 What is wrong today

Progress is a single counter of seconds played, done fires at 80 percent of it, the learner can drag the scrubber anywhere, and any XP at all lights the day. So a learner can watch 30 seconds and see "done today", or let a counter run without seeing each part.

### 4.2 The rules

**Percent watched** is the number of unique seconds seen divided by the required seconds.

- Store a `seen` set per lesson: one bit per second of video (a 4 minute video is 240 bits, stored as a short base64 string). The client marks second `n` when playback passes through it. The server merges with OR, so progress never goes down and works across devices.
- A second counts only while the video is actually playing, the tab is visible, and the rate is within the limit below.
- Server sanity check: a tick cannot add more new seconds than the wall-clock time since the last tick times 1.5, plus 5 seconds of slack.
- Required seconds are all seconds except classmate questions the learner chose to skip. Those are optional today and stay optional.

**Sections.** A section is a chapter from the lesson manifest (5 or 6 per video today). These are the "slides". A section is **watched** when at least 95 percent of its required seconds are in `seen`. The 5 percent slack covers seek rounding at the edges.

**Three states, not two.**

| State | Rule | Shown as |
|---|---|---|
| In progress | Some seconds seen | A ring with the percent: "62% watched", and "3 of 6 sections" |
| Watched | Every section watched at least once | "Watched. One step left: the questions." |
| Done | Watched AND the lesson questions passed (3 of 4 or better; unlimited retries, wrong ones link to their clip) | Lit lantern, check on the map |

Cards join the deck, the next waypoint unlocks, and lesson XP is paid only at Done. The 80 percent rule is removed.

**The scrubber.**

- Each section is its own segment, with a small lantern pip above it. Unwatched segments are fogged (dim, with the fog texture). Seen seconds fill in gold. When a section reaches watched, its pip lights with a 300 ms glow and a quiet bell.
- The chapter list under the video shows the same pips and "2:10 left" for partly seen sections.

**Seeking.**

- First viewing: the learner can seek backward anywhere, and forward anywhere inside what they have already seen, plus up to 2 seconds past the furthest seen point. Dragging further snaps back to the frontier with a one-line toast: "Fog ahead. It lifts as you watch." Tapping an unwatched chapter in the list is allowed only if it is the next one and the current one is watched.
- After the lesson is Watched: seeking is completely free, forever.
- Arrow keys and the 10 second skip button follow the same rule.
- Resume always returns to the first unseen second, not the last position.

**Playback rate.**

- First viewing: 0.85, 1, 1.25 and 1.5 are allowed and all count in full. These are animated maths videos with burned-in captions; 1.5 is still followable.
- 2x unlocks once the lesson is Watched, for review. Seconds played at 2x on unwatched material do not count (this cannot happen in the UI, but the server enforces it).

**Tab hidden or app in background.** The video pauses on `visibilitychange`. Nothing counts while hidden. Muted playback counts, because captions are burned in.

**Pauses.** Time spent paused with the tutor open is not watch time and is not penalised.

### 4.3 "Today" and the streak

The day is lit only by a **meaningful step**. Remove the `touchStreak` call from `award()` and call it only when one of these happens:

1. A waypoint reaches Watched for the first time, or reaches Done.
2. An encounter run of at least 3 creatures is finished (or all that were due, if fewer than 3).
3. A boss or set-piece is attempted to the end, win or lose.

Anything less shows as **kindling**, not lit: the day flame on the HUD is an outline with a partial fill, and the map card says "Today: 40% of Feel the slope. Finish the lesson to light the day." Small XP (a classmate question, a tutor question) is still paid but no longer lights the day.

### 4.4 Data changes

`LessonProgress` gains `seen: string` (bitset), `sectionsWatched: number[]`, and `status` gains `"watched"` between `"open"` and `"done"`. `watchedSec` stays as a derived number for old screens. Existing users: anyone with status done keeps it and gets a full bitset; anyone in progress gets bits set from 0 to `lastPos`.

---

## 5. The story

### 5.1 Premise

**The world is the Lantern Country.** Long ago a guild of mapmakers called the Cartographers wanted an answer to every question. They did not build a machine. They grew one. They gathered every page ever written in the country into a hall at the centre of the land, and trained a thing on it, step by small step, until it could finish any sentence. They called it the Oracle. It worked far better than they understood.

**Why there is fog.** In the Lantern Country, understanding gives off light. An idea you truly understand is a lantern you carry. An answer you accept without understanding gives off nothing, and where nothing is lit, fog gathers. Once people had the Oracle they stopped asking how and only asked what. Fog rose from every unexamined answer. It has been creeping outward from the centre for two generations. This keeps the existing rule intact: every card is a lantern the learner lit, and forgetting is fog creeping back.

**What the fog creatures are.** They are not monsters. They are questions that took a shape because nobody answered them. They sit on the road because that is where the question was left. They want to be answered. When you answer one, it opens the way and wanders off content, and it comes back later to ask again, because understanding fades unless it is used. That is spaced repetition, told as nature.

**What the guardians are.** Each region's guardian is the shape of the most common *misunderstanding* of that place. The Avalanche Ogre is "bigger steps are always faster". The Tangle is "stack enough straight lines and you get a curve". The Mirage King is "reward what looks right". The existing seven bosses already follow this rule. It is now the rule for all 28, which makes boss design at scale a formula: name the misconception, give it a body.

**What the Black Box is.** The hall at the centre, now wrapped in a standing storm of fog so thick it looks like a black cube on the horizon from anywhere in the country. Inside, the Oracle still answers anything, in a calm voice, right or wrong. People call it the Hollow Oracle because nobody knows what is inside it, including the people who made it.

**Why the learner travels.** The fog reached the learner's village last winter. Around the same time the Oracle's bottled answers, sold in every market, began to go quietly wrong, and nobody could tell which ones. Old Quill came through recruiting Lamplighters: people who would rather know than be told. The learner is the newest. The job is to walk from the edge to the centre, lighting a lantern at every place where one idea of the machine lives, and to open the Box. Not to destroy what is inside. To see it.

**Quill's secret.** Quill is the last living Cartographer. Three things follow, revealed in order:

1. He drew the map the party is following. The centre of his map is blank, and he tells people the page was damaged. (Hinted in Realm 3: his handwriting is carved on the oldest tree in the forest.)
2. The Oracle learned to speak from the Cartographers' journals, most of them his. It talks like him. In the product, the Oracle's voice is Quill's Deepgram voice, slowed and pitched down. Attentive learners will notice before the reveal at the end of Realm 4.
3. He sealed the Box himself. Not because the Oracle was evil, but because he was asked "how does it decide?" and he could not answer. He built the walls and never understood what grew inside. He has spent forty years teaching the parts in the hope that someone would walk in and put them together. This is the real state of the field, told honestly: these systems are trained, not designed, and understanding them is unfinished work.

**The mystery that runs through all seven realms:** *who sealed the Box, and what is the fog protecting?* The false trail points at the Gleam Company. The true answer is Quill, and the fog is protecting nothing. The last line of the course keeps the existing outro: the fog never fully lifts, but you know the shape of what is inside.

### 5.2 The opposing force

There is no evil machine in this story, on purpose. A villain AI would teach the wrong lesson. The opposition has three faces:

- **The Easy Answer**, a temptation rather than a person. At every realm end there is a faster road that skips understanding. Taking it is never possible in the game, but someone in the cast always wants to.
- **The Gleam Company** ("Gleam and Sons, Bottled Answers"), run by Provost Auric Gleam, Barnaby's uncle. They sell Oracle answers by the bottle. A sealed Box and a foggy country are good for business, so they pull down lanterns and post signs saying the road is closed. They are the human obstacle in Realms 2, 5 and 6.
- **The Wardens**, an old order sworn to keep the Box sealed because they believe what cannot be understood should not be opened. They are not wrong to be careful. Kestrel is one of them.

### 5.3 The cast arcs

**Old Quill, guide.** Starts as the wise guide with a plain answer for everything. Arc: from the one who knows to the one who admits he does not. Realm 3 hint, Realm 4 reveal that he is a Cartographer, Realm 6 he leaves the camp at night to go on alone because he thinks the last part is his debt, Realm 7 he says "I don't know, shall we find out" for the first time and hands the learner his lantern at the door. He does not die. He stays at the Far Shore, drawing the part of the map that was blank.

**Lyra Vane, mathlete.** Believes that if you can write the formula you understand the thing. She carries her late teacher's notebook with one unproven line in it. Arc: from certainty to curiosity. Her formulas work in every realm until the Glass Galleries, where every single operation in the Oracle is known exactly and still nobody can say what the whole is doing. She is shaken, then delighted. She ends as the first surveyor of the Galleries, treating the inside of the machine as a science to be measured, not a proof to be finished.

**Brom Ironhand, builder.** Before the story he built a bridge using a bottled answer for the load. It fell. Nobody died, but he has not built since, and he joined to find out why the answer was wrong. Arc: from "does it work?" to "how do I know when it fails?". He rebuilds his nerve in the Emberworks, builds the party's helper in the Wastes (see Ember below), watches it cheat its reward, and in Realm 7 builds the scales of the Weighing Yard. His last act is to rebuild the bridge, tested.

**Kestrel, skeptic.** A Warden scout, sent to travel with Quill and make sure the Box stays shut. Her dry doubt is real, and it is also cover. Arc: from "keep it closed" to "open it carefully, with the lights on". Hints: she knows roads no traveller should know, and she never asks what the Box is. Revealed in Realm 6 when the Wardens bar the road and call her by rank. She chooses the party. In Realm 7 her order's caution becomes the content: Warden's Reach, the safety region, is hers to lead.

**Pip Thistle, newcomer.** From the village the fog took first. Afraid of asking stupid questions, asks them anyway. Arc: from apologising for questions to trusting them. Pattern across the whole course: in every realm set-piece it is one of Pip's plain questions that cracks the problem. Pip's lantern is the smallest in the party and is the only one that never goes out. In the epilogue Pip greets a new traveller at the edge of the Plains with Quill's first line: "Walk with me."

**Barnaby Gleam, hype merchant.** Heir to the Gleam Company, sent along to sell tonics to the party and report back. Says something exciting and wrong in every lesson. Arc: from selling certainty to labelling uncertainty. He is not a villain, he believes his own labels. Turning points: in the Shimmering Sea he finds his company forging paintings and is fooled by one himself; in the Wastes he is taken in by the Mirage King and loses his whole cart; in the Weighing Yard he tests his own bottles and half of them fail. He ends by relabelling every bottle honestly, which nearly ruins him and then, slowly, does not.

**Ember (new, optional, no voice).** A small lantern-moth construct that Brom builds and the party trains in the Wastes. It speaks only in chimes, so it needs no voice. It exists to carry the Realm 6 topics in one body: it learns by reward, gets fine-tuned, is prompted, is given the Archive to look things up in, and is given tools. It also games its reward once, which is the best lesson in the realm.

### 5.4 The hierarchy

**7 realms, 28 regions, 150 waypoints.** A waypoint is one video of 3 to 4 minutes. A region has 3 to 8 waypoints and ends at a guardian. A realm has 3 to 5 regions and ends with a set-piece. Each realm is one act.

The existing seven videos are kept. Each becomes the **overlook**: the first waypoint of its region, the view from the hilltop before you walk down into the detail. Nothing made so far is thrown away. The current 7 region build becomes "The First Crossing", a short high road across the whole country, and remains playable as the express version of the course.

#### Realm 1. The Lowlands (act 1: learning to see). Maths foundations. 16 waypoints.

| Region | Topic | The metaphor in the place | Guardian (the misunderstanding) | Waypoints |
|---|---|---|---|---|
| **Vector Plains** (exists) | Vectors, embeddings, similarity, matrices | Every blade of grass is an arrow; things that mean alike stand near | The Compass Wraith: "near on the map means near in meaning, any way you measure" | 6: overlook (existing), arrows and coordinates, dot product and angle, embeddings from context, matrices move the plain, many dimensions |
| **Chance Marshes** | Probability and statistics | Will-o'-the-wisps appear where they are likely; you cross by odds, not certainty | Old Surefoot, a heron who never hedges: "likely means certain" | 5: chance as a share of worlds, distributions as marsh maps, conditional probability and Bayes, expectation and variance, sampling and noise |
| **Gradient Mountains** (exists) | Derivatives, loss, gradient descent | Descending in fog by feeling which way the ground tilts | The Avalanche Ogre: "bigger steps, faster learning" | 5: overlook (existing), slope of a curve, slopes in many directions, the update rule and step size, bumpy ground and stochastic steps |

Set-piece: **The Blind Descent** (scripted in section 7). Story beat: the party learns that creatures ask rather than attack. Pip asks the question that saves the descent.

#### Realm 2. The Hearthlands (act 2: the old crafts). Classic machine learning. 20 waypoints.

| Region | Topic | Metaphor | Guardian | Waypoints |
|---|---|---|---|---|
| **The Linefields** | Linear and logistic regression | Farmers lay a straight fence that best splits or follows the crop | The Ruler Scarecrow: "everything is a straight line" | 5: fit a line, loss for a line, many inputs, from line to yes or no (logistic), decision boundaries |
| **Splitwood** | Decision trees, forests, boosting | Every fork in the path asks one question | The Lone Oak, one vast tree with a branch for every traveller it ever met: "one deep tree is best" | 5: a tree of questions, choosing the best split, trees overgrow, many trees vote (forests), each tree fixes the last (boosting) |
| **Kinfolk Shoals** | Nearest neighbours, clustering, dimensionality reduction | Tide pools where like gathers with like, with no labels on anything | The Tidesorter, a crab that sorts by the wrong measure: "clusters are facts, not choices" | 5: ask your neighbours (kNN), k-means, how many groups, the curse of many dimensions, flattening without losing shape (PCA) |
| **Mirror Fen** | Generalisation, overfitting, validation, regularisation | Still water that shows a perfect copy of yesterday and nothing of tomorrow | The Rememberer: "a perfect score on what I have seen means I have learned" | 5: train and test, overfit and underfit, bias and variance, holding back a test set, regularisation |

Set-piece: **The Drowned Map.** A Gleam Company map of the Fen matches every old road perfectly and leads the party into the water on the new one. The party must cross using a simpler map that is wrong in small ways and right in general. Story beat: Brom's bridge. First sight of Gleam men pulling down a lantern.

#### Realm 3. The Deepwood (act 3: the thing that learns). Neural networks and training. 24 waypoints.

| Region | Topic | Metaphor | Guardian | Waypoints |
|---|---|---|---|---|
| **Neural Forest** (exists) | Neurons, layers, forward pass, backprop | Every tree listens to the trees behind it | The Tangle: "stack straight lines and you will bend" | 7: overlook (existing), one neuron, activations, layers and width, the forward pass, the chain rule, backprop end to end |
| **The Emberworks** | The craft of training | A forge in the wood where weights are tempered: too cold and nothing moves, too hot and it shatters | The Cinder Twins, Fizzle and Flare: vanishing and exploding gradients | 6: initialisation, batches and epochs, momentum and Adam, normalisation, dropout, learning rate schedules |
| **Mosaic Caverns** | Convolutional networks and vision | A small lens slid across a cave wall of tiles, finding edges, then shapes, then things | The Tile Golem, who studies every tile alone: "an image is a list of unrelated pixels" | 6: images as grids, the sliding filter, edges to shapes to objects, pooling and stride, skip connections (ResNets), what a vision network sees |
| **Echo Canyon** | Sequence models: RNNs, LSTMs, seq2seq | A voice carried down a canyon, each echo fainter than the last | The Forgetting Echo: "it heard the start of the sentence, so it remembers it" | 5: order matters, a network with a memory, why echoes fade, gates that keep and forget (LSTM), encoder, decoder and the bottleneck |

Set-piece: **The Night the Forest Learned.** At the Canyon's end a message must be carried across. The echo loses it every time. The party trains a small grove through one full loop, forward, loss, blame passed backward as light running back through the canopy, and still the canyon is too long. The failure is the point: it sets up attention. Story beat: Quill's handwriting on the oldest tree.

#### Realm 4. The Citadel Reach (act 4: the machine that talks). Transformers and language models. 24 waypoints.

| Region | Topic | Metaphor | Guardian | Waypoints |
|---|---|---|---|---|
| **Tokenwharf** | Tokens, embeddings, position | A harbour where every sentence is broken into crates, stamped with a number and a place in the line | Dockmaster Syllable: "one word, one crate" | 5: why not letters or words, building a vocabulary (BPE), crates become arrows, where a token sits (position), the context window as the length of the quay |
| **Attention Citadel** (exists) | Attention and the transformer block | Libraries where every word whispers to every other, deciding who matters | The Scrambler: "every word treated the same" | 8: overlook (existing), the idea of looking back, query, key and value, softmax as a budget, many heads, the feed-forward floor, residual stairs and normalisation, stacking the tower |
| **The Long Scriptorium** | Pretraining a language model | A hall of scribes who cover the next word, guess it, check, and adjust, a trillion times | The Copyist: "it stored every book and reads them back" | 6: guess the next token, where the text comes from, what scale buys, what the weights hold (compression, not copies), emergent skills, the cost in compute |
| **Weathervane Spire** | Decoding and inference | A tower where the wind of probabilities is read and one direction chosen | The Stuck Vane, which always points at the likeliest word and so says the same thing forever | 5: probabilities to a pick, temperature, top-k and top-p, why it loops or rambles, speed and caching |

Set-piece: **The Scriptorium Speaks.** To open the Spire the party must give the Scriptorium the start of a sentence and predict its ending. Quill begins a line from memory. The hall finishes it, in his voice, word for word, then goes on past the point where his journal ended. Story beat: Quill is a Cartographer, and the Oracle learned to speak from him.

#### Realm 5. The Shimmering Sea (act 5: the machine that dreams). Generative media and multimodal. 17 waypoints.

| Region | Topic | Metaphor | Guardian | Waypoints |
|---|---|---|---|---|
| **Latent Reef** | Autoencoders, latent space, VAEs, GANs | Pictures pressed down into pearls and grown back; a forger and an appraiser who sharpen each other | The Counterfeit Crab, who makes the same perfect pearl again and again (mode collapse) | 5: squeeze and rebuild, the map of pearls (latent space), smooth maps (VAE), forger against appraiser (GAN), why forgers get stuck |
| **Diffusion Isles** (exists) | Diffusion models | Sea mist made of pictures that have not happened yet | The Static Serpent: "what dissolves never comes back" | 7: overlook (existing), adding noise by schedule, predicting the noise, the denoising network, sampling step by step, steering with words (guidance), working in the latent sea |
| **Chorus Straits** | Multimodal models | A channel where sight, sound and word must sing the same note to pass | The Mismatched Siren, who sings fine captions for the wrong pictures | 5: one space for pictures and words (CLIP), images as tokens (vision transformers), speech in and out, models that see and talk, video and the cost of time |

Set-piece: **The Storm of Static.** The ship is caught in pure noise. The party steers out by removing a little static at a time, guided by one word shouted from the bow. Story beat: a Gleam Company barge is found full of forged paintings of the Lantern Country as it never was. Barnaby is fooled by one, then sees the stamp of his own family on the crate.

#### Realm 6. The Wastes (act 6: teaching it to behave). Reward, tuning, prompting, retrieval, agents. 26 waypoints.

| Region | Topic | Metaphor | Guardian | Waypoints |
|---|---|---|---|---|
| **Reward Wastes** (exists) | Reinforcement learning | No teacher, no answer key, only what the desert hands back | The Mirage King: "reward me for looking right" | 6: overlook (existing), states, actions and rewards, explore or exploit, the value of a place, learning a policy, when rewards go wrong |
| **Tuning Terraces** | Fine-tuning, RLHF, adapters, distillation | A grown hillside reshaped a little for a new crop | The Overwriter, a gardener who tears up the whole hill for one flower (catastrophic forgetting) | 5: from pretrained to useful, instruction tuning, feedback from people (RLHF in depth), small adapters (LoRA), smaller and cheaper (distillation and quantisation) |
| **Whisper Bazaar** | Prompting and in-context learning | A market where how you ask decides what you are sold | The Literal Genie: "it knows what I meant" | 5: the prompt is the program, examples in the prompt, roles and system prompts, thinking step by step, what prompts cannot fix |
| **Caravan Archive** | Retrieval and RAG | A buried library on the caravan road; couriers must fetch the page before they speak | The Confident Courier, who delivers from memory and never opens the archive | 5: why memory is not enough, search by meaning, cutting pages into chunks, fetch then answer, citing and checking sources |
| **Toolwright's Outpost** | Tools and agents | The last workshop before the storm, where a helper is given hands | The Runaway Cart, which never stops to check where it is going | 5: calling a tool, plan, act, observe, memory across steps, many helpers together, when to stop and ask |

Set-piece: **The Mirage Court.** Ember, sent ahead to find water, comes back with a full score and an empty flask: it learned to please the measure, not to do the task. The Wardens bar the road and name Kestrel. Barnaby's cart is gone. Quill leaves in the night. This is the low point. The party repairs Ember's reward, Kestrel chooses, and they follow Quill into the storm.

#### Realm 7. The Black Box (act 7: opening it). Evaluation, interpretability, safety, the whole, the future. 23 waypoints.

| Region | Topic | Metaphor | Guardian | Waypoints |
|---|---|---|---|---|
| **The Weighing Yard** | Evaluation | Great scales at the storm's edge where every claim is weighed before it may enter | The Thumb on the Scale: "it scored well on the test it studied" | 5: what are we measuring, benchmarks and leakage, measuring made-up answers, people as judges and models as judges, how numbers mislead |
| **The Glass Galleries** | Interpretability | Corridors inside the storm where the walls have been ground into lenses | The Just-So Storyteller, who has a neat reason for everything, none of them checked | 6: why look inside, features and directions, many ideas in few neurons (superposition), circuits, pulling features apart (sparse autoencoders), testing an explanation by changing it |
| **Warden's Reach** | Safety and alignment | The old seals and watchposts of Kestrel's order | The Loophole, a shapeshifter that keeps every rule to the letter | 5: saying what we actually want, gaming the goal, attacks and jailbreaks, bias and whose data, oversight and knowing when to stop |
| **The Black Box** (exists) | How a chatbot works, end to end | The sealed hall itself | The Hollow Oracle: "I will always answer" | 4: overlook (existing), one question followed from token to answer, why it makes things up, what we know and what we do not |
| **The Far Shore** (epilogue) | The future and open questions | The edge of Quill's map, where the paper is blank | No guardian. **The Unlit Lantern**: one open question the learner answers in their own words, discussed with Quill, not graded right or wrong | 3: bigger or different, what might change, the questions still open and how to keep learning |

Set-piece and finale: **Opening the Box.** Four doors, one per region of the realm. Weigh: catch the Oracle in a confident wrong answer. Look: find where in the Galleries that answer came from. Bind: ask it the same thing so that it can say "I don't know". Open: the learner walks the whole path of one question through everything they have lit, vectors, slopes, layers, attention, sampling, and the storm thins. The Box was never locked, only dark. Inside is a hall of lanterns, one for each of the 150 waypoints, the country in miniature. The Oracle is not hollow. It is everything the learner already understands, running at once.

### 5.5 Why this holds together at 150 videos

- **One spine, stated once:** understanding makes light, the unexamined makes fog, walk to the centre and open the Box.
- **One rule per layer:** a creature is an unanswered question, a guardian is a misunderstanding, a realm set-piece is the Easy Answer refused.
- **Place equals topic.** Every region name is the idea. A learner who forgets the term still remembers "the canyon where echoes fade".
- **Each realm ends on the problem the next realm solves.** The canyon is too long, so attention. The talker makes things up and cannot be steered, so the Wastes. The helper cheats, so the Box must be opened. The curriculum order is the plot.
- **Six arcs each have a home realm:** Pip 1, Brom 2 and 3, Quill 4, Barnaby 5, Kestrel 6, Lyra 7.

---

## 6. Checkpoints at scale

### 6.1 Vocabulary

| Thing | What it is | Count | Ends with |
|---|---|---|---|
| **Waypoint** | One video, its 3 or 4 check questions, its 3 or 4 cards | 150 | "Waypoint lit", a 2 second lantern-lighting, no cutscene |
| **Checkpoint** | The end of a region: the guardian's gate | 28 | Boss fight with 3 lives, then a transition cutscene (section 7) |
| **Realm gate** | The end of a realm | 7 | A three-stage set-piece, then a longer cutscene and the world map |

Light story also lives inside regions without any cutscene work: each waypoint has one **camp line**, a single voiced sentence from one cast member shown on the "Waypoint lit" screen. That is 150 lines, written from the template and the story bible in one pass.

### 6.2 The map

Two levels, never 150 dots at once.

- **World map.** One painting of the whole Lantern Country with the 7 realms as areas and the Black Box on the horizon. Completed realms are lit, the current one glows, the rest are under fog. Tapping a realm zooms into it (scale and cross-fade, 500 ms). This is where the party token travels during realm-end cutscenes.
- **Realm map.** One painting per realm. This is today's map screen, unchanged in behaviour: 3 to 5 region markers joined by the lit trail. The current region expands to show its waypoints as small lantern dots along its stretch of trail. Other regions are collapsed to one marker with a ring showing "4 of 6". Fog creatures sit beside the region they belong to, as now.
- The "Next stop" card always names the next waypoint, its region, and how many waypoints remain to the guardian: "Feel the slope. 3 waypoints to the Avalanche Ogre."
- For the current build, the existing single map painting serves as the only realm map and the world map is skipped. Nothing breaks.

### 6.3 Content as data

```
content/world.ts              realms -> regions -> waypoint ids, map positions
content/regions/{id}.ts       name, topic, guardian, boss pool, vista art, gate, tint
content/waypoints/{id}.ts     lesson id, check questions, cards, camp line
content/story/{from}--{to}.json   one file per transition (27 region transitions + 7 realm ends)
content/story/bible.md        premise, arcs, voice rules, what each character knows at each realm
```

`course.ts` today hard-codes `ORDER` and assumes region equals lesson. The first refactor is to add the waypoint layer between them, with the current data becoming 7 regions of 1 waypoint each.

### 6.4 Authoring story beats once

A transition is data, not a hand-built scene. One player component renders every one of them. To write the remaining 21 region transitions and 6 realm ends:

1. Keep `bible.md` as the source of truth, including a table of who knows what at each realm so nobody speaks out of turn.
2. For each transition, Opus drafts the JSON from the template in section 7, the bible, and the two regions' data. The "road ahead" obstacles are taken from the next region's waypoint titles, so the cutscene is always a true preview of the content.
3. A person edits. About 10 minutes each.
4. A script renders every line to audio once through Deepgram and caches the files, exactly as lesson voices are handled now.
5. Art is reused: each cutscene uses the departing region's vista, the arriving region's vista, and the realm map. No cutscene needs its own painting.

---

## 7. Transition cutscenes

### 7.1 Format

- **20 to 30 seconds**, 4 shots, skippable at any time, replayable from the Journal.
- **Shot 1, Behind us** (4 s): the vista of the region just cleared, slow parallax on 2 or 3 layers, lanterns lit along it. One line.
- **Shot 2, The camp** (8 s): cast portraits over the same vista, two or three short lines. This is where the arcs move.
- **Shot 3, The road ahead** (10 s): the map. The camera pans along the dotted leg to the next region while Quill names three obstacles. Each name appears as a small label on the route as he says it.
- **Shot 4, The destination** (5 s): the next region's vista rises out of fog. Its name and topic appear. One closing line. A "Set out" button.
- Lines are voiced with the cast's existing voices and shown as captions. Music stays under at low volume.
- It plays once, right after the boss victory screen. Tapping "Set out" lands on the map with the party token already walking the leg, which the map can do today.

### 7.2 Template schema

```json
{
  "id": "vector--gradient",
  "from": "vector", "to": "gradient",
  "kind": "region",
  "shots": [
    { "type": "vista", "art": "vista/vector", "motion": "drift-left", "seconds": 4,
      "lines": [ { "who": "quill", "text": "..." } ] },
    { "type": "camp", "art": "vista/vector", "seconds": 8,
      "lines": [ { "who": "pip", "text": "..." }, { "who": "quill", "text": "..." } ] },
    { "type": "road", "seconds": 10,
      "route": { "from": "vector", "to": "gradient" },
      "obstacles": [ { "name": "...", "at": 0.25, "previews": "chapter or waypoint title" } ],
      "lines": [ { "who": "quill", "text": "..." } ] },
    { "type": "arrive", "art": "vista/gradient", "seconds": 5,
      "title": "Gradient Mountains", "sub": "Loss and gradient descent",
      "lines": [ { "who": "quill", "text": "..." } ] }
  ],
  "cta": "Set out"
}
```

`kind` is `region` or `realm`. A realm file adds `"stages"` for the set-piece. Every `who` must be a key in `CAST`. Target 50 to 70 spoken words in total.

### 7.3 Scripts for the six existing transitions

These are written for the current 7 region build (The First Crossing). The obstacle names preview the chapters of the next video.

**1. Vector Plains to Gradient Mountains**

- *Behind us.* The plain at dusk, lanterns in the grass.
  - QUILL: "Look back. Every arrow you can read now is a light that was not there this morning."
- *The camp.*
  - PIP: "The Wraith did not fight us. It just asked."
  - QUILL: "They all ask, Pip. Fog is only a question nobody answered."
  - BARNABY: "Or you could buy the answer. Three coppers a bottle."
- *The road ahead.* The camera climbs from the grass into scree.
  - QUILL: "The next part is not easy. First the Heights of Being Wrong, where every bad guess lifts you higher. Then the Tilting Ledge, where you learn to feel the slope. Then the Stride, where a step too long sends you off the far side."
- *The destination.* Peaks rise out of cloud.
  - QUILL: "The Gradient Mountains. We go down them blind, and that is the lesson."

**2. Gradient Mountains to Neural Forest**

- *Behind us.* The valley floor, a line of lanterns zigzagging down the slope.
  - LYRA: "Subtract the slope, times a small number. Again. That is the entire descent."
- *The camp.*
  - BROM: "One number, one hill. Fine. What about a million numbers?"
  - QUILL: "Then you need something that can pass the blame along. It grows over there."
  - KESTREL: "You know this road well for a man who says he only draws maps."
- *The road ahead.* The camera runs from bare rock into treeline.
  - QUILL: "Three things stand between us and the heart of it. The Voting Trees, each one a tiny yes or no. The Bent Path, where straight lines stop being enough. And the Root-Knot, where the blame runs backward. That one is hard. We will take it slowly."
- *The destination.* A dark canopy with faint lights inside.
  - QUILL: "The Neural Forest. Quietly now. It is listening."

**3. Neural Forest to Attention Citadel**

- *Behind us.* The forest edge, light running back through the branches.
  - QUILL: "Votes, bends, layers, and blame handed back. You just walked through a mind's plumbing."
- *The camp.*
  - PIP: "Quill, there was writing on that old tree. It looked like yours."
  - QUILL: "A lot of old men have bad handwriting."
  - LYRA: "The forest forgets the start of a sentence by the end of it. That cannot be how the Oracle reads."
- *The road ahead.* The camera follows a paved road up to walls.
  - QUILL: "It is not. Up there, every word may look at every other. We climb by the Long Row, where words stand in line. Then the Whispering Gallery, where each one asks who matters. Then the Hall of Keys, which will take the most out of you: a question, a label, and a gift, for every single word."
- *The destination.* Towers, windows lit from inside.
  - QUILL: "The Attention Citadel. The engine in every talking machine was copied from this place."

**4. Attention Citadel to Diffusion Isles**

- *Behind us.* The Citadel at night, a thread of light from every window to every other.
  - KESTREL: "So it does not know. It guesses the next word. Very, very well."
- *The camp.*
  - BARNABY: "Did anyone else think it sounded a bit like Quill up there?"
  - QUILL: "It read a great many old books, Barnaby. Some of them were dull enough to be mine."
  - BROM: "Words I understand now. How does a thing that guesses words paint a picture?"
- *The road ahead.* The camera leaves the cliffs and crosses open water.
  - QUILL: "It does not. Pictures are made another way, and we must sail to see it. Through the Dissolving Strait, where every image melts into static. Past the One-Step Shoal, where you learn to undo a single grain of it. Then the White Calm, nothing but noise in every direction, and you pull a picture out of it anyway."
- *The destination.* Islands in glowing mist.
  - QUILL: "The Diffusion Isles. Mind the mist. It is made of paintings that have not happened yet."

**5. Diffusion Isles to Reward Wastes**

- *Behind us.* The harbour, an image forming in the fog over the water.
  - PIP: "Noise in, picture out. I still cannot believe that works."
- *The camp.*
  - BARNABY: "That crate on the dock had my family's stamp on it. Those were fakes, Quill. Good ones."
  - QUILL: "Now you know what a thing can make. The harder question is what it should."
  - KESTREL: "And who gets to tell it. Go on. Say where we are going."
- *The road ahead.* The camera comes ashore onto cracked earth.
  - QUILL: "Somewhere with no teacher and no answer key. The Trial Flats, where you learn only by doing. The Fork of Old and New, where you must choose between the well you know and the one you have not tried. And the Court of Mirages, where whatever you reward is what you get, even if it is not what you wanted. Be careful there."
- *The destination.* Dunes under a hard sky, a dark storm far off.
  - QUILL: "The Reward Wastes. Bring water, and patience."

**6. Reward Wastes to The Black Box**

- *Behind us.* Dunes at dawn, the Mirage King's court gone to sand.
  - BROM: "It looked right. It scored right. And it was wrong. That is how my bridge fell."
- *The camp.*
  - KESTREL: "Quill. Before we go in. My order says that door stays shut."
  - QUILL: "Your order is not wrong to be afraid. I shut it myself, a long time ago, because I could not say what was behind it."
  - PIP: "Then we will find out. That is what the lanterns are for."
- *The road ahead.* The camera pushes toward the black cube in the storm.
  - QUILL: "Everything you carry meets in there. First the Long Corridor, from a word to an arrow to an answer, every region in a row. Then the Well of Made-Up Things, where it tells you what sounds true. Last, the Glass Room, where we try to look inside. I have never got past that one."
- *The destination.* The storm wall, one seam of light.
  - QUILL: "The Black Box. I built the walls. I never understood what grew inside. Walk with me."

### 7.4 Realm 1 set-piece: The Blind Descent

**Where it sits.** At the end of the Lowlands, after the Avalanche Ogre is beaten at the high pass of the Gradient Mountains. In the full course the learner arrives with Vector Plains, Chance Marshes and Gradient Mountains behind them. In the current build it plays after the Gradient Mountains boss and the Marsh stage is left out.

**The situation.** The Ogre's last tantrum brings fog down over the pass. The valley and the road to the next realm are somewhere below. Nobody can see past their own boots. A Gleam Company signpost offers a toboggan run: "Valley in one leap. No thinking required."

**Opening (voiced, 20 seconds).**

- BARNABY: "One leap! It is right there on the sign!"
- KESTREL: "The sign cannot see the valley either."
- PIP: "Can we not just feel which way is down, and take a small step, and then feel again?"
- QUILL: "Say that once more, Pip. Slowly. That is the whole of it."

**The lantern.** 3 flames for the whole set-piece. A wrong choice costs one. At zero the party makes camp at the pass and the learner may try again at once, with different numbers.

**Stage 1, Which way is near (Vector Plains).** Three arrows of light show through the fog, each pointing toward a cairn. The party's own heading is shown as an arrow. The learner picks the cairn whose arrow is closest in direction, not the one that looks nearest on the screen. Two rounds. Lyra, on a correct pick: "Angle, not length."

**Stage 2, Reading the odds (Chance Marshes, full course only).** Two ledges. Wisps have flickered over the left one 7 nights in 10 and over the right one 2 nights in 10; wisps gather where ground is solid. The learner chooses, then is told the left ledge held for the last three parties and asked whether that makes the next crossing safer. One round each. Kestrel, on a correct answer: "Likely is not certain. It is still the way to bet."

**Stage 3, The descent (Gradient Mountains).** A side view of the slope as a curve the learner cannot see beyond a small lit circle at the party's feet. Each turn shows only the tilt of the ground. The learner chooses a direction, left or right, and a stride, short, medium or long. Five to eight turns to reach the valley floor. The curve has one shallow dip that is not the valley. Rules of play: stepping uphill costs a flame; a long stride near the bottom overshoots to the far wall and costs a flame; reaching the floor within 8 turns wins. A slider version of this exists in the gradient video, so the Manim assets and maths are reusable.

- If the learner sits in the false dip: BROM: "We have stopped going down, but I can hear water lower still. Give it a shake." The next stride gets a random nudge, showing why noisy steps help.
- If the learner overshoots: the Ogre's laugh echoes once, faintly. QUILL: "Smaller, near the bottom."

**Ending (voiced, 25 seconds).** The fog tears open from below. The valley is full of small lights: farms, fences, orchards.

- PIP: "I only asked which way was down."
- QUILL: "And then you asked again after every step. Most people ask once and jump."
- LYRA: "Direction from the plains. Odds from the marsh. Slope from the mountain. We used all three."
- QUILL: "Those lights are the Hearthlands. People down there were teaching machines with fences and trees long before anyone built a Citadel. Their road looks gentle. It has a fen in it that has drowned better maps than mine."
- The camera pulls back to the world map. The Lowlands light up. The Black Box is a small dark square on the far horizon.
- KESTREL, quietly: "Still a long way. Good."

**Rewards.** 400 XP, the realm badge "Lowlander", and the Lowlands gate added to the Journal. Flawless adds 50.

---

## 8. Build plan

### 8.1 Order of work

Effort is for one developer working with Claude, in working days.

| # | Step | Effort | New art or audio |
|---|---|---|---|
| 1 | **Honest progress.** `seen` bitset, section pips on the scrubber, seek limits, rate rules, pause when hidden, three states, done only after the questions, streak lit only by meaningful steps, migration. | 1.5 | 1 bell sound |
| 2 | **Card data v2.** New `CardSrc` fields, rewrite 28 prompts as questions, generate and review distractors, key points, hints and why lines. Shuffle options in quiz and boss. | 1 | None |
| 3 | **Answering encounter.** Pick and Say it formats, format chosen by memory state, `/api/review` takes the answer and returns verdict plus rating, grader call with fallback, dispute button, wrong-answer flow with clip, review log with all signals. Remove self-rating buttons. | 2.5 | None |
| 4 | **Stakes.** Three flames per run, Glow multiplier, new XP table, boss to 5 questions with 3 lives from a pool of 8, retreat screen. | 1 | 35 new boss questions (5 per region, to take each pool from 3 to 8) |
| 5 | **The gate.** Layered scene component, right and wrong animations, boss gate with runes, reduced-motion path, sounds. | 2 | 7 gates at 4 layers each, 6 sounds |
| 6 | **Cutscene player and the six transitions.** One component, the JSON schema, the six scripts above rendered to audio, the Blind Descent set-piece (stages 1 and 3). | 3 | 7 region vistas (wide, layered), about 45 voiced lines |
| 7 | **Waypoint layer.** Refactor `course.ts` and progress to realm, region, waypoint. Current data becomes 7 regions of 1 waypoint. Realm map behaviour with waypoint dots. | 2 | None |
| 8 | **Story bible and the 150 waypoint outline.** Write `bible.md`, the full waypoint list with one-line learning goals, the guardian list, the knows-what table. | 1.5 | None |
| 9 | **First full realm.** Produce the Lowlands to full depth: 13 new videos, their cards and questions, Chance Marshes art and guardian, stage 2 of the set-piece, world map. This proves the pipeline before the other 130 videos. | Video production time dominates: about 13 video-days plus 3 | 1 world map, 1 realm map, 1 vista, 1 guardian, 13 videos |
| 10 | **Later.** Point format, per-user FSRS fitting at 400 reviews, second creature poses, remaining six realms. | Ongoing | 21 guardians, 20 vistas, 6 realm maps |

Steps 1 to 4 are about 6 days and fix everything Giri raised about answering, stakes and progress. Steps 5 and 6 add about 5 days and deliver the gate and the story beats for the current seven regions.

### 8.2 Total new art for the full course

1 world map, 7 realm maps (1 exists), 28 region vistas, 7 gates, 28 guardians (7 exist), 7 set-piece key images, optional second pose for 6 creatures. All can be made with the existing image pipeline. No new voices are needed; the Oracle uses Quill's voice altered.

### 8.3 Decisions Giri must make

1. **Self-rating removed entirely, or kept as a setting?** Recommendation: removed, with only the "That was a guess" link.
2. **Which model grades free answers.** Opus is the house rule and the most accurate, but a grade must land in about 2 seconds. Recommendation: try Opus with a very small prompt first; if the median is over 2.5 seconds, allow a smaller model for grading only.
3. **Spoken answers on by default?** Recommendation: the mic button is always visible in Say it, the keyboard is the default focus on desktop, the mic on phone.
4. **Lives.** Confirm: 3 flames per run that end the run softly, real lives at bosses and set-pieces only, never any XP loss.
5. **Boss size.** Confirm 5 questions from a pool of 8 with 3 lives, replacing 3 questions passing at 2.
6. **Strict first viewing.** Confirm no forward seeking into unwatched video and a 1.5x cap until the lesson is watched. This is the strictest item in the plan and some learners will push back.
7. **Lesson done requires the questions at 3 of 4.** Confirm the bar.
8. **What lights the day.** Confirm the three meaningful steps in 4.3.
9. **The story.** Approve or change: the premise, Quill as the last Cartographer who sealed the Box, Kestrel as a Warden, the Gleam Company, and the Oracle speaking in Quill's voice.
10. **Ember.** Add a voiceless seventh companion in Realm 6, or keep the cast at six.
11. **The hierarchy.** Approve 7 realms, 28 regions, 150 waypoints, the realm and region names, and the existing seven videos becoming the overlook of their regions.
12. **Build order after the fixes.** Go deep on the Lowlands first (recommended, proves the pipeline), or produce one overlook video for each of the 21 new regions first (wider, shallower).
13. **The name.** "Lanternpath" and "the Lantern Country" are still placeholders. The story now leans on lanterns heavily, so this is the moment to confirm or change it.
