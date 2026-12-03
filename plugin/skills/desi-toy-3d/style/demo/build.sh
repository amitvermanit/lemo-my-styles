#!/bin/sh
# Rebuild the demo film "Momo vs Nayu — The Teddy Rescue" (Desi Toy Cartoon 3D).
# Usage: REF=/path/to/reference.mp4 OUT=/some/folder sh build.sh
#   REF  the video whose soundtrack the film uses (supplied by the user; not included)
#   OUT  where the output goes (default: ~/desi-toy-3d-out)
# Needs the Lemo-Opuscar library at $LIB with its core tools installed, and ffmpeg.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=${OUT:-$HOME/desi-toy-3d-out}
REF=${REF:-/f/nimo-opus/desi-batman/Desi-Batman-Part-SnapYT.App.mp4}
mkdir -p "$OUT"
cd "$LIB"
node core/render/readcheck.mjs "$HERE" --step .08
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --out "$OUT/video.mp4"
ffmpeg -y -v error -i "$REF" -vn -ac 2 -ar 48000 "$OUT/song.wav"
sh core/render/mux.sh "$OUT/video.mp4" "$OUT/song.wav" "$OUT/film.mp4" 24 1
node core/render/still.mjs "$HERE" 57.73 --out "$OUT" --prefix poster_
echo "done: $OUT/film.mp4"
