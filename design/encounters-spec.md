# Encounters spec — review becomes part of the journey

Extends `ui-spec.md` (Night Lantern). Same tokens, type, radii, motion easing. Replaces ui-spec section 5 "Review deck", the Review tab, and the "Daily review" row in section 2.

## 0. The idea in one paragraph

Every card in the deck is a lantern you lit. Memory fading is **fog creeping back**, and the fog takes a shape: a creature sitting on the path in the region where you learned the idea. You do not fight it. You **hold up your lantern and answer it**: recall the idea, reveal, say honestly how it went. Either way the creature leaves; how well you remembered decides how long it stays away. That last sentence is FSRS, told as fiction, and nothing in the fiction is allowed to contradict it.

Three rules protect the learning:

1. **Rewards never depend on the rating.** XP is paid for facing a creature, not for pressing Good. Otherwise the game teaches people to lie to the scheduler.
2. **No fail state.** There are no hearts, no lost progress, no lockouts. "Again" is a normal, expected outcome and is worded that way.
3. **Encounters can always be skipped, and skipping costs nothing** except that the creature is still there tomorrow, slightly bigger.

## 1. Where and when encounters appear

| Trigger | When | Size | Skippable |
|---|---|---|---|
| **A. On the map** (main entry) | Any time cards are due. Creatures sit beside the lantern marker of their region. Tap a creature, or the "Fog on the path" card. | Tapping a creature: that region's due cards. Tapping the card: all due, most-faded first. Max 10 per run. | n/a, learner-initiated |
| **B. On the path** (the "ambush") | Tapping the Next stop CTA (lesson or boss) when 3 or more cards are due. Once per calendar day. | Exactly 3 creatures, the most-faded first, preferring the region you are about to enter and the one before it. About 60 seconds. | Yes: "Slip past" ghost button on the intro. |
| **C. Fresh wisps** | Lesson results screen, after the quiz. The lesson's new cards (reps 0) appear as Wisps. | The lesson's 4 cards. | Yes: "Later" leaves them on the map. |
| **D. Before a boss** | Boss intro screen, secondary button "Sharpen up first". | Up to 4 weakest cards from that region, due or not. | It is optional by nature. |
| **E. Scouting** (practice) | Nothing is due and the learner taps "Scout the fog" on the map card. | The 5 cards with the lowest retrievability. | n/a |

Decisions and why:

- **No ambush on opening the map.** Opening the app should feel calm; an interstitial before you have chosen anything reads as a toll gate. The ambush fires only when the learner has already committed to moving forward (trigger B), which is also the best teaching moment: old material is retrieved just before new material builds on it.
- **Daily cap: 10 per run, no hard daily cap.** The deck is 28 cards total (4 per region), so floods are unlikely. If more than 10 are due the end screen says "7 more wait deeper in the fog" with a "Keep going" button. On the map, at most 3 creature sprites show per region, with a `+2` chip if there are more.
- **Trigger B fires once a day** (store `lastAmbush: "YYYY-MM-DD"` on the user or in `localStorage`; local storage is enough for day one). After "Slip past" it does not nag again that day.
- **Nothing due.** No creatures on the map. The fog card becomes a quiet 56px row: "The path is quiet. Next creature expected in about 14 hours." with a ghost "Scout the fog" link. The time comes from the earliest `due` in the deck (add `nextDue` to the snapshot). Empty deck: row hidden entirely.
- **Scouting and FSRS.** Scout reviews are real reviews and are graded through the same endpoint; FSRS already accounts for a short elapsed time, so an early "Good" earns only a small stability gain. Sort by retrievability, not stability as the API does today (low stability with a review one minute ago is not weak right now). Scouting pays a flat 5 XP per card and never an end-of-run bonus, so it cannot be farmed.

## 2. Bestiary

Six creatures, each a pure function of the card's FSRS fields, so the learner slowly learns to read their own memory state from the silhouette. Evaluate top to bottom; first match wins. `R` is retrievability now, `S` is stability in days.

