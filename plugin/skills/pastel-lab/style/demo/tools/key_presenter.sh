#!/bin/sh
# Key a green-screen presenter clip into transparent PNG frames for the page.
# usage: sh tools/key_presenter.sh <green.mp4> <out_dir> [start_s] [dur_s] [key_colour] [similarity] [blend]
#   key_colour default 0x00b140 (chroma green); raise similarity (0.10–0.20) if green fringes remain.
# Writes <out_dir>/f0001.png … at 30 fps, height 960 px, plus <out_dir>/audio.wav (the presenter's voice, if any).
set -e
IN="$1"; OUT="$2"; SS="${3:-0}"; DUR="${4:-}"; KEY="${5:-0x00b140}"; SIM="${6:-0.13}"; BL="${7:-0.06}"
[ -f "$IN" ] || { echo "no input: $IN"; exit 1; }
mkdir -p "$OUT"; rm -f "$OUT"/f*.png
T=""; [ -n "$DUR" ] && T="-t $DUR"
ffmpeg -v error -y -ss "$SS" $T -i "$IN" \
  -vf "fps=30,chromakey=$KEY:$SIM:$BL,despill=type=green:mix=0.6:expand=0.1,scale=-2:960:flags=lanczos,format=rgba" \
  "$OUT/f%04d.png"
ffmpeg -v error -y -ss "$SS" $T -i "$IN" -vn -ac 1 -ar 48000 "$OUT/audio.wav" 2>/dev/null || true
N=$(ls "$OUT"/f*.png | wc -l)
echo "{\"frames\": $N, \"fps\": 30}" > "$OUT/info.json"
echo "keyed $N frames -> $OUT"
