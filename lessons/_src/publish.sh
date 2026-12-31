#!/bin/bash
# usage: publish.sh module Scene lesson-id [quality-dir]   (after a render; quality-dir defaults to 1080p30)
cd "$(dirname "$0")"
ROOT="$(cd ../.. && pwd)"
Q="${4:-1080p30}"
mkdir -p "$ROOT/public/lessons" "$ROOT/content/lessons"
cp "media/$1/videos/$1/$Q/$2.mp4" "$ROOT/public/lessons/$3.mp4"
cp "../out/$3.json" "$ROOT/content/lessons/$3.json"
python3 - "$3" "$ROOT" <<'PY'
import sys, re
lid, root = sys.argv[1], sys.argv[2]
srt = open(f"{root}/lessons/out/{lid}.srt").read()
vtt = "WEBVTT\n\n" + re.sub(r"(\d\d:\d\d:\d\d),(\d\d\d)", r"\1.\2", srt)
open(f"{root}/public/lessons/{lid}.vtt", "w").write(vtt)
PY
echo "published $3"