| # | Name | Rule | Meaning to the learner | Pips |
|---|---|---|---|---|
| 1 | **Wisp** | `reps === 0` | Brand new. Never recalled yet. | 1 |
| 2 | **Thornback** | `lapses >= 2` or `state === Relearning` | A card you keep losing. The stubborn one. | 3 |
| 3 | **Hollow** | `R < 0.6` | Badly overdue, probably forgotten. | 3 |
| 4 | **Lantern Stag** | `S >= 21` | Well known, long interval. A friendly check-in. | 1 |
| 5 | **Fogmoth** | `S < 4` | Young memory, still settling. | 2 |
| 6 | **Shade** | everything else | Ordinary due card, starting to fade. | 2 |

Pips (1 to 3 small flames under the name) show how tough the creature is, meaning how likely you are to have forgotten it. They are information only; they change no mechanics and no rewards.

Scouted cards that are not due use the same creature drawn at 60% opacity with a dashed outline and the eyebrow "Echo of a Shade". No extra art.

### Art: six images, tinted per region

Generate 6 portraits, not 42. Each is 640×640 WebP at `public/art/creatures/{wisp,thornback,hollow,stag,fogmoth,shade}.webp`, plus a 96×96 face crop `*-face.webp` for the map. The region shows through a CSS tint and a region sigil chip, not through separate art:

- Tint: a `mix-blend-mode: color` overlay at 35% in the region colour over the portrait, and the same colour for the rim glow.
- Region colours: vector `#6FD3E8`, gradient `#B9C4D9`, neural `#9BD27A`, attention `#B9A2F0`, diffusion `#7FB6FF`, reward `#E59A6B`, blackbox `#FF7A8A`.
- Under the name: "Shade of the Neural Forest".

Shared prompt suffix (matches the boss portraits: deep navy night, warm amber glow as the only light source, drifting fireflies, soft painterly brushwork):

> Style: painterly Ghibli-like brushwork, square portrait, creature centred and fully visible, deep midnight-blue misty background, lit only by its own warm amber lantern-glow with soft rim light, a few drifting firefly motes, gentle and slightly melancholy rather than scary, no text, no border. Original design.

| Creature | Prompt body |
|---|---|
| **Wisp** | A tiny newborn spirit of pale blue fog, the size of a candle flame, with two round curious amber eyes and a single small spark flickering in its chest, hovering above wet grass. |
| **Fogmoth** | A large soft moth made of grey-blue mist with feathery antennae, wings dusted with fading golden runes that crumble into fog at the edges, fluttering toward a small light. |
| **Shade** | A slender hooded figure woven from drifting fog, faceless except for two dim amber eyes, cradling a paper lantern whose flame has burned low, edges of its cloak dissolving into the night. |
| **Hollow** | A tall, bowed creature of dark empty fog shaped like an old cloak with nothing inside, a cold unlit lantern hanging from one long hand, two faint ember eyes, moss and cobwebs on its shoulders. |
| **Thornback** | A squat, stubborn hedgehog-like beast of knotted bramble and fog, back covered in curled thorny vines with a few glowing amber berries caught among them, small grumpy glowing eyes. |
| **Lantern Stag** | A calm, noble stag made of soft mist with antlers that branch into small glowing lanterns, standing still on a hilltop, a steady warm light in its chest, clearly friendly. |

Until the art exists, ship with a CSS placeholder: a blurred radial blob in the region colour with two amber dots for eyes. The feature does not block on image generation.

## 3. The encounter

### Recommendation: recall first, reveal, then self-rate on the four FSRS grades

Considered and rejected for day one:

- **Multiple choice.** Tests recognition, not recall, which is a weaker memory signal and inflates FSRS stability. It also needs three authored distractors for each of 28 cards.
- **Typed answer.** Slow on a phone, and open-ended backs ("A list of numbers, and an arrow in space") need an LLM grader, which adds latency, cost and wrong verdicts that learners will resent.

Self-rating after a genuine recall attempt is what FSRS is calibrated on. The job of the design is to make the attempt real and the rating honest:

