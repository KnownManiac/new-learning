#!/bin/bash
# Render and publish Agent AI lessons in full quality. usage: tools/render_road.sh a1_1 a2_3 ...
cd "$(dirname "$0")/../lessons/_src"
one(){ id="ag-${1:1}"; ./render.sh "$1" A && ./publish.sh "$1" A "${id//_/-}"; }
export -f one
printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'one {}'
