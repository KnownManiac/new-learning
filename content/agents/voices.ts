/* Every fixed spoken line on the Errand Road. After editing, run `python3 tools/voices.py` to record what changed. */
import type { VoiceSrc } from "./types";

export const VOICES: Record<string, VoiceSrc> = {
  "nib": {
    "name": "Nib",
    "voice": "aura-2-luna-en",
    "lines": {
      "greet": [
        "Wipe your feet. One question, then the latch.",
        "Oh, it's you. Good. I've a question ready.",
        "Evening. Nobody gets a key without answering first."
      ],
      "think": [
        "Mm, let me turn that over.",
        "One moment. I'm trying it in the lock."
      ],
      "near": [
        "Right door, wrong key. You've left something out.",
        "Nearly. Give me the other half."
      ],
      "miss1": [
        "Hm. That won't turn it.",
        "No, that key doesn't fit. Try again.",
        "Not that. I've put the first bolt on."
      ],
      "miss2": [
        "Careful now. That's two bolts.",
        "Still no. The door is getting heavier.",
        "One more try, and then I shall have to tell you."
      ],
      "give": [
        "Oh, come in. I'll say it once, slowly.",
        "That's a shame. Listen, then, and remember it."
      ],
      "pass": [
        "There. You may keep a key.",
        "Yes. That's exactly it. In you come.",
        "Well said. The latch is yours."
      ],
      "replay": [
        "Back for a brighter lamp? Good. Same door, better key.",
        "I hoped you'd come back. Let's hear it properly."
      ]
    }
  },
  "bellows": {
    "name": "Bellows",
    "voice": "aura-2-mars-en",
    "lines": {
      "greet": [
        "Bench is set. Tell me how it works.",
        "Morning. Or evening. Either way, one question.",
        "Tools down a moment. I want to hear this from you."
      ],
      "think": [
        "Let me check that against the bench.",
        "Hold on. I'm measuring it."
      ],
      "near": [
        "Half assembled. Which part did you leave off?",
        "That's most of it. One piece is still on the floor."
      ],
      "miss1": [
        "That's not on the bench anywhere.",
        "No. That wouldn't hold. Have another go.",
        "Wrong part. I've tightened the vice a turn."
      ],
      "miss2": [
        "You're letting it go cold.",
        "Still not it. The lamp's burning low in here.",
        "Last try. Think about what you saw, not what sounds clever."
      ],
      "give": [
        "Sit down. I'll put the kettle on and show you.",
        "Pity. I'd hoped you had it. Here's how it goes."
      ],
      "pass": [
        "Now that's a tidy morning.",
        "That's the job done properly. Through you go.",
        "Good. I'd let you use my bench."
      ],
      "replay": [
        "Back to do it right? That's the craft.",
        "Second fitting. Let's make it a clean one."
      ]
    }
  },
  "haggle": {
    "name": "Haggle",
    "voice": "aura-2-orpheus-en",
    "lines": {
      "greet": [
        "Welcome, welcome. One question and the stall is yours.",
        "A customer! Answer me fairly and we'll trade.",
        "Step up, friend. I only take payment in good answers."
      ],
      "think": [
        "Let me weigh that.",
        "Hmm. Onto the scale it goes."
      ],
      "near": [
        "Close to a fair price. Something's still missing from the pan.",
        "Nearly a deal. Add a little more."
      ],
      "miss1": [
        "Ooh. You'd overpay for that.",
        "No sale. That answer's light. Try another.",
        "Not quite, friend. I've drawn the purse a little tighter."
      ],
      "miss2": [
        "The lamps are going out along the row.",
        "Still short. My neighbours are closing their shutters.",
        "One last offer. Make it a good one."
      ],
      "give": [
        "No sale today. Here, this one is on the house.",
        "Ah, what a pity. I'll tell you, free of charge."
      ],
      "pass": [
        "Sold! And a fair deal too.",
        "Now that is worth its weight. Go on through.",
        "A fine answer. Pleasure doing business."
      ],
      "replay": [
        "Back to bargain again? I like that.",
        "Returned for a better price. Let's hear it."
      ]
    }
  },
  "tally": {
    "name": "Tally",
    "voice": "aura-2-athena-en",
    "lines": {
      "greet": [
        "Twenty beads. I count everything. Go on.",
        "Good. You're here. One question, answered in order.",
        "The mill is listening. Say it clearly."
      ],
      "think": [
        "Counting.",
        "One moment. I'm threading it."
      ],
      "near": [
        "Most of the string. One bead short.",
        "Almost complete. You skipped a bead."
      ],
      "miss1": [
        "That doesn't thread.",
        "No. Three beads have gone grey. Try again.",
        "Incorrect. The wheel is slowing."
      ],
      "miss2": [
        "The string is nearly full of wrong.",
        "Still not right. The wheel has stopped.",
        "One attempt left. Take it slowly."
      ],
      "give": [
        "I'll thread it for you. Watch the order.",
        "Disappointing. Here is the string as it should be."
      ],
      "pass": [
        "Every bead in place.",
        "Correct, and in the right order. Proceed.",
        "That is exactly the count. Well done."
      ],
      "replay": [
        "Recount requested. I approve.",
        "Again, then. This time, every bead."
      ]
    }
  },
  "plink": {
    "name": "Plink",
    "voice": "aura-2-selene-en",
    "lines": {
      "greet": [
        "Ask the well and it answers. Now you answer me.",
        "Hello again. The water's still tonight. One question.",
        "Come to the rim. I'll ask, and I'll listen."
      ],
      "think": [
        "Listening for the bottom.",
        "Let me hear how deep that goes."
      ],
      "near": [
        "I hear half of it.",
        "Part of that rings true. Say the rest."
      ],
      "miss1": [
        "That sounded sure. It wasn't.",
        "No. The water dropped a little. Try again.",
        "Not true, I'm afraid. The cover is sliding over."
      ],
      "miss2": [
        "Dry well, loud echo.",
        "Still not it. The moon has gone behind a cloud.",
        "One more. Say only what you know."
      ],
      "give": [
        "I'll tell you, and I won't dress it up.",
        "I'm sorry it came to this. Here is the plain answer."
      ],
      "pass": [
        "That one is real water.",
        "Yes. Clear all the way down.",
        "True, and you knew why. Go on."
      ],
      "replay": [
        "You came back to check. That's the whole lesson.",
        "The well remembers you. Try it again."
      ]
    }
  },
  "maren": {
    "name": "Maren",
    "voice": "aura-2-harmonia-en",
    "lines": {
      "arrive": [
        "There you are, traveller. I'm Maren. I keep what's left of the light up there, and I'll walk the road with you."
      ],
      "enter-cottage": [
        "This is where it starts. A helper is moving in, and you decide which keys it gets."
      ],
      "enter-workshop": [
        "The workshop. Set the bench once, and every morning after goes easier."
      ],
      "enter-market": [
        "The market. Many stalls, all shouting. You only need a small basket."
      ],
      "enter-mill": [
        "Now we look inside your Wick. This mill is how it reads and writes."
      ],
      "enter-wells": [
        "The wells. They always answer. Tonight you learn when to believe them."
      ],
      "gate-ahead": [
        "That's the lesson walked. The gate is just ahead, and its keeper is waiting.",
        "You've seen all of it. One question stands between you and the next lantern."
      ],
      "pass-first": [
        "First time. Look at the ring, that is the brightest a gate can burn.",
        "Straight through. The whole lantern is yours."
      ],
      "pass-late": [
        "You got there. The lantern is lit, and there's more light in it if you come back.",
        "Through, and you earned it. A replay later will make it brighter."
      ],
      "given": [
        "The gate is open, but the lantern is dim. Come back to it and it will burn properly.",
        "You have the answer now. Return when it's yours, and win the light back."
      ],
      "meter-25": [
        "A quarter lit. The path is starting to show."
      ],
      "meter-50": [
        "Halfway. You can see this place from the harbour now."
      ],
      "meter-75": [
        "Three quarters. The windows are lit all down the street."
      ],
      "meter-100": [
        "Full light. I can see this one from Dawnwatch."
      ],
      "near-rank": [
        "You're close to the next rank. One good answer would do it.",
        "Nearly there. A single replay could carry you over."
      ],
      "rank-up": [
        "A new rank. Watch the map, this place just grew brighter.",
        "You've stepped up. The light here will be seen farther tonight."
      ],
      "location-done": [
        "Every gate here is open. Take a moment and look back down the road."
      ],
      "next-open": [
        "The road ahead just lit. Your next stop is waiting when you're ready.",
        "A new stretch of path. Follow the lanterns up."
      ],
      "run-3": [
        "Three gates in a row, first time. Your hand is steady tonight."
      ],
      "return": [
        "Welcome back, traveller. The lanterns held while you were gone. Shall we go on?",
        "You came back. A few of your lights are flickering, a short revision will steady them."
      ],
      "locked": [
        "That road isn't built yet. Light what's below it first, and I'll tell you when it opens.",
        "Not yet. That lantern is still waiting for its road."
      ],
      "revision": [
        "Revision. Old lights, made steady. This won't take long.",
        "Let's see what stayed with you. Quick ones first."
      ],
      "record": [
        "A new record. I've never seen the sand run out on that many."
      ],
      "record-near": [
        "So close to your best. One more run would take it."
      ]
    }
  },
  "flick": {
    "name": "Flick",
    "voice": "aura-2-asteria-en",
    "lines": {
      "start": [
        "Quick, pick a card!",
        "Four wings, one right. Go!"
      ],
      "right": [
        "Yes! Lit it."
      ],
      "wrong": [
        "Ooh, singed. It was this one."
      ],
      "fast": [
        "Fast and right. I like you."
      ],
      "next": [
        "Next one, next one!"
      ],
      "end": [
        "That's my lot. Off to Mumble."
      ]
    }
  },
  "mumble": {
    "name": "Mumble",
    "voice": "aura-2-arcas-en",
    "lines": {
      "start": [
        "No hurry. Tell me in your own words.",
        "Mm. Say it like you'd tell a friend.",
        "Take your time. I certainly do."
      ],
      "right": [
        "That's it. Written down.",
        "Lovely. That one will keep."
      ],
      "close": [
        "Close. I've inked in the missing part."
      ],
      "wrong": [
        "Not quite. Here's how I'd write it."
      ]
    }
  },
  "jape": {
    "name": "Jape",
    "voice": "aura-2-phoebe-en",
    "lines": {
      "start": [
        "True or fib? Don't let me fool you.",
        "I might be lying. Am I?"
      ],
      "caught": [
        "Caught me! That was a fib."
      ],
      "truth": [
        "Ha, that one was true all along."
      ],
      "wrong": [
        "Fooled you. Look again."
      ],
      "right": [
        "You're hard to trick tonight."
      ],
      "end": [
        "Last one. I've saved my best fib."
      ]
    }
  },
  "trickle": {
    "name": "Trickle",
    "voice": "aura-2-orion-en",
    "lines": {
      "ready": [
        "Two minutes. Ready when you are."
      ],
      "go": [
        "Sand's running. Go."
      ],
      "half": [
        "Halfway down."
      ],
      "thirty": [
        "Thirty seconds. Keep steady."
      ],
      "ten": [
        "Ten."
      ],
      "end": [
        "Sand's out. Let's count them up."
      ],
      "record": [
        "That's your best yet."
      ],
      "norecord": [
        "Not a record, but a good run."
      ]
    }
  },
  "quill": {
    "name": "Old Quill",
    "voice": "aura-2-draco-en",
    "lines": {
      "cross-first": [
        "Welcome to the Crossing. Every gate is a road. Pick one, and I'll walk with you."
      ],
      "cross-back": [
        "Back again. Your gate is still warm. Go straight through."
      ],
      "focus-ml": [
        "This road goes inside the machine. At the end sits the Black Box."
      ],
      "focus-agents": [
        "Down here is the coast. You raise a helper and send it to the lighthouse."
      ],
      "sealed": [
        "Not that one. The masons are still at it. I'll tell you when it opens."
      ]
    }
  }
};
