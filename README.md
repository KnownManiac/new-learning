# How AI works, visually

A calm, dark, mobile-first quest game that teaches how AI works. You travel a painted map, watch narrated whiteboard lessons with a cast of classmates, pause to ask a live tutor that draws on the frame, beat each region's guardian, and keep what you learned alive by answering fog creatures (spaced repetition).

## Quick start

```bash
pnpm install
cp .env.example .env.local   # add the keys you were given
pnpm exec next typegen       # once, so type-checking works
pnpm dev                     # http://localhost:3000, use "Local test sign-in"
```

## Guides

- [Game creator mode](.claude/skills/game-creator/SKILL.md): how everything fits, adding regions and lessons, art, voices, story, collaborating.
- [Lesson videos](.claude/skills/lesson-video/SKILL.md): set up the video engine with your own Deepgram key and render lessons.

Both are Claude Code skills, so Claude in this repo uses them automatically when you ask a question.
