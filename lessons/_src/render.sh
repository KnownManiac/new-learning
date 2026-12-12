#!/bin/bash
# usage: render.sh module Scene [quality flags]   e.g. render.sh l1_vectors L1 "-r 1920,1080 --fps 30"
cd "$(dirname "$0")"
M="$(pwd)/media"
Q="${3:--r 1920,1080 --fps 30}"
~/.local/pipx/venvs/manim/bin/manim $Q --media_dir "$M" "$1.py" "$2" > "log_$2.txt" 2>&1 || { echo "FAIL $2"; tail -30 "log_$2.txt"; exit 1; }
echo "OK $2"
