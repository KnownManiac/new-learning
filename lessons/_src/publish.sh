#!/bin/bash
# usage: publish.sh module Scene lesson-id   (after a 1080p render)
cd "$(dirname "$0")"
ROOT="$(cd ../.. && pwd)"
mkdir -p "$ROOT/public/lessons" "$ROOT/content/lessons"
cp "media/videos/$1/1080p30/$2.mp4" "$ROOT/public/lessons/$3.mp4"
cp "../out/$3.json" "$ROOT/content/lessons/$3.json"
python3 - "$3" "$ROOT" <<'PY'
import sys, re
lid, root = sys.argv[1], sys.argv[2]
srt = open(f"{root}/lessons/out/{lid}.srt").read()
vtt = "WEBVTT\n\n" + re.sub(r"(\d\d:\d\d:\d\d),(\d\d\d)", r"\1.\2", srt)
open(f"{root}/public/lessons/{lid}.vtt", "w").write(vtt)
PY
echo "published $3"
