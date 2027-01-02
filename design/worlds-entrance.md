# Worlds entrance: The Crossing

Route `/`. World 1 map moves to `/ml`; world 2 stays `/agents`. Everything here is original.

## 1. Place and composition

**Idea.** The Crossing is a stone terrace above the clouds where every road to understanding begins, and Old Quill keeps its gates.

Gates are separate 3:4 painted layers over one background, edges feathered with the `GateScene` mask, so 2 to 6 fit without repainting.

- **Phone (390x844).** One gate centred, 250px wide, top at y 150. Neighbours peek 34px at each edge, dimmed to 45%. Swipe sideways with snap; dots at y 610. Plate and button below the gate. Title at y 64.
- **Desktop (1440x900).** All gates in one centred row, bottoms at y 690, 32px apart. Width `min(300, (1312 - 32*(n-1)) / n)`: 300px for 2 to 4, 236 for 5, 192 for 6. Focused gate scales 1.12, others dim to 60%. Hover or arrow keys focus.
- **First glance.** Tall doors in a row, each in its world's colours; warm light leaking from the seam of any world you have started; one gate dark, chained and half-built.

## 2. The gates

| | How AI Works | The Errand Road | Sealed |
|---|---|---|---|
| Look | Black iron doors, mossy mountain arch, pine boughs, amber lantern | Driftwood doors, coral-stone arch, rope and brass, glass float lamp | Rough arch, scaffold, raw plank doors, chain, unlit lantern |
| Tint | `#F2B95A` | `#FF8A72` | `#8A8598` |
| Progress | Regions cleared of 7, mastery % | Light total, places lit of 5 open | none |
| Shown as | 7 lintel studs, one lit per region | Seam glow 2 to 14px wide by light/max; a beam above the arch at 100% | no glow |

- **Idle.** Lantern flicker (`road-flicker`), 8 tinted motes, seam glow breathing every 4s.
- **Focused.** Scales up, doors go ajar (`open = 0.12`, 350ms), one tint ring pulse, soft tick, Quill's focus line once per visit.
- **Sealed tap.** Chain rattles (6px shake, 300ms), `fx.puff()`, Quill's line.

## 3. Selection and entry (2.6s)

Trigger: tap the focused gate or its button.

| Time (ms) | Picture | Sound (WebAudio) |
|---|---|---|
| 0–150 | Press. Other gates and UI fade to 20%. | Tick: square 1200Hz, 30ms |
| 150–600 | Charge. Tint ring contracts onto the seam, glow triples, camera scales 1 to 1.06 on the doorway. | Saw 55 to 110Hz, lowpass 200 to 1400Hz, gain 0 to 0.22 |
| 600–750 | Strike. White flash 35% for 80ms, shake 8px x, 4px y. | Sine 80 to 40Hz, 250ms decay; noise burst, bandpass 1800Hz, 60ms |
| 750–1900 | Leaves swing to 80 degrees (as `GateScene`), open painting behind, tint light floods out, camera pushes to 1.9 through the doorway. | Brown noise, lowpass 300Hz, 1.1s swell; two sines: D3+A3 (world 1), F3+C4 (world 2) |
| 1900–2600 | Veil in the world's tint rises to full, route changes, the map fades up in 400ms centred on the current stop. | Bell: 660+990Hz (world 1), 880+1320Hz (world 2), 600ms decay |

- **Skip.** Any tap or key after 150ms jumps to the veil (200ms). "Tap to skip" appears at 400ms.
- **Reduced motion.** No zoom, shake or swing: 300ms cross-fade to the tint, bell only.
- **Hand-over.** Preload the world's map and snapshot on focus.

## 4. Returning player

- The Crossing opens with the last world focused (`localStorage.last_world`), doors ajar, button reading **Continue**. One tap enters.
- **Back to the Crossing.** Both worlds get one control at the far left of the top HUD: a 40px round glass button with a gate-arch icon, `aria-label="All worlds"`; on desktop it also shows the text **Worlds**. It returns to the Crossing with that world focused.

## 5. Words on screen

- Title **The Crossing**; under it "Choose a road."
- Gate 1: **How AI Works** / "Inside the machine, all the way to the Black Box." / `3 of 7 regions · 42% mastery`
- Gate 2: **The Errand Road** / "Raise a helper. Send it up to keep the light." / `128 light · 2 of 5 places lit` / "10 more places on the way"
- Sealed: **Not built yet** / "A new road is being laid."
- Buttons: **Enter** (new to that world), **Continue** (started). Chips: **Start here** (gate 1, new learner), **Last visited**.
- Hint "Tap to skip".

**Old Quill speaks** (he is in both worlds; Maren stays on her road).

| Moment | Line |
|---|---|
| First visit | "Welcome to the Crossing. Every gate is a road. Pick one, and I'll walk with you." |
| Returning | "Back again. Your gate is still warm. Go straight through." |
| Focus How AI Works | "This road goes inside the machine. At the end sits the Black Box." |
| Focus The Errand Road | "Down here is the coast. You raise a helper and send it to the lighthouse." |
| Sealed gate | "Not that one. The masons are still at it. I'll tell you when it opens." |

## 6. Painting prompts

Style suffix for all: "Painterly fantasy illustration, visible brushwork, dusk light, soft lantern glow, calm and grand. No text, letters, numbers, symbols, figures or border. Original design."

**Background, portrait 2048x3072.** "A wide stone terrace high above a sea of clouds at twilight. A tall plain dark stone wall runs straight across the image from 18% to 72% of the height, seen straight on, with no doors or openings. Below it, worn flagstones with one pale path from the bottom centre to the wall. Above it, a huge sky: navy with stars on the left, plum and coral sunset on the right. Distant pine mountains far left, distant sea and headland far right."

**Background, landscape 3072x2048.** Same, wall from 14% to 78% of the height, three pale paths fanning from the bottom centre.

Gates stand on the wall band: phone 18% to 70% of screen height; desktop bottoms at 77%.

**Gate pairs, 3072x2048 each.** "Two panels side by side, same scene and camera, straight on: closed in the left half, open in the right half. In each half the doorway is centred, two tall leaves meeting in the middle, spanning 30% to 70% of the half's width and 26% to 76% of its height. In the open half both leaves are swung fully inward and the doorway shows the view beyond. Dark soft edges."

- **How AI Works.** "Black iron double doors with amber rivets in a rounded arch of mossy mountain stone, pine boughs, a hanging amber lantern, navy night. Beyond: a lantern-lit path climbing through dark forest to snowy peaks under stars."
- **The Errand Road.** "Sun-bleached driftwood double doors bound in brass and rope in a rounded arch of pale coral stone, sea thrift, a glass float lamp, plum and coral dusk. Beyond: a coast path up a headland to a small lighthouse over a sunset sea."
- **Sealed.** "An unfinished rough stone arch with wooden scaffolding, double doors of raw planks, a heavy chain across them, an unlit lantern, grey dusk, stone dust. Beyond: drifting mist over unlaid flagstones."
