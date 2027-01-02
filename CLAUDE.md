# Working on this repo

@AGENTS.md

Start with the skills in `.claude/skills/`. They answer most questions without reading code:

- `game-creator`: what the game is, running it, where everything lives, adding a region or lesson, art, voices, music, story, collaborating, costs.
- `lesson-video`: setting up the video engine and making a lesson, from script to published video.
- `new-world`: adding a lesson, opening a locked place, or making a whole new world.

Rules:
- Keys live only in `.env.local`. Never commit, print or log them.
- Design and story decisions follow `design/` (ui-spec, encounters-spec, plan-v2). Plan v2 is not approved yet; ask before building from it.
- Run `pnpm exec tsc --noEmit` and `pnpm lint` before committing.
