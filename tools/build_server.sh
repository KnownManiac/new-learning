#!/bin/bash
# Build a self-contained server folder (and zip) for hosting, from the files git knows about. No .env file or
# saved progress can get in, because it builds in a clean copy. It deletes nothing: give it a new folder each time.
# usage: tools/build_server.sh <new-empty-dir>
set -euo pipefail
cd "$(dirname "$0")/.."; SRC="$PWD"
OUT="${1:?usage: tools/build_server.sh <new-empty-dir>}"
mkdir -p "$OUT"; OUT="$(cd "$OUT" && pwd)"
[ -z "$(ls -A "$OUT")" ] || { echo "$OUT is not empty: choose a new folder"; exit 1; }
W="$OUT/build"; mkdir "$W" "$OUT/server"
git ls-files -z --cached --others --exclude-standard -- src content public package.json pnpm-lock.yaml pnpm-workspace.yaml next.config.ts tsconfig.json 'lessons/_src/*.py' \
  | rsync -a --from0 --files-from=- ./ "$W/"
cd "$W"
echo "node-linker=hoisted" > .npmrc
pnpm install --frozen-lockfile --prefer-offline > install.log 2>&1 || { tail -20 install.log; exit 1; }
BUILD_STANDALONE=1 NEXT_PUBLIC_GOOGLE_CLIENT_ID="${HOSTED_GOOGLE_CLIENT_ID:-}" pnpm exec next build > build.log 2>&1 || { tail -40 build.log; exit 1; }
[ -f .next/standalone/server.js ] || { echo "no standalone server was built"; exit 1; }
rsync -a --exclude '/src' --exclude '/*.log' --exclude '/pnpm-*.yaml' --exclude '/tsconfig.json' --exclude '/next.config.ts' --exclude '.env*' \
  --exclude 'node_modules/sharp' --exclude 'node_modules/@img' --exclude 'node_modules/playwright*' --exclude 'node_modules/typescript' .next/standalone/ "$OUT/server/"
rsync -a .next/static/ "$OUT/server/.next/static/"
rsync -a public/ "$OUT/server/public/"
git -C "$SRC" rev-parse --short HEAD > "$OUT/server/public/version.txt"   # so anyone can see which version is live
# The server lists its public files when it starts, so only a copy running this version can answer for this one.
cp "$OUT/server/public/version.txt" "$OUT/server/public/live-$(cat "$OUT/server/public/version.txt").txt"
(cd "$OUT/server" && zip -qr ../server.zip .)
du -sh "$OUT/server" "$OUT/server.zip"