- **A 3-second think beat.** The reveal button is disabled for the first 3 seconds while the creature "leans in" (a thin ring around the button fills). Short enough not to annoy, long enough that the default action is thinking rather than tapping.
- **Ratings are phrased as what happened, not as a score.** See copy below.
- **Flat rewards** (rule 1), so there is no reason to round up.
- **A quiet calibration cue** on the end screen only: if every card in a run of 5 or more was rated Easy, Quill says "All easy? If any of those took a second, 'Good' keeps them coming back at the right time." Never blocks, never accuses.

Later, not day one: an optional "Say it" mode where the learner speaks the answer (the app already has STT) and the tutor suggests a rating the learner can override.

### What "surviving" means

There is no health bar. The meter is **your lantern**, a session progress bar drawn as a flame, and it only ever grows: each creature faced adds one segment, whatever the rating. What the rating changes is the fiction of how the creature leaves:

| Rating | Button label / sub-label | Creature exit | Sound |
|---|---|---|---|
| 1 Again | **Lost it** / "back in 10m" | Dims and slides back into the fog at the screen edge, eyes still visible for a beat. Rejoins the end of this run once (see below). | `tap`, low and soft. Never `wrong`. |
| 2 Hard | **Shaky** / "2d" | Backs away slowly, lantern relit but flickering. | `tap` |
| 3 Good | **Got it** / "5d" | Its lantern flares, it bows and dissolves upward into motes. | `correct` |
| 4 Easy | **Instant** / "12d" | Bursts into fireflies immediately. | `correct` then `xp` |

Sub-labels are the real next intervals from `preview()`, as today. Colours as today: `--bad`, `--streak`, `--done`, `--ring`, each with an icon so colour is not the only signal.

**Again loop.** A card rated Again is appended once to the end of the current run ("It circles back"), matching FSRS's short relearning step. On its second appearance any rating ends it for this run. This is the only "consequence", and it is the pedagogically correct one.

**Consequences that motivate without punishing:**

- Unfaced creatures stay on the map and their region's lantern marker visibly dims (section 4). That is the whole stick: the world gets foggier, and it is reversible in one minute.
- Skipping the ambush shows one line, no guilt: "They'll keep. The fog is patient."
- Streak is untouched by ratings; any run of 1 or more creatures counts as today's activity.

**Rewards:**

- 10 XP per creature faced, any rating (change `/api/review` to pay `XP.reviewCard` flat; retire `reviewOverdue`). Scout cards pay 5.
- End of a run that clears everything due: +20 XP "Path cleared" and the region markers brighten in a staggered sweep when you return to the map.
- Bestiary page under You: six slots, each unlocks the first time you meet that creature and shows a one-line explanation of the memory state ("Hollows form when a memory has been left for too long. Meet them early and they come as Shades instead."). This is the one new collectible and it teaches how spaced repetition works.
- Existing `iron-memory` badge (50 reviews) stays.

### Layout

Full-screen route `/encounter` (query: `?region=neural`, `?mode=ambush&next=/learn/neural-forest`, `?mode=scout`, `?mode=boss&region=`). Hides HUD and tab bar; 44px back chevron top-left, as quiz and boss do. Background `#070D1A` with a radial vignette in the region colour at 12%.

**Phone (390 wide), top to bottom:**

1. Header, 44px: back chevron, lantern meter (flame icon 16 + segmented bar, 120×6, `--xp`), count "2 / 6" in Space Grotesk 12 `--mut`.
2. Creature stage, 34svh: portrait 200×200, radius 20, region-colour rim glow `0 0 40px <colour>55`. It "breathes" (scale 1 to 1.02, 3.2s loop; the only looping motion). Below: name in h2 ("Shade of the Neural Forest"), pips, then a memory line in small `--mut`: "Last seen 9 days ago" (from `last_review`) or "Newly formed" for a Wisp.
3. Question card: `--bg-2`, radius 14, padding 16. Eyebrow "It asks" then the card front in h1 (22px). Before reveal, below it in Kalam 17 `--body`: "Say it to yourself first."
4. After reveal the same card grows (280ms spring): a 1px `--xpt` divider, eyebrow "The answer", the back in body 16/24. If the card has a clip: text link "Rewatch this moment" in `--shard`.
5. Bottom dock, pinned above the safe area, 16px gutters:
   - Before reveal: one 56px `--xp` button "Reveal", with the 3-second ring; a 44px ghost text button "I don't know" beneath it, which reveals immediately and pre-highlights "Lost it".
   - After reveal: prompt "How did that go?" in small `--mut`, then a 2×2 grid of 60px buttons (label 15 bold, interval 11). Two by two rather than four across so the labels fit at 390 and thumbs reach all four.

