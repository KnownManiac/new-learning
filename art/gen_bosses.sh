#!/bin/bash
# Boss portraits for the region checkpoints, Night Lantern style.
cd "$(dirname "$0")/.."
STYLE="Painterly Ghibli-like brushwork, moody night scene lit by warm lantern glow and cool moonlight, deep navy and teal palette with amber highlights. Bust-to-waist portrait of a single original fantasy creature, centred, facing the viewer, dramatic but not gory, family-friendly, slightly whimsical. Dark atmospheric background. No text, no frame, no border. Original design, not resembling any existing film, book or game character."
g(){ python3 tools/img.py "art/bosses/$1.png" "$2 $STYLE" 1024x1024 high; }
g vector "The Compass Wraith: a translucent ghostly figure in a tattered cloak made of drifting arrows and compass needles, glowing cyan eyes, a spinning brass compass rose for a heart, standing in tall moonlit grass." &
g gradient "The Avalanche Ogre: a huge shaggy snow ogre made of rock and ice, puffing with impatience, clutching a giant boulder, snow sliding off its shoulders, foggy mountain slope behind." &
g neural "The Tangle: a hunched forest guardian made of knotted glowing roots and vines, many small firefly lights like neurons along its branches, mossy face with lantern-like eyes, dark forest." &
g attention "The Scrambler: a gaunt librarian-wraith in grey robes with jumbled floating letters and torn book pages swirling around its head, mismatched glowing spectacles, inside a dark citadel library." &
wait
g diffusion "The Static Serpent: a sea serpent whose scales dissolve into pixel-like static noise at the edges, coiled above misty night waves, glinting teal eyes." &
g reward "The Mirage King: a desert king made of shimmering heat haze and gold coins, a crown of mirrors, smug grin, sand dunes and a false oasis under the stars." &
g blackbox "The Hollow Oracle: a tall hooded oracle whose face is a dark cube-shaped void with faint glowing circuitry, holding a lantern, storm clouds and fog swirling around, ominous but calm." &
wait
