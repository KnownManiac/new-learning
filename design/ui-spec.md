# UI spec — Night Lantern (B)

Mobile-first. `phone` <768px (designed at 390); `desk` ≥1024px. 768–1023 uses the phone layout centred at 560px.

## 0. Tokens

Keep `theme-B.css` (`--t --mut --xp --xpt --streak --ring --shard --done --cur --lock`). Add:

- `--bg #0B1426`, `--bg-2 #0F1B33` (opaque surface), `--body #D9D2C2`, `--on-xp #1A1408`, `--bad #FF7A8A`, `--board #F6EFDD`, `--ink #1F2A44`
- `--glass`: the theme's card recipe. Glass only over the map; elsewhere cards are `--bg-2` with the same border.
- Cast: `--c-quill #F2B95A`, `--c-pip #9BD27A`, `--c-lyra #B9A2F0`, `--c-brom #E59A6B`, `--c-kestrel #6FD3E8`, `--c-barnaby #FF7A8A`
- Radii: 8 chip, 10 button, 14 card, 20 sheet, 999 pill. 4-pt grid; gutter 16 phone / 24 desk; card padding 16; card gap 12.
- z: map 0, markers 10, cards 20, HUD/nav 30, tutor 40, sheet/modal 50, toast 60, victory 70.

**Type** (phone/desk px): Fraunces 600 — display 28/36, h1 22/28, h2 18/22. Space Grotesk — eyebrow 500 11 uppercase .08em, numerals 600 14, button 700 15. Nunito — body 500 15/22 (desk 16/24), small 13/18. Kalam 400 17/23 — character speech only.

## 1. App shell

**Phone.** Top HUD: one glass row, 48px + `safe-area-inset-top`. Left: avatar 32 (`B-you-face`, `--xp` border), `Lv 7` (Fraunces 14) over a 64×6 XP bar. Right: streak, shards (icon + number), mastery ring 28 with % inside. No labels; tapping opens the **You** tab. Bottom tab bar: 56px + `safe-area-inset-bottom`, `--bg-2` 92% + blur; tabs **Map, Review** (due badge), **Journal, You** (stats, badges, settings); icon 24 + 11px label; active is `--xp` with a 4px dot above. Player, quiz and boss hide both bars and show a 44px back chevron.

**Desk.** No side nav. HUD exactly as the mock (me-card 336×56 at 24/20, mastery card, three 32px stat pills). Top-right at 24/20: 40px glass pill links Map · Review · Journal, then a gear. Review and Journal are a centred 720px column on `--bg`.

## 2. Map / home

**Desk.** As approved: full-bleed `art/B.png`, `object-fit: cover`. Position markers as % of the art so cropping is safe: (19.5, 74.2) (31.3, 48.9) (16.3, 32.2) (38.4, 21.0) (58.6, 67.4) (57.3, 39.1) (71.6, 19.6). Right rail and Quill bubble as the mock.

**Phone.** The map is a horizontal pan strip, not a vertical list. Art fixed at the top, `height: 58svh` (about 735px wide), dragged horizontally with momentum, clamped, centred on the current marker on load; 24px edge fades. Labels show for the current and tapped markers only. A content sheet (`--bg-2`, radius 20, 36×4 grab bar) overlaps the map by 20px and scrolls over it: Quill line (28px face + one Kalam line) → Next stop → Daily review → Checkpoint → Party.

**Markers** (lantern 28×40, hit area 48): done `--done` + tick; current `--cur` with glow and two rings pulsing every 2.4s; locked `--lock`; boss gate is a shield on the path, `--xp` outline once the lesson is done. Tapping done/current loads that region into the Next stop card; locked shows a 2s tooltip.

**Next stop card**: eyebrow, h1, two-line blurb, meta (duration · classmate questions), `+120` seal, 48px `--xp` CTA with glow `0 0 24px #F2B95A55`. On phone the CTA re-appears as a sticky bar above the tabs once the card scrolls away. **Daily review**: 76px row, due count, `+60 XP` pill; hidden at zero. **Party**: phone is a scroll strip of 44px faces with first names; desk is the mock's 2×3 grid.

## 3. Lesson player

Page `--bg`; the video is the only light surface. 16:9, radius 14 (0 on phone).

- **Phone**: video full width, pinned under the safe area (~219px); timeline, title and chapter list scroll below.
- **Desk**: video `min(100vw − 472px, 1120px)`, 24px left gutter; a permanent 400px tutor column on the right.

**Timeline**: 4px track `--xpt` (8px while scrubbing, 44px hit area), `--xp` fill, 2px gaps at chapter breaks. Classmate questions are 10px dots in the asker's colour; tap seeks. Controls (44px): play, −10s, speed, captions, fullscreen.

**Skip chip**: 3s before a classmate segment a pill slides in at the video's bottom-right (12px inset): asker face 20 + "Skip Pip's question" with a countdown ring. It stays through the segment's first 5s; tapping seeks to the segment end. With classmates off, segments auto-skip and no chip shows.