**Desktop (1024 and up):** centred 880px panel, two columns. Left 320px: portrait 280×280, name, pips, memory line. Right: question card and the dock, with the ratings four across at 56px. Keys: Space or Enter reveals, 1 to 4 rate, Esc leaves. Key hints shown as 11px chips on the buttons.

**Intro (ambush only), 1 screen:** up to three 72px creature faces fanned with 8px overlap, display line "Something is on the path", Kalam line from Quill "Three old friends want a word before we go on. A minute, no more.", 48px `--xp` CTA "Raise the lantern", ghost "Slip past". Sound: `boss` tone at half gain. Map-initiated runs skip the intro and open on the first creature.

**End screen:** flame meter fills and pulses once; display "The path is clear" (or "4 faced, 7 wait deeper in the fog"); tally line "+60 XP · 4 held · 2 circling back in 10 min"; next-creature line "Next expected tomorrow morning"; primary CTA is context-aware: "Continue to Neural Forest" (ambush), "Face The Tangle" (boss prep), else "Back to the map". Sound: `victory` at half gain, only when everything due was cleared.

### Motion and sound

- Creature enters: fades in from fog over 320ms, translateY 16 to 0, blur 8 to 0.
- Reveal: card height spring 280ms (320/32); creature's lantern glow steps up 20%.
- Exits: 400ms. Again slides 40px toward the nearer edge and drops to 30% opacity; Good/Easy scale to 1.06 then dissolve into 8 motes that rise 60px.
- Next creature enters 120ms after the exit ends. Total between-card time under 700ms; reviews must stay fast.
- Sound uses the existing `sfx` set only: `flip` on reveal, table above for ratings, `open` on entering a run. No new audio assets. No haptics except a single 10ms `navigator.vibrate` on Good/Easy where supported.
- `prefers-reduced-motion`: no breathing, no motes; 150ms cross-fades.
- **Focus mode** (existing setting): no portrait, no names, no intro; the same screen collapses to header, card and ratings labelled Again/Hard/Good/Easy. The mechanics are identical, which is the test that the fiction is a skin and not a dependency.

## 4. Map home and navigation

**Creatures on the map.** For each region with due cards, draw up to 3 creature faces (32px circles, 2px border in the region colour, `--bg` fill behind) clustered at offsets from the marker position: (+5%, −3%), (+8%, +2%), (+4%, +6%) of the art, flipped to the left side for markers past x = 60%. A `+n` chip (Space Grotesk 11 on `--bg-2`) if more. They bob 2px on a 3s loop, staggered; static under reduced motion. Hit area 48px; tap opens `/encounter?region=<id>`. Show the highest-pip creature first. `aria-label="3 creatures waiting in Neural Forest"`.

**Lantern brightness.** Each cleared or current marker's glow is driven by that region's average retrievability across its cards: 0.9 and above is full glow; below that, reduce marker opacity linearly down to 0.55 at R = 0.5 and add a soft grey fog blob (`#8FA3C8` at 18%, 90px, blur 16) behind the marker. This makes the map an honest memory dashboard at a glance, and it is the "survive" stake: the lit path is something you keep.

**HUD.** Add one stat to the existing right-hand cluster: a small fog-creature icon with the due count, `--streak` colour when above zero, hidden at zero. Tap opens `/encounter`. Phone: fits beside streak and shards; desktop: a fourth 32px pill.

**Fog card** (replaces the "Daily review" row, same slot under Next stop): 76px glass row. Left: up to three overlapping 32px creature faces. Middle: eyebrow "Fog on the path", line "**6 creatures** across 3 regions". Right: `+60 XP` in `--xp`. Whole row is the tap target. Zero-due state as in section 1.

