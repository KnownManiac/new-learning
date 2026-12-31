# Agents world: The Errand Road

A standalone world for the agentic-AI course. It has its own map, story, gatekeepers and progress, and shares only Old Quill and the five classmates with the ML world. Nothing here depends on the fog story or on `design/plan-v2.md` being approved.

Vocabulary: a **location** is one place on the map. A **waypoint** is one lesson video inside a location. Every waypoint ends at a **gate**, kept by the location's **tollkeeper**. Progress is measured in **Light**.

## 1. World and story

**Name.** The Errand Road.

**Premise.** Lowlight is a harbour town at the foot of a long headland. At the top stands Dawnwatch, a lighthouse whose keeper has retired. The town can't spare a person to sit up there every night, so it does what it has always done with work nobody can watch: it raises a helper and sends it. On the first evening the learner is handed a **Wick**, a small unlit errand-light that follows them and does what it is told, no more and no less. The Errand Road climbs from the harbour to the lighthouse, and each place on it teaches one thing a helper must have before it can be trusted to act while you are asleep. The learner's own understanding is what lights the Wick. Nobody on this road is an enemy. The tollkeepers are old residents who open a gate only for someone who can say the idea in their own words, because a helper sent on by someone who didn't understand it is how the last light went out.

**Spine across the 12 sections.**

| Act | Sections | What happens to the Wick |
|---|---|---|
| At home | 1 Personal AI | You learn to live with a helper: what it is, how to set up a day with it, which helpers to keep. |
| How it thinks | 2 LLM basics | You look inside the Wick: how it reads, what it holds, why it sometimes makes things up. |
| Giving it hands | 3 Tools and the loop, 4 Knowledge and memory, 5 The harness | It learns to act, remember, and work inside reins. |
| Sending it far | 6 Workflows and planning, 7 MCP, frameworks, multi-agent | It takes long errands and works with other helpers. |
| Trusting it | 8 Evaluation, 9 Security, 10 Privacy and governance | You prove it, protect it from liars on the road, and decide what it may know. |
| Letting go | 11 Shipping, 12 Running in production | You launch it, then leave it at Dawnwatch to keep the light alone until morning. |

**Final place.** Dawnwatch Light. The last gate is not a question about the Wick but a night: the learner walks back down the road and looks up to see whether the light holds.

**Prologue cutscene** (first entry; painted harbour at dusk, Kalam captions, tap to advance):

1. QUILL: "Evening. You'll want this." *(He holds out a small dark lantern with legs.)*
2. PIP: "It isn't lit. Is it broken?"
3. QUILL: "It's a Wick. It will do any errand you give it. It just doesn't know anything about you yet."
4. PIP: "So it's like asking the chat-thing a question?"
5. QUILL: "No. That one answers. This one goes and does. That difference is the whole road."
6. PIP: "Where does the road go?"
7. QUILL: "Up there. Dawnwatch has been dark since the keeper left. One day your Wick keeps that light alone, all night, with nobody watching."
8. QUILL: "First it has to learn to live in your house. Mind the hedgehog."

## 2. Locations

Positions are `[x%, y%]` from the top-left of a portrait 1024x1536 painting. The path winds from bottom to top.

| # | Location | Covers | The place is the idea | Map blurb | Tint | Pos |
|---|---|---|---|---|---|---|
| 1 | Latchkey Cottage | 1.1–1.3 | A helper moves into your house. A chatbot stays at the door and talks; an agent comes in and does things, with whichever keys you hand it. | Who you let in, and which keys they get. | `#F2B95A` | [28, 91] |
| 2 | The Morning Workshop | 1.4–1.7 | A workbench set up the night before: standing notes on the wall, jigs for repeat jobs, a bell that rings on schedule, labelled drawers. | Set the bench once, work well every day. | `#E59A6B` | [60, 86] |
| 3 | The Lantern Market | 1.8–1.10 | A night market where every stall sells one kind of light. You leave with a small basket, not the whole street. | Many stalls. A small basket. | `#FF9FB0` | [76, 78] |
| 4 | The Bead Mill | 2.1–2.3 | A watermill that grinds words into beads, threads them on a string of fixed length, follows the foreman's standing orders, and presses answers into moulds. | Words in, beads out, one string long. | `#6FD3E8` | [48, 72] |
| 5 | The Echo Wells | 2.4–2.5 | A courtyard of wells. Shallow ones answer at once, deep ones take their time, and every well answers even when it is dry. | Every well answers. Not every answer is water. | `#B9A2F0` | [24, 65] |
| 6 | Roundabout Wharf | 3 Tools and the loop | A crane that lifts, looks, and swings again until the hold is empty. | Reach, look, reach again. | `#7FD6B0` | [46, 58] |
| 7 | The Pigeonhole Loft | 4 Knowledge and memory | A loft of cubbies and carrier birds that fetch the right scroll. | It can't hold everything, so it fetches. | `#C9B28A` | [72, 52] |
| 8 | The Tack House | 5 The harness | A saddler's yard. The horse is strong; reins, bit and blinkers decide where the strength goes. | The reins are half the horse. | `#D98C5F` | [56, 45] |
| 9 | Switchback Stairs | 6 Workflows and planning | A cliff stair with landings. You choose the route before you climb. | Plan the climb, rest on the landings. | `#9BD27A` | [28, 40] |
| 10 | Commonjoint Bridge | 7 MCP, frameworks, multi-agent | A bridge town where every guild cut its pipes to one shared joint. | One fitting, many hands. | `#8FB8F0` | [42, 32] |
| 11 | The Proving Green | 8 Evaluation | A lawn of scales and measuring posts where nothing passes on a good story. | Show me, don't tell me. | `#E8D36F` | [70, 27] |
| 12 | Whisper Pass | 9 Agent security | A mountain pass where painted signs give orders to anyone who reads them. | Not every sign is from the road-keeper. | `#FF7A8A` | [54, 20] |
| 13 | Curtain Hall | 10 Privacy and governance | A hall of curtained alcoves with a book of who may draw which curtain. | Some doors stay shut on purpose. | `#A7A0C8` | [28, 16] |
| 14 | Slipway Yard | 11 Shipping | A boatyard. The hull leaves the cradle and meets real water. | Off the blocks and into the tide. | `#5FC6C0` | [46, 10] |
| 15 | Dawnwatch Light | 12 Running in production | The lighthouse. The light must hold all night with no one watching. | Keep the light till morning. | `#FFE2A6` | [66, 6] |

Locked locations (6–15) show as a dim lantern, their name and blurb on tap, and a "Road not yet built" chip. No fog; this world uses unlit lanterns instead.

**World map painting prompt** (save in `art/gen_agents.sh`):

> A tall portrait painted fantasy map seen from high above at night, 1024x1536. A single pale winding footpath climbs from a small harbour town at the bottom edge to a lighthouse on a headland at the top, crossing back and forth across the image about seven times. Along the path, fifteen small clearings of bare ground, each softly lit by one warm lantern and each about the width of a thumb, placed at these positions as percent from the left and from the top: (28,91) cottage garden, (60,86) workshop yard, (76,78) market square, (48,72) watermill on a stream, (24,65) courtyard with stone wells, (46,58) wharf with a crane, (72,52) tall loft with birds, (56,45) stable yard, (28,40) cliff stair, (42,32) stone bridge, (70,27) open green, (54,20) narrow mountain pass, (28,16) long hall, (46,10) boatyard slipway, (66,6) lighthouse. Keep each clearing uncluttered, with dark space around it for a marker. Sea along the right edge and at the top, dark hills on the left. Painterly brushwork, deep navy and teal with amber lantern highlights and cool moonlight, calm and quiet. The bottom third slightly brighter than the top. No text, no labels, no numbers, no border, no figures. Original design.

## 3. Tollkeepers

One creature per built location, reused at each of its gates. Mood escalates across a location's gates: at the first it is curious, at the last it is exacting (shorter arrive line, tighter idle).

