#!/bin/sh
# Highlighter Explainer demo: picture + synthesized score/foley -> $OUT/highlighter-explainer-test.mp4
# Writes nothing into this folder. Default OUT is ../out (next to demo/).
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=${OUT:-$(cd "$HERE/.." && pwd)/out}; export OUT
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"; [ -x "$PY" ] || PY="$LIB/.venv/Scripts/python.exe"
mkdir -p "$OUT"
cd "$LIB"
node core/render/events.mjs "$HERE" --out "$OUT/events.json"
node core/render/readcheck.mjs "$HERE" | grep -v '^OK\|^--' || true
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --out "$OUT/video.mp4"
"$PY" "$HERE/mix.py"
sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$OUT/highlighter-explainer-test.mp4" 30 0
