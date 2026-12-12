#!/bin/bash
# Memory creatures for review encounters (see design/encounters-spec.md). Same look as the boss portraits.
cd "$(dirname "$0")/.."
STYLE="Style: painterly Ghibli-like brushwork, square portrait, creature centred and fully visible, deep midnight-blue misty background, lit only by its own warm amber lantern-glow with soft rim light, a few drifting firefly motes, gentle and slightly melancholy rather than scary, no text, no border. Original design."
g(){ python3 tools/img.py "art/creatures/$1.png" "$2 $STYLE" 1024x1024 high; }
g wisp "A tiny newborn spirit of pale blue fog, the size of a candle flame, with two round curious amber eyes and a single small spark flickering in its chest, hovering above wet grass." &
g fogmoth "A large soft moth made of grey-blue mist with feathery antennae, wings dusted with fading golden runes that crumble into fog at the edges, fluttering toward a small light." &
g shade "A slender hooded figure woven from drifting fog, faceless except for two dim amber eyes, cradling a paper lantern whose flame has burned low, edges of its cloak dissolving into the night." &
wait
g hollow "A tall, bowed creature of dark empty fog shaped like an old cloak with nothing inside, a cold unlit lantern hanging from one long hand, two faint ember eyes, moss and cobwebs on its shoulders." &
g thornback "A squat, stubborn hedgehog-like beast of knotted bramble and fog, back covered in curled thorny vines with a few glowing amber berries caught among them, small grumpy glowing eyes." &
g stag "A calm, noble stag made of soft mist with antlers that branch into small glowing lanterns, standing still on a hilltop, a steady warm light in its chest, clearly friendly." &
wait