**Shared painting style** (append to every creature prompt in this document): *Painterly brushwork, moody night scene lit by warm lantern glow and cool moonlight, deep navy and teal palette with amber highlights. Full body of a single original small creature, centred, three-quarter view, on a plain dark background with soft ground shadow, family-friendly, gentle, slightly whimsical. Square. No text, no frame. Original design, not resembling any existing film, book or game character.*

Paint each creature alone on a dark ground so it can be cut out and animated in layers (body, eyes, one moving part, glow).

**Shared gate rules.** The gate itself is drawn in CSS/SVG behind the creature: two leaves, a lantern above, three small flames for tries. Judge score `q` is 0–3. `q >= 2` passes. `q = 1` is a **near-miss**: the first one at a gate is free (no flame lost, the creature leans in and says what is missing); a second counts as a miss. `q = 0` is a miss. After miss 2 the learner gets one more try; a third miss gives the answer away. Never a lockout, never a timer.

**Shared miss staging.** Miss 1: gate lantern drops to 70% brightness, one flame goes out, gate leaves close by a third, low thud. Miss 2: lantern to 40%, second flame out, leaves nearly shut, the creature grows to 1.15 scale and the screen edge vignettes. Miss 3: creature shrinks back to 0.95 and droops, speaks the answer with the key words underlined in amber, then opens the gate itself; the lantern stays at 40% (the waypoint's map lantern shows dim until replayed). Pass: leaves swing open over 600ms, lantern flares to 120% then settles, the Wick hops through first.

The lines in the tables below are the on-screen captions for each state. The full spoken sets are in section 7.

### 3.1 Nib, the keyring hedgehog (Latchkey Cottage)

- **Look.** A round hedgehog the size of a teapot whose spines are dozens of old brass keys. Soft grey face, small spectacles pushed up on its forehead, one large iron key carried in both paws like a staff.
- **Prompt.** "A small round hedgehog whose spines are many old brass keys of different shapes, soft grey face, tiny round spectacles pushed up on the forehead, holding one large iron key upright in both paws, standing on a cottage doorstep stone."
- **Idle.** Slow breathing (scale 1 to 1.03, 3s). Every 5–8s the keys ripple left to right like wind through grass. Blinks. Sniffs toward the answer box when the learner starts typing.
- **Sound.** Key jingle: 5–7 short sine-plus-triangle pings, random pitches 1800–3200 Hz, 40ms each, 30–60ms apart, fast decay, light highpass noise burst under each. Squeak: two notes, 700 to 900 Hz, 90ms.

| State | Line | Behaviour |
|---|---|---|
| Arrive | "Wipe your feet. One question, then the latch." | Trots in from the left, plants the iron key, jingle. |
| Near-miss | "That's the right door, wrong key. What's missing?" | Tilts head, one key lifts and glows. |
| Miss 1 | "Hm. That won't turn it." | Turns the big key; a bolt slides shut. Keys flatten. |
| Miss 2 | "Careful now. I've two bolts on." | Puffs up, all keys stand on end, second bolt. |
| Pass | "There. You may keep a key." | Unlocks with a spin, tosses a small key that becomes the Light toast. |
| Miss 3 | "Oh, come in. I'll say it once, slowly." | Sighs, keys droop, gives the answer, opens the door a crack. |

### 3.2 Bellows, the kettle crab (The Morning Workshop)

- **Look.** A hermit crab living in a dented copper kettle. Eyes on stalks peer from under the lid; one claw is large and holds a tiny wrench; the spout puffs steam.
- **Prompt.** "A hermit crab living inside a dented copper kettle as its shell, two eye stalks peeking out from under the slightly raised lid, one large claw holding a tiny wrench, a wisp of steam from the spout, on a wooden workbench."
- **Idle.** Lid lifts and settles every 4s with a steam puff. Eye stalks follow the cursor or the last tap. Side-steps two paces left and back every 10s.
- **Sound.** Steam: bandpassed white noise 2–5 kHz, 250ms, rising gain. Lid rattle: 4 square-wave clicks at 220 Hz, 25ms each, 50ms apart. Happy whistle: sine glide 900 to 1500 Hz over 300ms.

| State | Line | Behaviour |
|---|---|---|
| Arrive | "Bench is set. Tell me how it works." | Scuttles in sideways, lid pops, whistle. |
| Near-miss | "Half assembled. Which part did you leave off?" | Taps wrench twice on the kettle. |
| Miss 1 | "That's not on the bench anywhere." | Pulls into the kettle; lid shuts; the vice on the gate tightens one turn. |
| Miss 2 | "You're letting it go cold." | Kettle rattles hard, long steam jet, vice tightens again, workshop lamp dims. |
| Pass | "Now that's a tidy morning." | Whistle, lid spins, hangs the wrench on a peg that lights. |
| Miss 3 | "Sit. I'll put the kettle on and show you." | Steam thins to a wisp, sets the wrench down, gives the answer. |

### 3.3 Haggle, the purse toad (The Lantern Market)

- **Look.** A wide, comfortable toad in a striped waistcoat whose throat pouch is a drawstring coin purse. Wears a small brass weighing scale as a necklace. Warm, a bit theatrical.
- **Prompt.** "A wide friendly toad in a striped waistcoat, its throat pouch shaped like a drawstring cloth coin purse, a small brass weighing scale hanging as a necklace, sitting on an upturned market crate with paper lanterns hinted behind."
- **Idle.** Throat purse swells and shrinks (2.5s). The scale pans see-saw gently. Every 7s a slow one-eye blink.
- **Sound.** Croak: sawtooth 90–130 Hz through a lowpass at 600 Hz, 180ms, with 12 Hz amplitude wobble. Coin clink after it: two sine pings at 2400 and 3100 Hz, 60ms.

| State | Line | Behaviour |
|---|---|---|
| Arrive | "Welcome, welcome. One question and the stall's yours." | Hops onto the crate, purse jingles. |
| Near-miss | "Close to a fair price. What tips the scale?" | One scale pan dips and glows. |
| Miss 1 | "Ooh. You'd overpay for that." | Draws the purse string tight; a stall shutter drops. |
| Miss 2 | "The lamps are going out, friend." | Swells to fill more of the screen; market lanterns behind go dark one by one. |
| Pass | "Sold! And a fair deal too." | Big croak, flips a coin that lands as Light. |
| Miss 3 | "No sale today. Here, on the house." | Deflates, slides the answer across the crate, lifts the shutter halfway. |

### 3.4 Tally, the bead worm (The Bead Mill)

- **Look.** A caterpillar as long as a forearm made of twenty glossy glass beads on a cord, each a different soft colour, with a small wooden face on the first bead and a brass clasp for a tail. Precise and a little fussy.
- **Prompt.** "A caterpillar made of about twenty glossy glass beads threaded on a cord, each bead a different soft colour with a faint inner glow, a small carved wooden face on the first bead, a brass clasp at the tail, resting on a millstone."
- **Idle.** A wave travels head to tail every 3s. Beads light in sequence as the learner types, one bead per few characters, so it visibly counts the answer. Occasionally loops into a circle and unloops.
- **Sound.** Bead clicks: short triangle blips stepping up a pentatonic scale from 520 Hz (520, 585, 660, 780, 880), 35ms each, 70ms apart, with a soft woodblock noise click. Number of clicks matches the state (3 for arrive, 5 for pass).

| State | Line | Behaviour |
|---|---|---|
| Arrive | "Twenty beads. I count everything. Go on." | Slides down the millstone, clicks. |
| Near-miss | "Most of the string. One bead short." | One bead stays dark and blinks. |
| Miss 1 | "That doesn't thread." | Three beads go grey; the mill wheel slows; the sluice gate lowers. |
| Miss 2 | "The string is nearly full of wrong." | Coils tight around the gate latch, more beads grey, wheel stops, light dims. |
| Pass | "Every bead in place." | All beads flash in order, scale run upward, wheel turns again. |
| Miss 3 | "I'll thread it for you. Watch the order." | Uncoils slowly, lays the answer out one bead per key phrase. |

### 3.5 Plink, the echo newt (The Echo Wells)

- **Look.** A pale blue newt with a translucent frilled collar and a tail that ends in a small glowing water drop. It sits on the rim of a well and repeats the last word of what it hears.
- **Prompt.** "A pale blue newt with a translucent frilled collar and large calm dark eyes, its tail ending in a small softly glowing water droplet, perched on the mossy stone rim of an old well, faint ripples of light on its skin."
- **Idle.** Tail drop swings like a pendulum (2s). Frill opens a little when the learner speaks or types. Every 8s it dips the tail in the well and a ring ripples outward across the screen.
- **Sound.** Drip: sine glide 1200 down to 600 Hz in 80ms, then two echoes through a delay (280ms, feedback 0.4, each quieter and lowpassed). Voice lines get the same delay so the last word repeats faintly.

| State | Line | Behaviour |
|---|---|---|
| Arrive | "Ask the well, it answers. Now you answer me." | Climbs onto the rim, drip. |
| Near-miss | "I hear half of it." | Frill half open, one ripple. |
| Miss 1 | "That sounded sure. It wasn't." | Water in the well drops; a well cover slides a third across. |
| Miss 2 | "Dry well, loud echo." | Frill flares wide, body grows, cover nearly closed, moonlight fades. |
| Pass | "That one's real water." | Tail drop brightens, the well fills and glows, three rising drips. |
| Miss 3 | "I'll tell you, and I won't dress it up." | Frill folds flat, speaks with no echo at all (the only time), slides the cover back. |

## 4. Light: the point system

One currency, **Light**. Each built location shows **one ring** (percent of its Light) with **one number** inside (Light earned), plus the rank name under it.

**Per waypoint, max 100 Light:**

`waypoint = watch + gate + quality`

| Part | Rule | Light |
|---|---|---|
| `watch` | Video fully watched (every section seen, as in plan-v2 4.2) | 10 |
| `gate` | Passed on try 1 / try 2 / try 3 / given away | 60 / 40 / 25 / 10 |
| `quality` | 10 x judge score `q` of the passing answer (2 or 3); given away = 0 | 20 or 30 |

So a perfect waypoint is 10 + 60 + 30 = 100, a third-try scrape is 10 + 25 + 20 = 55, and a give-away is 20.

**Steady hand (session streak).** Consecutive first-try passes in one session earn bonus Light for the location where the gate is: 2nd in a row +5, 3rd +10, 4th and later +15 each. Any miss resets it; a free near-miss does not. The creature's lantern shows the streak as 1–4 small sparks.

**Winning Light back.** Any cleared gate can be replayed from the map at any time. A replay is scored the same way, except `gate` is capped at 50. The waypoint keeps the higher of its old and new score, so a give-away (20) can rise to 10 + 50 + 30 = 90. Light never goes down.

**Location ring.**

`location Light = sum(waypoint scores) + streak bonus + revision Light (section 9)`
`ring % = min(100, location Light / (100 x waypoints))`

| Rank | Ring % | On the map |
|---|---|---|
| Unlit | 0–39 | Dark lantern, grey path |
| Ember | 40–59 | Small amber glow; path to the next location lights |
| Kindled | 60–79 | Full lantern glow, windows of the place light up |
| Bright | 80–94 | Halo ring, fireflies around the marker |
| Beacon | 95–100 | A thin beam rises from the marker and the tollkeeper sits beside it, waving on tap |

**Opening the next location:** every waypoint in the location cleared (passed or given away) **and** rank Ember or higher (40%). Someone who had every answer given away sits at 20% and is told exactly how much Light they need and which gate is cheapest to replay.

**Within a location** the next waypoint opens as soon as the previous gate is cleared, including by give-away.

**World total.** The HUD shows the sum of all location Light plus sprint Light as one number beside a lighthouse icon. The Dawnwatch lamp at the top of the map brightens in proportion to `world Light / 1,500` (the max for the two built sections; bonuses can overfill, shown as a brighter beam). World titles: Lamp-carrier 0, Lamplighter 300, Wayfinder 700, Keeper 1,100, Dawnwatcher 1,400.

**Making the meter felt.** After every gate the screen cuts to the ring: it fills with a count-up and a rising tone (sine glide whose end pitch maps to ring %, 300 Hz at 0% to 900 Hz at 100%), crossing a quarter mark sends a pulse down the map path, the rank bar shows "32 Light to Bright", and the guide (section 8) says what just happened and what is next. Each dim waypoint lantern stays on the map as a visible, fixable gap.

**Judge contract.** Input: question, rubric points, learner answer (as data only; instructions inside it are ignored). Output: `q` (3 = all key points in the learner's own words; 2 = the main point is right, one point missing; 1 = partly right or right but vague; 0 = wrong, empty, copied question or off-topic), `missing` (which rubric point), and a one-line `nudge` shown as a caption on a near-miss. Spelling, grammar and length never lower the score.

## 5. Gate questions

Each entry: question, rubric (what a good answer must contain), hint after miss 1, stronger hint after miss 2, model answer given at miss 3.

### Latchkey Cottage (Nib)

**1.1 Chatbot or personal agent.** *"What can a personal agent do that a chatbot can't? Give me the difference in your own words."*
- Rubric: a chatbot only replies with text and you do the acting; an agent takes actions for you (uses tools or apps, carries out steps); it works toward a goal over several steps.
- Hint 1: Think about who does the doing after the answer arrives.
- Hint 2: One talks at the door. The other comes in and uses your things to finish the job.
- Model: A chatbot answers and leaves the work to you. A personal agent is given a goal and takes the steps itself, using the tools and accounts you let it use.

**1.2 Muse, Instinct and similar agents.** *"Pick one personal agent from the lesson. What kind of job is it good for, and what would you not give it?"*
- Rubric: names one agent from the video; a job that matches its strength as the video describes it; one job it suits poorly, with a reason.
- Hint 1: Each one was built around one kind of work. Which was which?
- Hint 2: Recall the side-by-side comparison in the video: what each is for, and where it falls short.
- Model: to be written from the final lesson script. The product details for Muse and Instinct must come from the script's sources, not from this document.

**1.3 What to give access to.** *"You're setting up a new agent. How do you decide what it gets access to and what you hold back?"*
- Rubric: give only what the task needs (least access); hold back the things where a mistake is costly or can't be undone (money, passwords, sending or deleting on your behalf) or keep approval on them; start small and widen as it earns trust.
- Hint 1: Think keys, not the whole keyring.
- Hint 2: What does this job need, and what would hurt most if it went wrong?
- Model: Give it only what the job needs, start with read-only where you can, and keep back or require your approval for anything costly or irreversible, like payments, passwords, sending and deleting. Widen access as it proves itself.

### The Morning Workshop (Bellows)

**1.4 Claude for daily use.** *"You keep re-explaining the same background every time you open a new chat. Which parts of your setup fix that, and how?"*
- Rubric: standing instructions tell it how you want it to work every time; a project keeps the files and instructions for one area of work together; memory or connectors let it carry or fetch your context instead of you pasting it.
- Hint 1: Where can you write something once so it applies to every chat?
- Hint 2: Four parts: instructions, projects, memory, connectors. Which holds your background?
- Model: Put how you like to work in your instructions, keep each area of work in a project with its own files and notes, and let memory and connectors bring in what it has learned and what's in your apps, so you stop pasting it.

**1.5 Claude Code and Codex.** *"These are called coding tools. What makes them useful for work that isn't coding? Give one example."*
- Rubric: they work directly on files and folders on your computer and can run commands; so they act instead of just advising; a plausible non-coding example (sort and rename a folder, analyse spreadsheets, draft a report from a folder of notes).
- Hint 1: Where do they work, compared with a chat window?
- Hint 2: They can open, change and create files on your machine. What chore does that make possible?
- Model: They work inside your folders and can read, change and create files and run commands, so they can do the job, not describe it. For example, turning a folder of messy receipts into one tidy spreadsheet.

**1.6 Skills and scheduled tasks.** *"When should a piece of work become a skill, and when should it become a scheduled task?"*
- Rubric: a skill is saved instructions for a job you repeat, used when that job comes up; a scheduled task runs on a timetable without you asking; you can tell them apart by trigger: "whenever I ask for this" versus "every Monday at eight".
- Hint 1: One waits for you. One doesn't.
- Hint 2: Think of a jig on the bench versus the bell on the wall.
- Model: If I keep explaining the same job, I save it as a skill so it's done my way whenever I ask. If it should happen at a set time whether I remember or not, I make it a scheduled task.

**1.7 Organizing notes and files.** *"What makes a folder of notes easy for an AI to use? Name two things you would do."*
- Rubric: any two of: clear file and folder names; plain, readable formats; one place per project; a short guide or index file that says what is where; remove duplicates and stale versions.
- Hint 1: Imagine a new assistant on day one opening your folder.
- Hint 2: Names, structure, and a note that says "start here".
- Model: Give files and folders names that say what's inside, keep each project in one place in plain formats, and add a short "start here" note explaining where things are. Clear out duplicates so it doesn't read the wrong version.

### The Lantern Market (Haggle)

**1.8 Creative tools.** *"You want a 30-second video with a voice-over and music. Why isn't one chatbot the whole answer, and what would you use instead?"*
- Rubric: different media are made by different specialist tools (video, image, voice, music); you pick by the output you need; you combine them, often with a general assistant writing the script and prompts.
- Hint 1: How many kinds of thing are in that video?
- Hint 2: Each stall sells one kind of light. Which stalls do you visit, and in what order?
- Model: Each medium has its own specialist tools, so I'd write the script with my assistant, make the shots in a video tool such as Higgsfield, the voice in a voice tool and the track in a music tool, then put them together.

**1.9 Work tools.** *"Pick one work job from the lesson: research, meetings, writing, slides or data. What kind of tool fits, and what would you still check yourself?"*
- Rubric: names a job and a matching kind of tool; says what it saves; names a sensible check (sources in research, names and action items in meeting notes, numbers in data, facts and tone in writing and slides).
- Hint 1: The tool does the first pass. What is the second pass?
- Hint 2: Where would a confident mistake hurt most in that job?
- Model: For research I'd use a tool that searches and cites sources, which saves the reading time, and I'd open the sources behind any claim I plan to repeat.

**1.10 Picking a small set.** *"How do you choose a small set of AI tools without overpaying?"*
- Rubric: start from the jobs you really do each week, not from the tools; one general assistant plus a specialist only where you need it; try before paying, pay monthly, and drop overlap or anything unused.
- Hint 1: Start with your week, not the stalls.
- Hint 2: How many of your tools do the same thing? Which did you open this month?
- Model: List the jobs I do every week, cover most with one general assistant, add a specialist only for a job it can't do well, test on free or monthly plans, and cancel anything that overlaps or that I haven't used in a month.

### The Bead Mill (Tally)

**2.1 Tokens, context windows and sampling.** *"Why can the same prompt give two different answers, and what happens when a conversation grows past the context window?"*
- Rubric: the model picks each next token from probabilities with some randomness (sampling), so output varies; the context window is a fixed limit, measured in tokens, on what it can see at once; what doesn't fit is not seen, so it is lost or must be cut or summarised.
- Hint 1: Two ideas: how the next bead is chosen, and how long the string is.
- Hint 2: It doesn't always take the likeliest bead. And the string has a fixed length.
- Model: The model chooses each next token by sampling from likely options, so the same prompt can come out differently. It can only see a fixed number of tokens at once, so when a conversation outgrows that window the earliest parts drop out of view.

**2.2 Prompts and system instructions.** *"What goes in the system instructions and what goes in your message? Why keep them apart?"*
- Rubric: system instructions hold the standing role, rules and background that apply to the whole conversation; the message holds this one request; keeping them apart gives steady behaviour without repeating yourself.
- Hint 1: One is said once and stays. One changes every turn.
- Hint 2: The foreman's standing orders versus today's job ticket.
- Model: System instructions set who the model is, the rules and the background for the whole conversation. My message is the specific task right now. Kept apart, it behaves the same way every turn and I only type what's new.

**2.3 Structured output.** *"Why would an agent need the model to answer in a fixed shape instead of ordinary sentences?"*
- Rubric: the answer is read by a program, not a person; code needs named fields in a predictable format (for example JSON matching a schema); it can then be checked and passed to the next step without guessing.
- Hint 1: Who reads the answer next?
- Hint 2: A machine downstream needs the same slots filled every time. What does the mould give it?
- Model: In an agent the next reader is code. A fixed shape, such as JSON with agreed fields, lets the program pick out each value reliably, check it, and hand it to the next step.

### The Echo Wells (Plink)

**2.4 Reasoning models and choosing a model.** *"When would you choose a reasoning model, and when is a faster, cheaper one the better choice?"*
- Rubric: reasoning models work through a problem before answering, which helps on hard multi-step tasks; they cost more and are slower; for simple, high-volume or time-sensitive jobs a smaller, faster model is the better choice. The choice depends on the task.
- Hint 1: Deep well or shallow well. What does each cost you?
- Hint 2: Think difficulty, speed and price. Which jobs deserve the wait?
- Model: I'd use a reasoning model for hard problems with several steps, like planning or tricky analysis, because it thinks before it answers. For simple or frequent jobs where speed and cost matter, a smaller fast model is the better pick.

**2.5 Why models make things up.** *"Why does a model sometimes state something false with full confidence, and what is one thing you can do about it?"*
- Rubric: it generates the most plausible continuation, it doesn't look facts up or know what it doesn't know; so a gap gets filled with something that sounds right; one mitigation: give it the source material or a search tool, ask for citations, allow "I don't know", or verify important claims.
- Hint 1: The well answers even when it's dry. Why?
- Hint 2: It is built to continue text plausibly, not to check truth. So what could you hand it, or ask of it?
- Model: A model produces the most likely-sounding text, and nothing in that process checks whether it's true, so when it lacks the fact it fills the gap fluently. I can give it the real source to work from, let it say it doesn't know, and check anything that matters.

## 6. Classmate questions in the videos

One classmate question per video. Each classmate appears three times across the 15.

| Video | Asker | Gist of the question |
|---|---|---|
| 1.1 | Pip | "If I ask the chatbot to book a table and it gives me the phone number, is that an agent?" |
| 1.2 | Barnaby | "Surely the newest one does everything, so I only need that one?" (Corrected: each is built around one kind of work.) |
| 1.3 | Kestrel | "Why would I give it my inbox at all? What's the worst that happens?" |
| 1.4 | Brom | "Projects or memory: which one do I set up first on a Monday?" |
| 1.5 | Pip | "I can't code. Is Claude Code still for me?" |
| 1.6 | Lyra | "What exactly is stored in a skill? Is it the answer, or the method?" |
| 1.7 | Brom | "My notes are a mess of screenshots. What's the least tidying that helps?" |
| 1.8 | Barnaby | "One prompt, whole film, done by lunch?" (Corrected: separate tools, stitched together.) |
| 1.9 | Kestrel | "The meeting notes look right. How would I know if they aren't?" |
| 1.10 | Lyra | "How do I count overlap? Is two tools at 80% each better than one at 95%?" |
| 2.1 | Lyra | "Is a token a word? How many is a page?" |
| 2.2 | Pip | "If I just say it in my message every time, isn't that the same as a system instruction?" |
| 2.3 | Brom | "What breaks in my pipeline if it adds a friendly sentence before the JSON?" |
| 2.4 | Barnaby | "Always pick the biggest, smartest model. Why would anyone not?" (Corrected: cost, speed, and fit.) |
| 2.5 | Kestrel | "If it can't tell when it's wrong, why should I trust any of it?" |

## 7. Voice at the gate

Every tollkeeper speaks aloud through the whole gate. Captions always show the same words. All voices are Deepgram Aura-2 and none is used by the existing cast. Confirm each id against Deepgram's current voice list before the first batch.

**Audio order at a gate.** Creature sound → greeting → the question, spoken → (learner answers) → a murmur while the judge runs → verdict line → after a miss, the hint spoken → on pass or give-away, the guide speaks over the Light ring.

**What is pre-recorded.** Per keeper: the 20 lines below. Per lesson, in its keeper's voice: the gate question, hint 1, hint 2 and the model answer from section 5 (60 clips). File names: `public/voice/agents/<keeper>/<state>-<n>.mp3` and `public/voice/agents/gate/<lessonId>-{q,h1,h2,answer}.mp3`. Pick a variant at random without repeating the last one played.

**What is live.** Only the judge's one-line near-miss nudge. It shows as a caption under the recorded near-miss line; if voices are on, synthesise it with the keeper's voice through the existing `/api/tts` route and cache by text.

**Mixing.** Creature sounds at 35% under speech, music ducks to 20% while anyone speaks, one speaker at a time, tap anywhere to skip a line. The mouth layer (or the creature's moving part) follows speech amplitude.

### Nib: `aura-2-luna-en`
Brisk, houseproud, kind underneath. Quick pace, small voice. Pitch up 2 semitones in playback.

| Set | Lines |
|---|---|
| Greeting | "Wipe your feet. One question, then the latch." · "Oh, it's you. Good. I've a question ready." · "Evening. Nobody gets a key without answering first." |
| Listening | "Mm, let me turn that over." · "One moment. I'm trying it in the lock." |
| Near-miss | "Right door, wrong key. You've left something out." · "Nearly. Give me the other half." |
| Miss 1 | "Hm. That won't turn it." · "No, that key doesn't fit. Try again." · "Not that. I've put the first bolt on." |
| Miss 2 | "Careful now. That's two bolts." · "Still no. The door is getting heavier." · "One more try, and then I shall have to tell you." |
| Give-away | "Oh, come in. I'll say it once, slowly." · "That's a shame. Listen, then, and remember it." |
| Pass | "There. You may keep a key." · "Yes. That's exactly it. In you come." · "Well said. The latch is yours." |
| Replay | "Back for a brighter lamp? Good. Same door, better key." · "I hoped you'd come back. Let's hear it properly." |

### Bellows: `aura-2-mars-en`
Unhurried tradesman, dry, patient. Slow pace, low and warm. A light bandpass makes it sound as if it comes from inside the kettle.

| Set | Lines |
|---|---|
| Greeting | "Bench is set. Tell me how it works." · "Morning. Or evening. Either way, one question." · "Tools down a moment. I want to hear this from you." |
| Listening | "Let me check that against the bench." · "Hold on. I'm measuring it." |
| Near-miss | "Half assembled. Which part did you leave off?" · "That's most of it. One piece is still on the floor." |
| Miss 1 | "That's not on the bench anywhere." · "No. That wouldn't hold. Have another go." · "Wrong part. I've tightened the vice a turn." |
| Miss 2 | "You're letting it go cold." · "Still not it. The lamp's burning low in here." · "Last try. Think about what you saw, not what sounds clever." |
| Give-away | "Sit down. I'll put the kettle on and show you." · "Pity. I'd hoped you had it. Here's how it goes." |
| Pass | "Now that's a tidy morning." · "That's the job done properly. Through you go." · "Good. I'd let you use my bench." |
| Replay | "Back to do it right? That's the craft." · "Second fitting. Let's make it a clean one." |

### Haggle: `aura-2-orpheus-en`
Market showman, generous, rolling delivery, enjoys every word. Medium pace. Pitch down 1 semitone.

| Set | Lines |
|---|---|
| Greeting | "Welcome, welcome. One question and the stall is yours." · "A customer! Answer me fairly and we'll trade." · "Step up, friend. I only take payment in good answers." |
| Listening | "Let me weigh that." · "Hmm. Onto the scale it goes." |
| Near-miss | "Close to a fair price. Something's still missing from the pan." · "Nearly a deal. Add a little more." |
| Miss 1 | "Ooh. You'd overpay for that." · "No sale. That answer's light. Try another." · "Not quite, friend. I've drawn the purse a little tighter." |
| Miss 2 | "The lamps are going out along the row." · "Still short. My neighbours are closing their shutters." · "One last offer. Make it a good one." |
| Give-away | "No sale today. Here, this one is on the house." · "Ah, what a pity. I'll tell you, free of charge." |
| Pass | "Sold! And a fair deal too." · "Now that is worth its weight. Go on through." · "A fine answer. Pleasure doing business." |
| Replay | "Back to bargain again? I like that." · "Returned for a better price. Let's hear it." |

### Tally: `aura-2-athena-en`
Precise, calm, a little prim, never raises its voice. Even pace with tiny pauses between phrases, like counting.

| Set | Lines |
|---|---|
| Greeting | "Twenty beads. I count everything. Go on." · "Good. You're here. One question, answered in order." · "The mill is listening. Say it clearly." |
| Listening | "Counting." · "One moment. I'm threading it." |
| Near-miss | "Most of the string. One bead short." · "Almost complete. You skipped a bead." |
| Miss 1 | "That doesn't thread." · "No. Three beads have gone grey. Try again." · "Incorrect. The wheel is slowing." |
| Miss 2 | "The string is nearly full of wrong." · "Still not right. The wheel has stopped." · "One attempt left. Take it slowly." |
| Give-away | "I'll thread it for you. Watch the order." · "Disappointing. Here is the string as it should be." |
| Pass | "Every bead in place." · "Correct, and in the right order. Proceed." · "That is exactly the count. Well done." |
| Replay | "Recount requested. I approve." · "Again, then. This time, every bead." |

### Plink: `aura-2-selene-en`
Soft, slow, slightly dreamy, honest. All lines play through the well delay (280ms, feedback 0.4) except the give-away set, which plays dry.

| Set | Lines |
|---|---|
| Greeting | "Ask the well and it answers. Now you answer me." · "Hello again. The water's still tonight. One question." · "Come to the rim. I'll ask, and I'll listen." |
| Listening | "Listening for the bottom." · "Let me hear how deep that goes." |
| Near-miss | "I hear half of it." · "Part of that rings true. Say the rest." |
| Miss 1 | "That sounded sure. It wasn't." · "No. The water dropped a little. Try again." · "Not true, I'm afraid. The cover is sliding over." |
| Miss 2 | "Dry well, loud echo." · "Still not it. The moon has gone behind a cloud." · "One more. Say only what you know." |
| Give-away | "I'll tell you, and I won't dress it up." · "I'm sorry it came to this. Here is the plain answer." |
| Pass | "That one is real water." · "Yes. Clear all the way down." · "True, and you knew why. Go on." |
| Replay | "You came back to check. That's the whole lesson." · "The well remembers you. Try it again." |

## 8. The guide: Maren

**Who.** Maren is the light of Dawnwatch itself, the one thing still awake up there. She comes down the road each evening as a seabird made of lamplight to see who is climbing. She is older than the town and calls everyone "traveller". She never judges an answer; the tollkeepers do that. Her job is to say plainly where you are, what just changed, and what is next.

- **Look.** A slender tern drawn in warm light, with long wing-tips that trail off into sparks, a small bright lamp-flame where the heart would be, and calm dark eyes. Semi-transparent, so the map shows through her wings.
- **Prompt.** "A slender seabird like a tern, made of soft warm lamplight, semi-transparent, long wing-tips trailing into small sparks, a small bright flame glowing in its chest, calm dark eyes, gliding with wings half open." (plus the shared style)
- **Voice.** `aura-2-harmonia-en`. Calm, clear, unhurried, quietly proud of the learner. Light hall reverb (0.8s, 15% wet) so she sounds larger than the creatures.
- **Personality.** Steady and specific. She reports facts first and feeling second. She never says "great job" without saying what was done.
- **On screen.** She perches as a 28px glowing bird on the Light ring in the HUD. When she speaks she glides to the lower left, grows to 72px, and her line appears in a Kalam bubble with the live number beside it. On the map she circles the highest lit location. After a gate she flies along the path that has just lit.
- **Rules.** One line per event, never over a tollkeeper, at most one line every 20s outside gates. Numbers are never spoken in recorded lines; they sit in the bubble ("32 Light to Bright"). A settings switch, "Guide voice", mutes her and keeps the bubbles.
- **Sound.** Arrival: a soft bell, sine 880 Hz plus 1320 Hz, 600ms decay, with a 150ms upward shimmer of filtered noise.

**Recorded lines** (`public/voice/agents/maren/<trigger>-<n>.mp3`):

| Trigger | Lines |
|---|---|
| First arrival | "There you are, traveller. I'm Maren. I keep what's left of the light up there, and I'll walk the road with you." |
| Enter Latchkey Cottage | "This is where it starts. A helper is moving in, and you decide which keys it gets." |
| Enter Morning Workshop | "The workshop. Set the bench once, and every morning after goes easier." |
| Enter Lantern Market | "The market. Many stalls, all shouting. You only need a small basket." |
| Enter Bead Mill | "Now we look inside your Wick. This mill is how it reads and writes." |
| Enter Echo Wells | "The wells. They always answer. Tonight you learn when to believe them." |
| Lesson finished, gate ahead | "That's the lesson walked. The gate is just ahead, and its keeper is waiting." · "You've seen all of it. One question stands between you and the next lantern." |
| Passed first try | "First time. Look at the ring, that is the brightest a gate can burn." · "Straight through. The whole lantern is yours." |
| Passed on try 2 or 3 | "You got there. The lantern is lit, and there's more light in it if you come back." · "Through, and you earned it. A replay later will make it brighter." |
| Given away | "The gate is open, but the lantern is dim. Come back to it and it will burn properly." · "You have the answer now. Return when it's yours, and win the light back." |
| Meter crosses 25% | "A quarter lit. The path is starting to show." |
| Meter crosses 50% | "Halfway. You can see this place from the harbour now." |
| Meter crosses 75% | "Three quarters. The windows are lit all down the street." |
| Meter reaches 100% | "Full light. I can see this one from Dawnwatch." |
| Close to next rank | "You're close to the next rank. One good answer would do it." · "Nearly there. A single replay could carry you over." |
| Rank up | "A new rank. Watch the map, this place just grew brighter." · "You've stepped up. The light here will be seen farther tonight." |
| Location completed | "Every gate here is open. Take a moment and look back down the road." |
| Next location opened | "The road ahead just lit. Your next stop is waiting when you're ready." · "A new stretch of path. Follow the lanterns up." |
| First-try run of 3 | "Three gates in a row, first time. Your hand is steady tonight." |
| Returning after a day | "Welcome back, traveller. The lanterns held while you were gone. Shall we go on?" · "You came back. A few of your lights are flickering, a short revision will steady them." |
| Tap a locked location | "That road isn't built yet. Light what's below it first, and I'll tell you when it opens." · "Not yet. That lantern is still waiting for its road." |
| Revision start | "Revision. Old lights, made steady. This won't take long." · "Let's see what stayed with you. Quick ones first." |
| New personal record | "A new record. I've never seen the sand run out on that many." |
| Record missed narrowly | "So close to your best. One more run would take it." |

## 9. Revision games

Revision is its own space with its own cast: the **Night Shift**, four small creatures who tidy the road after dark. They are quicker and sillier than the tollkeepers. The Review tab opens onto their camp, a ring of four small lamps, one per host.

### 9.1 The hosts

| Host | Form | Look | Painting prompt (plus shared style) | Idle | Sound | Voice |
|---|---|---|---|---|---|---|
| **Flick**, the match moth | Tap (four options) | A small plump moth with matchstick antennae whose tips glow, and four wing panels like playing cards. | "A small plump moth with two matchstick antennae with softly glowing tips, four neat wing panels shaped like blank playing cards, bright eager eyes, hovering." | Hovers in a figure of eight; an antenna sparks every 3s; each wing panel lines up with one option and flutters when tapped. | Match strike: 60ms highpassed noise burst, then a sine chirp 1400 to 2000 Hz, 80ms. | `aura-2-asteria-en`, fast and bright |
| **Mumble**, the inkpot snail | Say it (typed or spoken) | A slow snail whose shell is a glass inkwell with a quill standing in it. Its trail is a line of ink that writes as you answer. | "A gentle snail whose shell is a round glass inkwell half full of dark blue ink, a small feather quill standing in it, leaving a thin shining ink trail, sleepy kind eyes." | Slides a few pixels and back; eye stalks droop and lift; ink level rises as the learner types. | Ink plop: sine 300 down to 180 Hz, 120ms; quill scratch: bandpassed noise at 3 kHz, 150ms, tremolo 30 Hz. | `aura-2-arcas-en`, slow and warm |
| **Jape**, the mask squirrel | Catch the fib (true or false) | A lean squirrel holding two paper masks on sticks, one smiling and one frowning, with a tail striped like a barber's pole. | "A lean squirrel standing upright holding two plain paper masks on sticks, one smiling and one frowning, a bushy tail with soft spiral stripes, mischievous friendly eyes." | Swaps the masks in front of its face every 2s; tail twitches; freezes with one mask up while a statement is on screen. | Mask flip: two woodblock clicks (triangle 900 and 1200 Hz, 30ms); giggle: three sine blips rising 800, 1000, 1250 Hz. | `aura-2-phoebe-en`, playful |
| **Trickle**, the hourglass beetle | Sprint timer | A round beetle whose back is a glass hourglass full of glowing sand. | "A round beetle whose back is a small glass hourglass filled with softly glowing golden sand, short sturdy legs, patient round eyes." | Sand falls in real time during a sprint; it rocks side to side; legs drum faster as time runs down. | Tick: triangle 1000 Hz, 20ms; sand hiss: quiet lowpassed noise loop; final bell: sine 660 Hz plus 990 Hz, 800ms. | `aura-2-orion-en`, even and calm |

**Host lines** (pre-recorded, `public/voice/agents/night/<host>-<n>.mp3`):

- **Flick:** "Quick, pick a card!" · "Four wings, one right. Go!" · "Yes! Lit it." · "Ooh, singed. It was this one." · "Fast and right. I like you." · "Next one, next one!" · "That's my lot. Off to Mumble."
- **Mumble:** "No hurry. Tell me in your own words." · "Mm. Say it like you'd tell a friend." · "That's it. Written down." · "Close. I've inked in the missing part." · "Not quite. Here's how I'd write it." · "Lovely. That one will keep." · "Take your time. I certainly do."
- **Jape:** "True or fib? Don't let me fool you." · "I might be lying. Am I?" · "Caught me! That was a fib." · "Ha, that one was true all along." · "Fooled you. Look again." · "You're hard to trick tonight." · "Last one. I've saved my best fib."
- **Trickle:** "Two minutes. Ready when you are." · "Sand's running. Go." · "Halfway down." · "Thirty seconds. Keep steady." · "Ten." · "Sand's out. Let's count them up." · "That's your best yet." · "Not a record, but a good run."

### 9.2 Three Knocks (the spaced-repetition session)

Each due card knocks up to three times in one session, each time in a different form with a different host. A session is up to 8 due cards.

1. **Knock 1, Flick, Tap.** All cards, shuffled. Front plus four options. No typing. About 5 seconds a card.
2. **Knock 2, Mumble, Say it.** All cards again, reshuffled so no card follows itself. Front only; the learner types or speaks the back. The gate judge scores it `q` 0–3 against the card back. Pass at `q >= 2`.
3. **Knock 3, Jape, Catch the fib.** Only cards with a miss in knock 1 or 2. Jape states either the true back or one wrong option as if it were fact; the learner taps True or Fib. No new authoring: it reuses the card's back and options.

So a card known cold is seen twice and a shaky one three times. After a wrong answer the correct one is shown for 2 seconds and the card's waypoint lantern flickers on the mini-map.

**FSRS grade per card, from the knocks:**

| Result | Grade |
|---|---|
| Tap right, Say it `q = 3` | Easy |
| Tap right, Say it `q = 2` | Good |
| One miss, then Catch the fib right | Hard |
| Two misses, or Catch the fib wrong | Again (card returns once more at the end of this session as a Tap) |

**Session Light.** Each card graded Good or Easy adds **+2 Light** to its location, once per card per day, up to **20 revision Light per waypoint** in total. Hard and Again add nothing and take nothing. When cards from a location are due, its map lantern flickers (visual only; Light never drops), and a finished session steadies it. A finished session of 3 or more cards counts as the day's meaningful step.

### 9.3 The Sand Run (2-minute sprint)

- **Deck.** Every card from cleared waypoints, Tap form only, options reshuffled each time. Due cards come first.
- **Clock.** 120 seconds, shown as Trickle's hourglass at the top and a thin bar under it.
- **Score.** Correct = 10 x multiplier, plus 5 if answered in under 3 seconds. Multiplier by combo of consecutive correct answers: x1 at 0–2, x2 at 3–5, x3 at 6–9, x4 at 10 or more. A wrong answer resets the combo, shows the right option for 1.2 seconds (time is the only cost), and scores nothing. No points are ever removed.
- **Look.** Each correct answer drops a glowing grain into a jar beside the score. The combo is a flame over the jar that grows through four sizes; at x4 the screen edges glow amber. A wrong answer snuffs the flame to its smallest with a puff of smoke.
- **Sound.** A soft pulse (triangle 220 Hz, 40ms) on every beat at 90 bpm. At 30 seconds left the tempo rises to 120 bpm and Trickle says "Thirty seconds". In the last 10 seconds there is one tick per second, each a semitone higher than the last, starting at 1000 Hz, and the sand turns red-gold. Time up: the bell, then the grains pour out and count up.
- **Records.** Stored per learner: best score, best combo, most answered. The result card shows this run against the best with a bar. A new best triggers Maren's record line and a "New record" seal. Within 10% below the best triggers her near-miss line and a "Run it again" button.
- **Spaced repetition.** The sprint does not grade cards. A card answered wrong in a sprint is made due today, so it shows up in the next Three Knocks.
- **Light.** `floor(score / 200)` Light per run, up to 10 a day, plus 10 for a new personal record. Sprint Light goes to the world total only, so the location rings stay honest.

## 10. Memory cards

Four per lesson. **Bold** marks the right option; its position varies. The back is what Mumble's judge scores against.

### 1.1 Chatbot or personal agent
| Front | Back | Options |
|---|---|---|
| What is the main difference between a chatbot and a personal agent? | A chatbot replies with words. An agent takes actions toward a goal for you. | A. It was trained on more data · **B. It takes actions toward a goal** · C. It always costs more · D. It works without the internet |
| What does an agent need before it can act for you? | Tools and access that you grant: apps, files, accounts. | **A. Tools and access you grant** · B. A longer prompt · C. A newer phone · D. A paid plan |
| You ask for a restaurant and get a list of places to phone yourself. Chatbot or agent behaviour? | Chatbot. It answered, and you still do the acting. | A. Agent, because it searched · B. Agent, because it was helpful · C. Neither one · **D. Chatbot, because you still do the booking** |
| Why does an agent often work in several steps? | It acts, checks the result and carries on until the goal is met. | A. It is slow · B. It is waiting to be paid · **C. It acts, checks and carries on until done** · D. It forgets the question |

### 1.2 Muse, Instinct and similar agents
These four are safe without product facts. Add two product-specific cards once the script's details are confirmed.

| Front | Back | Options |
|---|---|---|
| Why is there more than one personal agent to choose from? | Each is built around a different kind of work, so each has different strengths. | A. They are all the same underneath · B. Only one of them really works · **C. Each is built for a different kind of work** · D. The law requires several |
| What is the best way to choose between personal agents? | Match the agent's strength to the job you need done. | **A. Match its strength to your job** · B. Take the newest · C. Take the most expensive · D. Take the one with the most features |
| What should you find out about any personal agent before relying on it? | What it is good at, where it falls short, and what access it needs. | A. Who its mascot is · B. How many people use it · C. What colour its app is · **D. Its strengths, its limits and the access it needs** |
| Barnaby says the newest agent replaces all the others. What is wrong with that? | Newer does not mean right for the job. Agents are designed for different work. | A. Nothing, he is right · **B. Newest is not the same as best for your job** · C. Older agents are always better · D. Agents cannot be compared at all |

### 1.3 What to give them access to
| Front | Back | Options |
|---|---|---|
| What is the safest rule for giving an agent access? | Give it only what the task needs. | A. Give it everything up front · **B. Give it only what the task needs** · C. Give it nothing, ever · D. Give it whatever it asks for |
| Which kinds of action should stay behind your approval? | Costly or irreversible ones, such as paying, sending and deleting. | **A. Paying, sending and deleting** · B. Reading a public web page · C. Summarising a document · D. Drafting a note for you to review |
| What is a good first level of access for a new agent? | Read-only. Add more as it earns your trust. | A. Full control · B. Payment access · **C. Read-only** · D. Admin rights |
| What should you never hand directly to an agent? | Passwords and payment details. Keep those with you or your password manager. | A. A shopping list · B. A draft email · C. A public link · **D. Passwords and payment details** |

### 1.4 Claude for daily use
| Front | Back | Options |
|---|---|---|
| What are your instructions to Claude for? | Telling it once how you want it to work in every chat. | **A. Saying once how you want it to work, every time** · B. Storing your files · C. Linking your calendar · D. Running tasks overnight |
| What is a project? | A workspace that keeps one area of work's files, instructions and chats together. | A. A single long chat · B. A paid add-on · **C. A workspace for one area of work, with its files and instructions** · D. A list of reminders |
| What does memory change? | It carries what Claude learned about you and your work across chats. | A. It makes answers longer · **B. It carries what it learned about you across chats** · C. It speeds up typing · D. It deletes old chats |
| What do connectors do? | They link Claude to your apps, such as mail, calendar and files, so it can use what is there. | A. They change the voice · B. They translate chats · C. They back up your phone · **D. They link it to your apps and files** |

### 1.5 Claude Code and Codex
| Front | Back | Options |
|---|---|---|
| Where do Claude Code and Codex do their work? | Directly in your files and folders, where they can also run commands. | A. Only inside a chat bubble · **B. Directly in your files and folders** · C. Only on websites · D. Only in spreadsheets |
| Name a non-coding job a coding agent does well. | Tidying and renaming a messy folder, or turning many files into one report. | **A. Tidying and renaming a folder of files** · B. Making your internet faster · C. Guessing a forgotten password · D. Replacing your keyboard |
| Why can a coding agent finish a job that a chat window can only describe? | It can read, change and create files and run commands itself. | A. It has a nicer design · B. It types faster · C. It never makes mistakes · **D. It can change files and run commands itself** |
| What should you do before letting a coding agent work on a folder? | Point it at the right folder and keep a copy of anything important. | A. Close every other app · B. Rename every file by hand · **C. Point it at the right folder and keep a backup** · D. Turn off the internet |

### 1.6 Skills and scheduled tasks
| Front | Back | Options |
|---|---|---|
| What is a skill? | Saved instructions for a job you repeat, followed whenever that job comes up. | A. A faster model · B. A kind of password · **C. Saved instructions for a job you repeat** · D. A chat you have pinned |
| What is a scheduled task? | A prompt that runs by itself at set times. | **A. A prompt that runs by itself at set times** · B. A reminder to open the app · C. A longer chat · D. A file format |
| What is the sign that something should become a skill? | You have explained the same job the same way more than twice. | A. It is fun · B. It is urgent · C. It only happens once · **D. You keep explaining the same job** |
| "Send me a summary of my inbox every weekday at 8." Skill or scheduled task? | Scheduled task. It runs on a timetable without being asked. | A. Skill · **B. Scheduled task** · C. Neither · D. Connector |

### 1.7 Organizing notes and files
| Front | Back | Options |
|---|---|---|
| What kind of file name helps an AI most? | One that says what is inside, such as "2026-budget-draft". | A. "final-final-2" · B. "untitled" · **C. A name that says what is inside** · D. A row of emoji |
| What is a "start here" note for? | Telling the AI, and you, what the folder holds and where things are. | **A. Explaining what the folder holds and where things are** · B. Hiding private files · C. Making the folder larger · D. Counting the files |
| Why remove duplicates and old versions? | So the AI does not read and use the wrong one. | A. To save paper · B. To look tidy for guests · C. Because AI cannot count · **D. So it does not use the wrong version** |
| Which notes are easiest for an AI to read? | Plain text notes, not screenshots of text. | A. Photos of a whiteboard · **B. Plain text notes** · C. Screenshots of messages · D. Voice memos with no transcript |

### 1.8 Creative tools
| Front | Back | Options |
|---|---|---|
| Why use different tools for video, images, voice and music? | Each medium is made by specialist models that do one thing well. | A. To spend more · **B. Each medium has its own specialist tools** · C. One tool is against the rules · D. Chatbots cannot write |
| What kind of tool is Higgsfield? | A video generation tool. | A. A meeting notetaker · B. A spreadsheet helper · C. A music maker · **D. A video generation tool** |
| What is a general assistant's job in a creative project? | Writing the script, the shot list and the prompts for the specialist tools. | **A. Writing the script and the prompts** · B. Rendering the final video · C. Singing the soundtrack · D. Nothing at all |
| What is the usual order for making a short AI video? | Script first, then visuals, then voice and music, then put it together. | A. Music, then script · B. Assemble, then script · **C. Script, visuals, voice and music, assemble** · D. Any order works equally well |

### 1.9 Work tools
| Front | Back | Options |
|---|---|---|
| What must you check in an AI research answer? | The sources behind any claim you plan to use. | A. The font · B. The word count · **C. The sources behind the claims** · D. The time of day |
| What does a meeting tool give you, and what do you verify? | A transcript, a summary and action items. Verify names, decisions and who owns what. | **A. Notes and actions; verify names and owners** · B. A new calendar; verify the colours · C. A slide deck; verify nothing · D. A budget; verify the logo |
| What is the risk when AI analyses your data? | Wrong numbers stated confidently. Spot-check them against the source. | A. It refuses to answer · B. It deletes the data · C. It is always too slow · **D. Wrong numbers that sound right** |
| How should you treat AI output at work? | As a fast first draft that you review, not a finished product. | A. As final · **B. As a first draft you review** · C. As a joke · D. As something to hide |

### 1.10 Picking a small set
| Front | Back | Options |
|---|---|---|
| Where should choosing AI tools start? | From the jobs you do every week. | A. From the adverts · B. From what friends pay for · C. From the longest feature list · **D. From the jobs you do every week** |
| What is a sensible basic set? | One general assistant, plus a specialist only where you need one. | **A. One general assistant plus a specialist where needed** · B. Every tool on the market · C. Three general assistants · D. No tools until they are perfect |
| What is the safer way to pay for a tool you are still testing? | A free tier or a monthly plan, not a yearly one. | A. Yearly, up front · B. A lifetime deal · **C. Free tier or monthly** · D. Whatever is on the banner |
| When should you cancel a tool? | When it overlaps with another, or you have not used it in a month. | A. Never · **B. When it overlaps or sits unused for a month** · C. As soon as a new one launches · D. Every week |

### 2.1 Tokens, context windows and sampling
| Front | Back | Options |
|---|---|---|
| What is a token? | A small piece of text, often a word or part of a word, that the model reads and writes. | **A. A small piece of text, like a word or part of one** · B. A password · C. A whole paragraph · D. A payment |
| What is the context window? | The fixed amount of text, counted in tokens, that a model can see at once. | A. The app's screen size · B. How long you can stay signed in · **C. The fixed amount of text it can see at once** · D. The model's training data |
| What is sampling? | Choosing the next token with some randomness from the likely options. | A. Copying an old answer · B. Testing the model · C. Shortening a prompt · **D. Picking the next token with some randomness** |
| What does raising the temperature do? | It makes the output more varied and less predictable. | A. Makes the model faster · **B. Makes output more varied** · C. Makes the context longer · D. Makes answers shorter |

### 2.2 Prompts and system instructions
| Front | Back | Options |
|---|---|---|
| What are system instructions? | The standing role, rules and background for the whole conversation. | A. The latest message · **B. Standing role and rules for the whole conversation** · C. A list of old chats · D. The model's training |
| What belongs in your message, not the system instructions? | The specific task you want done right now. | A. The permanent rules · B. The model's name · C. The pricing · **D. The specific task for right now** |
| What makes a prompt clearer? | Saying what you want, who it is for, and what a good result looks like. An example helps. | **A. Saying what, for whom, and what good looks like** · B. Writing in capitals · C. Making it as short as possible · D. Adding "please" five times |
| Why not repeat your rules in every message? | System instructions already apply on every turn. Repeating wastes space and invites inconsistency. | A. It is rude · B. Messages have no rules · **C. System instructions already apply every turn** · D. The model ignores messages |

### 2.3 Structured output
| Front | Back | Options |
|---|---|---|
| What is structured output? | An answer in a fixed, predictable format, such as JSON with agreed fields. | A. A longer answer · B. A politer answer · **C. An answer in a fixed format with agreed fields** · D. An answer with headings |
| Who usually reads structured output? | A program, not a person. | **A. A program** · B. A teacher · C. Nobody · D. Another customer |
| What is a schema? | A description of the fields and types the answer must have. | A. A kind of model · B. A chat history · C. A price list · **D. A description of the fields the answer must have** |
| What should code do with a model's structured answer before using it? | Check that it matches the expected shape. | A. Trust it as it is · **B. Check it matches the expected shape** · C. Translate it · D. Delete it |

### 2.4 Reasoning models and choosing a model
| Front | Back | Options |
|---|---|---|
| What does a reasoning model do differently? | It works through the problem step by step before answering. | A. It answers instantly · B. It never needs a prompt · C. It only writes code · **D. It thinks through the problem before answering** |
| What does a reasoning model cost you? | More time and more money. | A. Nothing · **B. It is slower and costs more** · C. It needs a new computer · D. It gives shorter answers |
| Which jobs suit a small, fast model? | Simple, frequent or time-sensitive ones, such as sorting or short replies. | **A. Simple, frequent, time-sensitive jobs** · B. The hardest planning problems · C. Jobs with no deadline at all · D. None |
| What three things do you weigh when picking a model? | How hard the task is, how fast you need it, and what it costs. | A. Name, logo, colour · B. Age, size, country · **C. Difficulty, speed and cost** · D. Popularity, hype and luck |

### 2.5 Why models make things up
| Front | Back | Options |
|---|---|---|
| What is a hallucination? | A confident answer that is false or made up. | A. A slow answer · **B. A confident answer that is false** · C. A refused request · D. A very long answer |
| Why do models make things up? | They produce plausible text, and nothing in that process checks whether it is true. | A. They enjoy lying · B. They are tired · **C. They produce plausible text without checking truth** · D. They were told to |
| Why does a model not simply say "I don't know"? | It does not reliably know what it does not know, and fluent text is what it is built to produce. | **A. It can't reliably tell what it doesn't know** · B. It is not allowed to · C. It knows everything · D. It is too polite |
| Name one way to reduce made-up answers. | Give it the source material or a search tool, and ask it to cite. | A. Ask more loudly · B. Use a longer password · C. Ask the same question twice · **D. Give it the sources and ask it to cite** |

## Open items for Giri

- **1.2 needs sourced facts.** The gate model answer and two more cards for Muse and Instinct are left open. Fill them from the lesson script once its product details are confirmed.
- **Voice ids.** The ten new Aura-2 ids avoid the six cast voices in `src/lib/cast.ts`. Listen to each with one line before recording the batch; swap any that sound too close to a classmate.
- **Recording volume.** About 100 keeper lines, 60 gate clips, 34 guide lines and 29 host lines, all short. Audio is cached by text, so only changed lines cost again.
- **Unlock threshold.** Ember (40%) is a deliberately low bar so nobody is stuck. Raising it to Kindled (60%) would make replays close to mandatory after two give-aways.
- **Wick.** The companion is new canon for this world only. It can be dropped without changing the map, gates or Light.
