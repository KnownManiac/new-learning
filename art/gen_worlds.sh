#!/bin/bash
# Art for the worlds entrance (design/worlds-entrance.md): the terrace, and one closed/open gate pair per world.
# Usage: art/gen_worlds.sh [name ...]   with no names it makes whatever is missing. Then: art/cut_worlds.py
cd "$(dirname "$0")/.."; mkdir -p art/worlds
STYLE="Painterly fantasy illustration, visible brushwork, dusk light, soft lantern glow, calm and grand. No text, letters, numbers, symbols, figures or border. Original design."
PAIR="Two versions of the SAME painted scene side by side, each filling exactly half the canvas as a tall portrait, identical camera, framing and lighting, seen straight on. LEFT half: the double doors are fully closed. RIGHT half: identical scene, but both doors stand fully open inward and the doorway shows the view beyond. In each half the doorway is centred, two tall leaves meeting in the middle, spanning 30 to 70 percent of the half's width and 26 to 76 percent of its height. Dark soft edges. No dividing line."
WALL="A wide stone terrace high above a sea of clouds at twilight. Below the wall, worn flagstones. Above it, a huge sky: navy with stars on the left, plum and coral sunset on the right. Distant pine mountains far left, distant sea and headland far right."
make(){ [ -z "$ONLY" ] && [ -f "art/worlds/$1.png" ] && return; [ -n "$ONLY" ] && [[ " $ONLY " != *" $1 "* ]] && return; python3 tools/img.py "art/worlds/$1.png" "$2 $STYLE" "$3" high; }
ONLY="$*"
make bg-portrait "$WALL A tall plain dark stone wall runs straight across the image from 18 percent to 72 percent of the height, seen straight on, with no doors or openings. One pale path leads from the bottom centre to the wall." 2048x3072 &
make bg-landscape "$WALL A tall plain dark stone wall runs straight across the image from 14 percent to 78 percent of the height, seen straight on, with no doors or openings. Three pale paths fan from the bottom centre to the wall." 3072x2048 &
wait
make ml "$PAIR Black iron double doors with amber rivets in a rounded arch of mossy mountain stone, pine boughs, a hanging amber lantern above, navy night. Beyond: a lantern-lit path climbing through dark forest to snowy peaks under stars." 2304x1536 &
make agents "$PAIR Sun-bleached driftwood double doors bound in brass and rope in a rounded arch of pale coral stone, sea thrift, a glass float lamp above, plum and coral dusk. Beyond: a coast path up a headland to a small lighthouse over a sunset sea." 2304x1536 &
make sealed "$PAIR An unfinished rough stone arch with wooden scaffolding, double doors of raw planks, a heavy chain across them, an unlit lantern above, grey dusk, stone dust. Beyond: drifting mist over unlaid flagstones." 2304x1536 &
wait
