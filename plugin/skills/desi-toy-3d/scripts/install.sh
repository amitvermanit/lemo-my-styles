#!/bin/sh
# Set up this style skill on this PC:
#   1. the Lemo-Opuscar library (clone or update) and its core tools
#   2. the style in ~/lemo-my-styles/<slug> (only if it isn't there yet; never overwrites)
# Prints LIB=<path> on the last line.
set -e
SKILL=$(cd "$(dirname "$0")/.." && pwd)
REPO=https://github.com/lemomo-ai/lemo-opuscar.git
LIB=${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}
json() { sed -n "s/^ *\"$1\": *\"\(.*\)\",\{0,1\}$/\1/p" "$SKILL/style/style.json" | head -1; }
SLUG=$(json slug); EN=$(json en); CN=$(json cn); BASE=$(json based_on); LINE=$(json line)

missing=""
for t in git node ffmpeg; do command -v $t >/dev/null 2>&1 || missing="$missing $t"; done
[ -n "$missing" ] && echo "! missing system tools:$missing (install them, then run this again)"

# 1. library: prefer the Lemo-Opuscar plugin's own setup script when the plugin is installed
SETUP=$(ls -d "$HOME"/.claude/plugins/cache/*/lemo-opuscar/*/skills/lemo-opuscar/scripts/setup.sh 2>/dev/null | tail -1 || true)
if [ -n "$SETUP" ]; then
  LEMO_OPUSCAR_HOME=$LIB sh "$SETUP" >/dev/null
  LEMO_OPUSCAR_HOME=$LIB sh "$SETUP" deps
else
  if [ ! -f "$LIB/AGENTS.md" ]; then
    echo "↓ cloning the Lemo-Opuscar library into $LIB"
    git clone --depth 1 "$REPO" "$LIB"
  fi
  if [ ! -d "$LIB/node_modules" ]; then (cd "$LIB" && npm install && npx playwright install chromium) || echo "! npm install failed: see $LIB/README.md"; fi
  echo "(tip: install the Lemo-Opuscar plugin in Claude Code for automatic updates: /plugin marketplace add lemomo-ai/lemo-opuscar)"
fi

# 2. the style
DEST=$HOME/lemo-my-styles/$SLUG
if [ ! -f "$DEST/STYLE.md" ]; then
  mkdir -p "$DEST"; cp -R "$SKILL/style/." "$DEST/"
  [ -f "$SKILL/SERIES.md" ] && cp "$SKILL/SERIES.md" "$DEST/"
  echo "✓ style installed in $DEST"
else
  echo "✓ style already in $DEST (left as it is)"
fi
R=$HOME/lemo-my-styles/README.md
if ! grep -q "| $SLUG |" "$R" 2>/dev/null; then
  [ -f "$R" ] || printf '# My styles\n\n| English | 中文 | Slug | Base | What it is | Folder |\n|---|---|---|---|---|---|\n' > "$R"
  echo "| $EN | $CN | $SLUG | $BASE (technique) | $LINE | |" >> "$R"
fi
echo "LIB=$(cd "$LIB" && pwd)"
