# How AI works, visually

A learning game about AI. You travel a painted map, watch short narrated whiteboard lessons, and answer the creatures who guard the road.

There are two worlds:

- **The Errand Road (Agent AI):** 15 lessons on personal agents, everyday AI tools and how language models work. Five talking gatekeepers judge your answers. Ten more places are shown but locked.
- **How AI Works:** 7 lessons on the ideas underneath, from vectors to the inside of a chatbot.

## Play in the browser

Open the game's address, sign in with Google and turn your sound on. There's nothing to install.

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

Open <http://localhost:3000>, press **Local test sign-in**, then choose a world.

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

If Azure says you need additional quota, that region is full for your subscription. Put `AZ_LOCATION=westus` (or another region) in front of the command and try again.

**2. Let Google sign-in work there.** In [Google Cloud credentials](https://console.cloud.google.com/apis/credentials), open the OAuth client whose ID is in `NEXT_PUBLIC_GOOGLE_CLIENT_ID`. Under **Authorized JavaScript origins**, add `https://my-errand-road.azurewebsites.net` and save. Google can take a few minutes to apply it.

**3. Add your keys:**

```bash
python3 tools/azure_keys.py my-errand-road
```

Now anyone can open `https://my-errand-road.azurewebsites.net` and sign in with Google.

**To let people play without a Google account,** run step 3 with `--guest-link`. It prints a private link where they only type a name.

**To update the site,** repeat step 1 with the same name and another new folder. Players keep their progress. Our own site updates by itself when something is merged to `main` (`.github/workflows/deploy.yml`).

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

**Good to know:** people who sign in with Google keep their progress on any device. Guests keep it only in the browser they joined from. The site must stay on one server, because progress is a file on its disk.

## Build on it

**Start with [SETUP.md](SETUP.md).** It gets your computer ready, step by step.

You can write lessons, render them and try them on your own computer. Open the repo in [Claude Code](https://claude.com/claude-code) and ask for what you want, such as "make lesson 3.1" or "open the next place". It reads these guides by itself:

- [Lesson videos](.claude/skills/lesson-video/SKILL.md): set up the video engine and make a lesson.
- [Expand the game](.claude/skills/new-world/SKILL.md): add lessons, open places, or make a new world.
- [Game creator mode](.claude/skills/game-creator/SKILL.md): how everything fits together.

| To do this | You need |
|---|---|
| Write lessons, questions and code | Claude Code. A Claude Pro or Max subscription works; no Anthropic API key. |
| Make voices and render videos | `DEEPGRAM_API_KEY` |
| Paint characters, gates and maps | `OPENAI_API_KEY` |
| Test judged answers and the tutor | `ANTHROPIC_API_KEY` |
| Update the live site | Nothing extra. Merging to `main` does it. |

Work on a branch and open a pull request. When it's merged to `main`, GitHub updates the live site in about 5 to 15 minutes.
