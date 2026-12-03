---
name: pastel-lab
description: Make code-built higher-education explainer videos in the "Pastel Lab Explainer" style (粉彩实验室讲解) - a bright pastel stage where a keyed green-screen presenter opens the lesson (at most 20% of the film), then real or drawn phone/laptop screens, step-by-step diagrams and kinetic key words carry it, synced to the narration, in English or Hindi. Use when the user asks for a lesson, course or university explainer video "in Pastel Lab style", a pastel explainer with a presenter, or a screen-walkthrough lesson. No AI-generated video - everything is drawn in code with the Lemo-Opuscar tools.
---

# Pastel Lab Explainer

A film style made with the Lemo-Opuscar library. Everything on screen is drawn in code (HTML/Canvas) and rendered with the library's tools. Never use AI video or image generation.

The skill's base directory holds:
- `style/`: the style (`STYLE.md`, `CHANGES.md`, `DEMO.md`, `style.json`, `styleframe.jpg`, `test.jpg`) and its engine source in `style/demo/` (`kit.js`, `film.js`, `index.html`, `fonts/`, `presenter/`, `tools/`, `build.sh`).
- `scripts/install.sh`: sets up the library and installs the style on this PC.

## 1. Set up (first time on a PC, and at the start of each film)

Run `sh "<skill base directory>/scripts/install.sh"`. It:
1. finds or clones the Lemo-Opuscar library (`~/lemo-opuscar`, or `$LEMO_OPUSCAR_HOME`) and installs its core tools (Node packages, headless browser, Python). The first time takes a few minutes; run it in the background;
2. copies the style to `~/lemo-my-styles/pastel-lab/` if it is missing, and adds its row to `~/lemo-my-styles/README.md`;
3. prints `LIB=<path>` on its last line.

If it reports missing system tools (git, Node 18+, ffmpeg, Python 3.11+), tell the user what to install. Don't install system software yourself.

## 2. Make the film

Follow `$LIB/AGENTS.md` and `$LIB/DIRECTOR.md` (treatment first, then production, checks and delivery), with these settings:
- **Style**: read `~/lemo-my-styles/pastel-lab/STYLE.md` in place of a library style. For techniques read its `DEMO.md` and `demo/` code; the technique base is `$LIB/styles/living-screencast/`.
- **Project folder**: `<film-slug>/` in the folder the user started from. Copy `kit.js`, `index.html`, `fonts/` and `tools/` from `style/demo/` as the starting engine and write a new `film.js` for the new lesson. Never edit the saved style. The demo is one example: never reuse its story, shots or timings.
- **Narration**: the user brings it (a green-screen presenter recording, or an AI voice in Hindi or English). Key the presenter with `tools/key_presenter.sh`, keep the presenter at most 20 % of the running time (`tools/presenter_check.py`), and land every change on the spoken phrase.
- **Screens**: use the user's real screenshots when there are any; otherwise draw mock screens in code.
- **Running tools** from `$LIB` with the project's absolute path: `core/render/events.mjs`, `still.mjs` (frames), `video.mjs --fps 30 --workers 4` (picture), `mux.sh video wav out 30 0` (sound at −14 LUFS).

## 3. Deliver

As `$LIB/DIRECTOR.md` §11 says: the MP4, a poster, `TREATMENT.md`, `CREDITS`, the source with a one-command `build.sh`, and subtitles when there is a voice. Tell the user where the folder is.
