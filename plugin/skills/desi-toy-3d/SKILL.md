---
name: desi-toy-3d
description: Make code-built 3D cartoon videos in the user's own "Desi Toy Cartoon 3D" style (rounded toy-like characters in a sunlit Indian village, cut like a music video, comic speech bubbles), including new episodes of the "MOMO vs NAYU" series and children's educational videos in that look. Use when the user asks for a Momo/Nayu episode, a video "in my 3D cartoon style", "desi toy 3D", or educational content with these characters. No AI-generated video: everything is drawn in three.js code with the Lemo-Opuscar tools.
---

# Desi Toy Cartoon 3D

The user's own film style and series. Everything is drawn in code (three.js) and rendered with the Lemo-Opuscar library's tools. Never use AI video or image generation.

The skill's base directory holds:
- `style/`: the style (`STYLE.md`, `CHANGES.md`, `DEMO.md`, `style.json`, `styleframe.jpg`, `test.jpg`) and its engine source in `style/demo/` (`kit.js`, `chars.js`, `world.js`, `film.js`, `index.html`, `build.sh`).
- `SERIES.md`: the cast sheet and episode log for MOMO vs NAYU. **Read it before any episode.**
- `scripts/install.sh`: sets up the library and installs the style on this PC.

## 1. Set up (first time on a PC, and at the start of each film)

Run `sh "<skill base directory>/scripts/install.sh"`. It:
1. finds or clones the Lemo-Opuscar library (`~/lemo-opuscar`, or `$LEMO_OPUSCAR_HOME`) and installs its core tools (Node packages, headless browser, Python). The first time takes a few minutes; run it in the background;
2. copies the style to `~/lemo-my-styles/desi-toy-3d/` if it is missing, and adds its row to `~/lemo-my-styles/README.md`;
3. prints `LIB=<path>` on its last line.

If it reports missing system tools (git, Node 18+, ffmpeg, Python 3.11+), tell the user what to install. Don't install system software yourself.

## 2. Make the film

Follow `$LIB/AGENTS.md` and `$LIB/DIRECTOR.md` (treatment first, then production, checks and delivery), with these settings:
- **Style**: read `~/lemo-my-styles/desi-toy-3d/STYLE.md` in place of a library style. For techniques read its `DEMO.md` and `demo/` code; the technique base is `$LIB/styles/brick-toy/`.
- **Project folder**: `<episode-slug>/` in the folder the user started from. Copy `kit.js`, `chars.js` and `world.js` from `style/demo/` as the starting engine, and write a new `film.js` for the new story. Never edit the saved style.
- **Running tools** from `$LIB` with the project's absolute path: `still.mjs` (frames), `video.mjs --fps 24 --workers 4` (picture), `readcheck.mjs` (bubble reading time), `mux.sh video wav out 24 1` (sound at −14 LUFS). Pages load library files as `/core/…` and `/node_modules/…`; the project is served at `/@film/`.
- **Series episodes**: keep the cast exactly as in `SERIES.md`. New characters get a `makeRig` build and their own colour pair. After delivery, add the episode to the log in `SERIES.md`, both in this skill and in the copy in `~/lemo-my-styles/desi-toy-3d/` if one exists.
- **Educational films**: the same look; use projected labels (STYLE.md §8) for the teaching points, and add a narrator only if the user asks.

## 3. The user's standing preferences

- Talk to the user in English.
- No AI-generated video or images. Code draws everything.
- Children-safe: chases, falls and fights are gentle (splashes, tugs, comic falls).
- Dialogue in comic bubbles (Hinglish by default), no voice unless asked; an `.srt` with English glosses is a bonus.
- When a reference video is given: match its shots and cut points (ffmpeg scene detection `select='gt(scene,0.28)'`) and use its audio only if the user asks. The music's rights are the user's responsibility; say so at delivery.
- Show 1–2 test frames before a full render when the look or the cast changes.
- Before the final render, check a contact sheet of every shot: faces turned toward the camera, no camera inside a head, props held in hands, costumes appearing at the right moment, effects sized to the shot.

## 4. Deliver

As `$LIB/DIRECTOR.md` §11 says: the MP4, a poster, `TREATMENT.md`, `CREDITS`, the source with a one-command `build.sh`, and (when there are bubbles) an `.srt`. Tell the user where the folder is.
