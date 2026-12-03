# Pastel Lab Explainer 粉彩实验室讲解: demo film

One example among many. Don't reuse its story, arc, shots, props or timings.

**"How DNS finds a website"**, Computer Networks · Lesson 4. 25.5 s, 1920×1080, 30 fps, music and foley, no voice (a voice is a separate test). Rebuild: `sh demo/build.sh` (writes to `$OUT`, default `~/pastel-lab-out`). Film: [watch on YouTube](https://youtu.be/qzw7CWTf6rI), poster [`test.jpg`](test.jpg).

## Story

A browser needs an address for a name. An envelope-shaped data packet (the topic's guide character) hops along the lookup chain until the name server answers. Then the same lookup is seen from the user's side in a browser, then why caching makes it fast, then a recap that points to the next lesson.

## Shots

| Time | Beat | What is on screen | Shows (CHANGES.md row) |
|---|---|---|---|
| 0–3.6 | Presenter opens | Keyed cut-out presenter left (white outline, soft shadow); kicker, two-line word-by-word headline (second line teal), mint pill | Presenter, Type, Motion |
| 3.6–11.0 | The lookup chain | Five diagram nodes pop in phrase by phrase, arrows draw between them; the packet hops node to node with "Where to?" / "Found it!" bubbles; the IP pill rides the dashed teal return curve; the answer pill lands with a ding | Native move *phrase-locked build*, Guide, Camera *diagram build-up* |
| 11.0–17.0 | In the browser | Drawn laptop slides in; the URL types itself (key clicks), tap on the address bar, load bar, the site fades in; numbered step pills; magnifier **lens** on the "Connected to" status; the presenter returns as a **corner bubble** for 1.4 s | Screens (*mock screen*), Camera *device push-in*, *lens zoom*, *presenter hand-off* |
| 17.0–22.0 | Why caching matters | Bar race 2 ms vs 120 ms (counters), takeaway pill in butter; phone with a drawn settings screen, tap and violet highlight on "Private DNS" | Native moves *counter*, *mock screen*; Colour (teal success / coral attention / butter takeaway) |
| 22.0–25.5 | Recap | Three ticked pills rise; teal "Next lesson" kicker; one small confetti burst beside the packet, never over the text | Tone (confetti only for the milestone), *kinetic takeaway* |

Three-colour wipes cut between chapters. Presenter on screen 4.8 s of 25.5 s = 18.8 % (`tools/presenter_check.py`).

## Palette

Ground: pastel gradient `#e6f7f8 → #f1e9fb → #fff6d8` with four slow blurred blobs (lilac, mint, butter, peach) and faint drifting topic symbols (`{ }`, `TCP`, `192.168`, `.edu`…, 13 % opacity). Violet `#6c5ce7` accent and headline `#3b2fb8`; teal `#00a383` success; coral `#ff7675` attention; butter `#fdcb6e` / cream `#fff3c4` takeaway; ink `#2d3436`.

## Score and sound

Original, 96 BPM, C major, I–vi–IV–V: low marimba bass on 1 and the "and" of 3, soft marimba 8th-note arpeggio, glockenspiel line every other four-bar phrase, quiet shaker; final C chord with two glockenspiel notes at the end. VCSL samples (CC0), light room. The bed sits 10 dB under the voice reference, ducked 6 dB more under speech when there is a narration (`--voice`). Foley from the page's cue list: whooshes for wipes and heads, pops for items, clicks for keys and taps, ticks for bars, a zoom swish for the lens, a ding for the answer, a glockenspiel sparkle for the confetti. Mastered to −14 LUFS by `mux.sh` (measured −14.3 LUFS, −1.4 dBTP).

## Build notes

- `build.sh` copies the source to `$OUT/src`, keys `presenter/placeholder_greenscreen.mp4` there with `tools/key_presenter.sh` (6 s → 180 PNG frames), exports cues with `core/render/events.mjs`, runs `presenter_check.py` and `mix.py`, renders with `video.mjs` (4 workers), muxes with no grain, and renders the poster (2.5 s) and both style frames (`?mode=frame`, `&lang=hi`).
- `?mode=frame` is the approved style frame; `?lang=hi` switches every string to Hindi in Baloo 2.
- The presenter is a drawn stand-in (`presenter/placeholder/index.html`). For a real film, record on even green, key it with `key_presenter.sh`, and tune similarity if fringes show.
- Fixed while making it: bars whose end time was undefined never showed; a magnifier lens that came up blank in the MP4 though fine in stills (now `will-change: transform` + fixed height); presenter bubble moved off the lens; confetti moved off the recap text. All in STYLE.md §9.

## Which file draws what

| File | Draws / does |
|---|---|
| `demo/index.html` | stage, fonts (Baloo 2 local, Lilita One / Fredoka from `$LIB/core/fonts`), CSS for devices, pills, cards, heads, diagram nodes, bars, lens, presenter cut-out and bubble, caption pill |
| `demo/kit.js` | the reusable engine: background and symbols, `Scene` items and entrances, `Device` phone/laptop with keyed screens, taps, selector highlights, `Lens`, `Diagram`, `Bars`, `Presenter` (cut / bubble, 20 % tally), `Mascot` (any SVG with `.armL/.armR/.eyes`), confetti, wipes, captions, sound cues |
| `demo/film.js` | this demo only: the packet guide SVG, drawn browser and settings screens, the five scenes, the style frame |
| `demo/tools/mix.py` | music bed, foley, optional narration with ducking |
| `demo/tools/presenter_check.py` | the 20 % presenter rule from `events.json` |
| `demo/tools/key_presenter.sh` | green-screen clip → transparent PNG frames + its audio |
