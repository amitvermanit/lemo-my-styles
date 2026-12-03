#!/bin/sh
# Pastel Lab Explainer demo: one-command rebuild.   sh build.sh            (writes to $OUT, default ~/pastel-lab-out)
# A working copy of this folder is made in $OUT/src, so the source folder is never written to.
# Swap presenter/placeholder_greenscreen.mp4 for a real green-screen clip to test a real presenter.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
D="$(cd "$(dirname "$0")" && pwd)"
OUT="${OUT:-$HOME/pastel-lab-out}"; mkdir -p "$OUT"; OUT="$(cd "$OUT" && pwd)"
PY="$LIB/.venv/bin/python"
W="$OUT/src"; rm -rf "$W"; mkdir -p "$W"
for f in index.html film.js kit.js fonts presenter tools; do cp -r "$D/$f" "$W/"; done
rm -rf "$W/presenter/keyed"

# 1. key the presenter clip into transparent frames (30 fps, 6 s)
sh "$W/tools/key_presenter.sh" "$W/presenter/placeholder_greenscreen.mp4" "$W/presenter/keyed" 0 6
cd "$LIB"
# 2. sound cues, presenter rule (<= 20 % of running time), music + foley
node core/render/events.mjs "$W" --out "$OUT/events.json"
"$PY" "$W/tools/presenter_check.py" "$OUT/events.json"
LIB="$LIB" "$PY" "$W/tools/mix.py" "$W" --events "$OUT/events.json" --out "$OUT"
# 3. picture, then mux + master (-14 LUFS, no grain: vector style)
node core/render/video.mjs "$W" --fps 30 --workers 4 --out "$OUT/video.mp4"
sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$OUT/test.mp4" 30 0
# 4. poster (the title beat) and the style frames (English and Hindi)
node core/render/still.mjs "$W" 2.5 --out "$OUT" --prefix poster_
cp "$OUT/poster_2.5.jpg" "$OUT/test.jpg"
node core/render/still.mjs "$W" 0.5 --q "mode=frame" --out "$OUT" --prefix frame_en_
node core/render/still.mjs "$W" 0.5 --q "mode=frame&lang=hi" --out "$OUT" --prefix frame_hi_
echo "done: $OUT/test.mp4 $OUT/test.jpg"
