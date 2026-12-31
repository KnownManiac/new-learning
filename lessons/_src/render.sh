#!/bin/bash
# usage: render.sh module Scene [quality flags]   e.g. render.sh l1_vectors L1 "-r 1920,1080 --fps 30"
#        quick draft: render.sh l1_vectors L1 "-ql"
# Uses $MANIM if set, else the pipx venv, else `manim` on PATH.
cd "$(dirname "$0")"
M="$(pwd)/media/$1"   # one folder per lesson, so several can render at once
Q="${3:--r 1920,1080 --fps 30}"
BIN="${MANIM:-$HOME/.local/pipx/venvs/manim/bin/manim}"
[ -x "$BIN" ] || BIN="$(command -v manim)"
[ -n "$BIN" ] || { echo "manim not found: see .claude/skills/lesson-video/SKILL.md (Setup)"; exit 1; }
"$BIN" $Q --media_dir "$M" "$1.py" "$2" > "log_$1.txt" 2>&1 || { echo "FAIL $2"; tail -30 "log_$1.txt"; exit 1; }
echo "OK $2"