**Captions**: on by default, bottom-centre, 24px inset; Nunito 600 15 (desk 18), `--t` on `rgba(11,20,38,.82)`; speaker name in cast colour.

**Pause → Ask Quill**: pausing dims the video 25% and raises the composer — phone: docked bar, 56px + safe area; desk: foot of the tutor column. It holds a 44px text field ("Ask Quill about this…") and a 48px `--xp` mic. Hold to talk: mic scales 1.15, a waveform replaces the field, slide left cancels, release sends.

**Tutor panel**: desk uses the 400px column. Phone uses a bottom sheet filling the space below the pinned video, collapsible to an 88px peek; it never covers the video. Play or swipe-down dismisses.

- **Frame markup**: SVG absolutely over the video, `viewBox="0 0 1000 562.5"`; the tutor sends 0–1 coordinates. Strokes 4px `--streak` over a 1.5px `--ink` under-stroke, drawn on at 400ms each, cleared on resume.
- **Whiteboard card**: `--board` fill, `--ink` strokes, Kalam 18, 16:10, radius 14, panel width; tap expands (full-screen on phone).
- **Chat**: 28px face + bubble. Quill: `--bg-2`, 3px left border and name eyebrow in `--c-quill`, Kalam. Classmates: same in their colour, indented 12px. Learner: right-aligned, `--xpt` fill, Nunito.
- **Action cards** (inline, `--bg-2`): Jump ("Later: Attention Citadel · 2:14 →"), Replay ("Replay 1:32–1:58"), Quick check (2–4 option rows of 48px, resolving inline to `--done`/`--bad` with one line of feedback).
- **Speaking**: speaker's face gets a 2px ring in their colour pulsing with amplitude, plus three bars by the name; 44px mute in the panel header.

## 4. Quiz, Revise, boss, rewards

**Quiz**: full-screen, 640px column. Segmented `--xp` progress; question in h1; options are 56px+ rows (`--bg-2`, letter chip); selected gets an `--xp` border; sticky 48px "Check". Correct: `--done` border, tick, one-line reason. Wrong: `--bad` border, one 6px shake, correct option outlined, then **Revise** (primary) and Continue (ghost). Revise opens the player looping that clip with the tutor panel open and Quill's explanation queued; "Back to quiz" pill top-left.

**Boss**: intro on a darker `#070D1A` vignette — portrait 200/280px with a `--bad` rim-light, name in display, taunt in Kalam, three lantern pips, CTA "Face the Warden". Questions reuse the quiz layout with the boss face (40px) and pips in the header. Pass at 2/3. **Victory** (z 70): portrait desaturates and sinks 24px, "The pass is open" in display, rewards tally, CTA to the next region. Failure: "Revise weak spots" and "Try again".

**Rewards**: XP is a glass pill toast, top-centre under the HUD, 44px, 2.4s, max 2 stacked, while the HUD bar fills. Level up and badges use a centred 280px card (96px emblem, Fraunces title, one CTA).

## 5. Other screens

**Review deck**: "6 due" + progress. Card 3:4 on phone, 480×360 on desk, `--bg-2`, radius 20, prompt in h1. Tap or Space flips it. Then four 56px buttons: Again `--bad`, Hard `--streak`, Good `--done`, Easy `--ring` — each a 2px top border in its colour, label, and next interval ("<10m", "2d") in Space Grotesk 11. Keys 1–4.

**Journal**: hero card with a 96px mastery ring and Quill's summary in Kalam; then Strengths, Wobbly spots (each links to a Revise clip), per-region mastery bars, badge grid (64px).

**Settings**: bottom sheet on phone, 420px right drawer on desk. 56px rows with 52×32 switches: Classmates, Voices, Focus mode (hides XP, toasts, party), Sound effects; then sign out.

**Sign-in**: map at 40% brightness, blur 6; centred 360px glass card with logo, title in display, one-line pitch, 48px provider button, magic-link field.

**Placement intro**: Quill cutout (240px) beside a Kalam bubble — "Let's see what you already know. Five questions, no penalty." CTA "Test me"; ghost "Start from the beginning".

## 6. Motion, sound, accessibility

**Motion**: easing `cubic-bezier(.2,.8,.2,1)`. Tap 120ms (scale .97); chips/toasts 200ms; sheets 280ms spring (320/32); flip 320ms; XP fill 600ms; victory 1.6s. Only the current-marker pulse loops.

**Sound** (sfx setting, under 400ms each): tick on select, chime correct, thud wrong, three-note rise on level up. Voices duck the video to 20%.

**Accessibility**: text is `--t`/`--body` on `--bg`/`--bg-2`; `--mut` for labels only; never text on raw map art without glass or a 3px `#0B1426` stroke. Focus: 2px `--ring`, 2px offset, `:focus-visible`. Targets ≥44px. `prefers-reduced-motion`: no pulse, shake or flip (150ms cross-fade); markup appears instantly. States always carry an icon as well as colour. Tutor messages use `aria-live="polite"`.