**Quill's line** when cards are due: "Six shapes in the fog behind us. Best to greet them before they grow." Replaces the current "cards are fading" line.

**Navigation.** Remove the Review tab. Tabs become **Map, Journal, You** (three tabs, 56px, same styling); desktop pill links become Map · Journal · You. `/review` redirects to `/encounter`. The Map tab carries the due badge that Review used to carry, so the count is visible from any screen.

**Where the plain deck went.** You tab gets two rows: "Bestiary" (the six slots) and "All cards" (a plain list of the deck grouped by region: front, next due, a 40×4 retrievability bar). Learners who want to see the raw schedule still can; it is just no longer a destination in the nav.

## 5. Does the game layer add value?

Honestly: **partly, and only where the game element carries real information about learning.** Evidence on gamification in learning is mixed; points and badges reliably lift short-term engagement and do little for retention on their own, while they can crowd out intrinsic interest once the novelty fades. What does work in this product is not "game" at all: short visual lessons, a tutor you can interrupt, retrieval practice, and spacing. The layer earns its place when it makes those things more likely to happen or easier to understand.

**Keep (carries information or structure):**

- The map as the table of contents and progress view. Seven places are easier to hold in your head than seven list rows.
- Boss checkpoints. They are mastery gates with a face; the gate is the value.
- Creatures as review, as specified here, because each one maps to a real memory state and the map's brightness is real retrievability. This is the strongest use of the theme in the app.
- The mastery ring and the journal. They are feedback, not reward.
- The cast. Classmate questions model the confusion a learner is too shy to voice.

**Tone down:**

- XP and levels. Keep as a quiet progress number; stop tying amounts to performance (flat review XP here is the first step). Drop the per-card XP toast during encounters; show one tally at the end.
- Streak. Show it, never threaten with it. No "you'll lose your streak" copy anywhere.
- Celebration frequency. Reserve the level-up and victory moments for region clears.

**Cut:**

- Shards. They are a second currency with nothing to spend on; it is XP divided by four. Remove from the HUD (the creature counter takes the slot).
- Badges that reward volume (`iron-memory`, `curious-mind`) once the bestiary exists; keep the region badges, which mark real milestones.
- Any future idea involving hearts, lives, timers or loss. They add anxiety and incentivise dishonest self-rating.

**How to find out rather than argue:** Focus mode already strips the layer. Log, per user, days active in week 2 and review completion rate (cards graded divided by cards that came due) with Focus mode on versus off. If the creature version does not beat the plain deck on review completion, the fiction is decoration and should shrink further.

## 6. Build plan (one day)

1. **API, 1.5h.** `GET /api/review` returns per card: `creature`, `pips`, `regionId`, `lastReview`, `retrievability`, plus `?region=`, `?mode=scout|ambush|boss`, limit 10. Creature classifier lives in `srs.ts` (`creatureFor(stored, now)`). `POST` pays flat XP; accepts `scout: true` for 5 XP. Snapshot gains `dueByRegion: Record<regionId, { count, top: creature[] }>`, `memoryByRegion: Record<regionId, number>` and `nextDue`.
2. **Encounter screen, 3h.** New `src/app/encounter/page.tsx` built from the current review page: stage, think beat, 2×2 ratings, Again re-queue, intro and end screens, Focus-mode variant.
3. **Map, 1.5h.** Creature clusters, marker dimming and fog blobs, fog card, HUD counter, Quill line.
4. **Wiring, 1h.** Ambush check on the Next stop CTA, "Sharpen up first" on the boss intro, Wisps on lesson results, remove the Review tab, redirect `/review`.
5. **Art and polish, 1h.** Generate the six portraits and face crops; CSS placeholder until they land. Bestiary and All cards rows on You can slip to day two without hurting the core loop.

Acceptance: with 6 due cards across 2 regions, the map shows creatures at both markers and a count of 6 in the HUD; a full run takes under 90 seconds; rating everything Again still ends on a positive end screen with XP equal to an all-Good run; with Focus mode on, no creature art or names appear and scheduling results are identical.
