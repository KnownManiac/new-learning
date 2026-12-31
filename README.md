# How AI works, visually

A learning game about AI. You travel a painted map, watch short narrated whiteboard lessons, and answer the creatures who guard the road.

There are two worlds:

- **The Errand Road (Agent AI):** 15 lessons on personal agents, everyday AI tools and how language models work. Five talking gatekeepers judge your answers. Ten more places are shown but locked.
- **How AI Works:** 7 lessons on the ideas underneath, from vectors to the inside of a chatbot.

## Play in the browser

Someone who hosts the game will send you an invite link. Open it, type a name and press **Play**. Turn your sound on. There's nothing to install.

## Download and play on your computer

You need access to this GitHub repo and about 1.5 GB of free space.

**1. Install [Node.js](https://nodejs.org) 22 or newer**, then turn on pnpm:

```bash
npm install -g pnpm@10
```

**2. Download the game:**

```bash
git clone https://github.com/KnownManiac/new-learning.git
```

```bash
cd new-learning
```

**3. Install what it needs:**

```bash
pnpm install
```

**4. Make your settings file:**

```bash
cp .env.example .env.local
```

Open `.env.local` in any text editor and fill in these:

| Setting | What to put | Without it |
|---|---|---|
| `ANTHROPIC_API_KEY` | A key from [platform.claude.com](https://platform.claude.com) | Lessons play, but gates can't judge answers and the tutor can't reply |
| `DEEPGRAM_API_KEY` | A key from [console.deepgram.com](https://console.deepgram.com) | Recorded voices still play, but no live speech or answering by microphone |
| `ALLOW_DEV_LOGIN` | Leave as `1` | You can't sign in on your own computer |

Leave the rest empty. Never share this file or add it to git.

**5. Start it:**

```bash
pnpm dev
```

Open <http://localhost:3000>, press **Local test sign-in**, then open **Agent AI**.

### If something goes wrong

| What you see | Try |
|---|---|
| `pnpm: command not found` | Close and reopen the terminal after step 1 |
| "The keeper couldn't hear you" | Check `ANTHROPIC_API_KEY` in `.env.local`, then stop and restart `pnpm dev` |
| Live answers hang for a long time | Start with `NODE_OPTIONS="--no-network-family-autoselection --dns-result-order=ipv4first" pnpm dev` |
| You want to start over | Stop the game and delete `data/db.json` |

## Put it online

The game runs as one small server on Azure App Service. Your keys stay on that server and never reach the browser. You need the [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli) and `az login`.

**1. Create the site.** Pick a name nobody else has used. The second argument is a new folder for the build.

```bash
tools/azure_deploy.sh my-errand-road ~/errand-road-build-1
```

**2. Add your keys and get the share link:**

```bash
python3 tools/azure_keys.py my-errand-road
```

It prints a link such as `https://my-errand-road.azurewebsites.net/join#code`. Anyone with it can play as a guest.

**To update the site,** repeat step 1 with the same name and another new folder. Players keep their progress.

**To stop the old link working for new people,** run step 2 again with `--new-link`.

**To take it all down,** delete the resource group `errand-road-rg` in the Azure portal. That deletes everyone's progress too.

### What it costs

Hosting is about $13 a month (one Basic B1 Linux plan). Live AI and voices are extra, paid from your keys. In our tests:

| What a player does | About |
|---|---|
| Answers a gate or a typed card | $0.007 |
| Asks the tutor a question | $0.05 to $0.10 |
| Hears a live spoken line | Under $0.01 |
| Watches lessons, taps cards, plays the Sand Run | Free |

The site stops live answers when it reaches a limit. Lessons and tap cards keep working. The limits are settings on the Azure app:

| Setting | Default |
|---|---|
| `LIMIT_PLAYER_DAILY_USD` | $0.50 for each player each day |
| `LIMIT_DAILY_USD` | $5 a day for everyone together |
| `LIMIT_MONTHLY_USD` | $50 a month for everyone together |
| `LIMIT_NEW_PLAYERS_DAILY` | 50 new players a day |

These are the game's own estimates from published prices, so also set a spending limit in your Anthropic and Deepgram accounts.

**Good to know:** guests' progress is tied to the browser they joined from. The site must stay on one server, because progress is a file on its disk.

## Build on it

- [Game creator mode](.claude/skills/game-creator/SKILL.md): how everything fits, adding places and lessons, art, voices, story, collaborating.
- [Lesson videos](.claude/skills/lesson-video/SKILL.md): set up the video engine and render lessons.

Both are Claude Code skills, so Claude uses them automatically when you ask a question in this repo.
