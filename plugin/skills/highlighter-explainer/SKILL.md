---
name: highlighter-explainer
description: Make code-built news and current-affairs explainer videos in the "Highlighter Explainer" style (荧光笔解说) - a flat editorial explainer on cream paper with yellow-highlighted headlines, ink-outlined cards with hard shadows, a red pen that circles and stamps the key fact, bars and step timelines, and a ticker band along the bottom; English or Hindi. Use when the user asks for an explainer "in Highlighter style", a Vox-like or online-news-style explainer, or a fact-by-fact explainer of a policy, event or number. No AI-generated video - everything is drawn in code with the Lemo-Opuscar tools.
---

# Highlighter Explainer

A film style made with the Lemo-Opuscar library. Everything on screen is drawn in code (Canvas 2D) and rendered with the library's tools; the score and foley are synthesized. Never use AI video or image generation.

The skill's base directory holds:
- `style/`: the style (`STYLE.md`, `CHANGES.md`, `DEMO.md`, `style.json`, `styleframe.jpg`, `test.jpg`, `test.mp4`) and its engine source in `style/demo/` (`main.js`, `index.html`, `mix.py`, `fonts/`, `FACTS.md`, `build.sh`).
- `scripts/install.sh`: sets up the library and installs the style on this PC.

## 1. Set up (first time on a PC, and at the start of each film)

Run `sh "<skill base directory>/scripts/install.sh"`. It:
1. finds or clones the Lemo-Opuscar library (`~/lemo-opuscar`, or `$LEMO_OPUSCAR_HOME`) and installs its core tools (Node packages, headless browser, Python). The first time takes a few minutes; run it in the background;
2. copies the style to `~/lemo-my-styles/highlighter-explainer/` if it is missing, and adds its row to `~/lemo-my-styles/README.md`;
3. prints `LIB=<path>` on its last line.

If it reports missing system tools (git, Node 18+, ffmpeg, Python 3.11+), tell the user what to install. Don't install system software yourself.

## 2. Make the film

Follow `$LIB/AGENTS.md` and `$LIB/DIRECTOR.md` (treatment first, then production, checks and delivery), with these settings:
- **Style**: read `~/lemo-my-styles/highlighter-explainer/STYLE.md` in place of a library style. For techniques read its `DEMO.md` and `demo/` code; the technique base is `$LIB/styles/news-package/`, with moves borrowed from `marker-paper` and `dataviz`.
- **Project folder**: `<film-slug>/` in the folder the user started from. Copy `index.html`, `main.js`, `mix.py` and `fonts/` from `style/demo/` as the starting engine and rewrite the pages for the new topic. Never edit the saved style. The demo is one example: never reuse its story, pages or timings.
- **Facts first**: every number on screen comes from an official source or is attributed; log claim, source and wording in the project's `FACTS.md`. Tag schematic graphics `ILLUSTRATIVE ONLY`.
- **Running tools** from `$LIB` with the project's absolute path: `still.mjs` (frames), `video.mjs --fps 30 --workers 4` (picture), `mux.sh video wav out 30 0` (sound at −14 LUFS).

## 3. Deliver

As `$LIB/DIRECTOR.md` §11 says: the MP4, a poster, `TREATMENT.md`, `CREDITS`, `FACTS.md`, the source with a one-command `build.sh`, and subtitles when there is a voice. Tell the user where the folder is.
