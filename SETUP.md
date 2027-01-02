# Set up your computer to build the game

This takes about 30 minutes. At the end you can make a lesson, try it in the game, and send it in.

## What you need

| Thing | Why | Where it comes from |
|---|---|---|
| Access to this GitHub repo | To download it and send changes | Accept the invitation in your email or at [github.com/KnownManiac/new-learning/invitations](https://github.com/KnownManiac/new-learning/invitations) |
| A Claude Pro or Max subscription | Claude Code writes lessons and code with you | Your own. You don't need an Anthropic API key for this. |
| A Deepgram API key | Voices in lessons and creatures | Make one at [console.deepgram.com](https://console.deepgram.com) |
| An OpenAI API key | Only for painting new characters, gates and maps | The project owner sends it to you privately |
| An Anthropic API key | Only to test judged answers and the tutor on your computer | Optional. Leave it out and test those on the live site. |

You don't need Azure or Google keys.

## 1. Install the tools

On a Mac, with [Homebrew](https://brew.sh):

```bash
brew install git gh node pipx
```

```bash
npm install -g pnpm@10
```

On Windows, use WSL with Ubuntu, then install Git, Node.js 22 or newer, Python 3.11 or newer and pipx there.

Then install [Claude Code](https://claude.com/claude-code) and sign in with your subscription.

## 2. Download the game

```bash
gh auth login
```

```bash
gh repo clone KnownManiac/new-learning && cd new-learning && pnpm install
```

It needs about 1.5 GB of space.

## 3. Add your keys

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in:

- `DEEPGRAM_API_KEY`: your key
- `OPENAI_API_KEY`: when you get it
- `ANTHROPIC_API_KEY`: leave empty unless you have one
- `ALLOW_DEV_LOGIN`: leave as `1`

Git ignores this file. Never paste a key into code, a chat or an issue.

Don't set `ANTHROPIC_API_KEY` in your terminal as well. If you do, Claude Code may charge that key instead of using your subscription.

## 4. Start the game

```bash
pnpm dev
```

Open <http://localhost:3000> and press **Local test sign-in**.

## 5. Set up the video maker

```bash
pipx install manim==0.19.0 && pipx inject manim av pillow
```

Make a 25 second sample, which costs about a cent:

```bash
cd lessons/_src && ./render.sh l0_template L0 "-ql"
```

If it says `OK L0`, everything works. If not, see "When something goes wrong" in the [lesson video guide](.claude/skills/lesson-video/SKILL.md). On Windows or Linux, also install the fonts it lists.

## 6. Make your first change

Open the `new-learning` folder in Claude Code and say what you want in plain words. For example:

- "Make lesson 3.1 about tools and the agent loop. Show me the plan first."
- "Open the next place on the Errand Road."
- "I want to add a world about data. Help me plan it."

Claude reads the project's guides by itself:

- [Lesson videos](.claude/skills/lesson-video/SKILL.md)
- [Lessons, places and worlds](.claude/skills/new-world/SKILL.md)
- [How the game fits together](.claude/skills/game-creator/SKILL.md)

## 7. Send it in

1. Work on a branch, not on `main`. Claude can do this for you.
2. Play what you changed, on a wide window and a phone-sized one, with the sound on.
3. Open a pull request with screenshots.

When it's merged to `main`, the live site updates by itself in about 5 to 15 minutes. You can watch it under **Actions** on GitHub. Merge only what you've played and checked, because everyone playing gets it.

## Stuck?

| What you see | Do this |
|---|---|
| The repo page says 404 | Accept the GitHub invitation, and check you're signed in to the right account |
| `pnpm: command not found` | Close the terminal and open it again |
| "The keeper couldn't hear you" at a gate | That part needs an Anthropic key. Everything else still works. |
| `DEEPGRAM_API_KEY not found` | Check `.env.local` is in the repo's main folder |
| Something else | Paste the error into Claude Code |
