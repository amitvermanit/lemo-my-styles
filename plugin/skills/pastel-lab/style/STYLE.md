# Pastel Lab Explainer 粉彩实验室讲解 — Style Prompt

Made from a blank page; techniques from Mascot Screencast (living-screencast) in Lemo-Opuscar.

> A bright, calm higher-education explainer: a pastel stage where a keyed presenter opens the lesson, then real or drawn screens, step-by-step diagrams and kinetic key words carry it, every change landing on the spoken phrase.
> References (grammar only): modern university explainer channels (one idea per scene, diagrams that build up); Screen Studio-style product recordings (a device floating on a soft background, push-ins, tap ripples); presenter-led MOOC intros (a person sets up the lesson, then gets out of the way).
> Never copy their characters, layouts, logos or music.

A lesson of a topic, typically 1–6 min, 16:9. The user brings the narration (a green-screen presenter recording or an AI voice in Hindi or English), and real screenshots when there are any. You decide the story, scenes, diagrams, mock screens, guide character, sound and timing.

## 1. Essence, and what it is not

- **A lesson on a pastel stage.** A soft mint → lilac → cream gradient with slow, blurred colour blobs and a sparse drift of faint topic symbols (formulas, code brackets, units, chemical signs). Everything on it is a rounded white card, a pill or a device, with soft violet shadows.
- **The presenter opens, then steps aside.** A green-screen presenter is keyed and stands waist-up as a cut-out at the start, setting up the lesson. After that the graphics carry the narration and the presenter is hidden. They may return only as a small round bubble in a corner. **The presenter is on screen for at most 20 % of the film's running time** (all appearances added up). With an AI voice there is no presenter at all.
- **Screens are real when they can be, drawn when they can't.** A real screenshot goes in a floating phone or laptop. When there is no real screen, the film draws a clean mock screen in the same rounded look (HTML at the device's CSS size), never a fake of a real product's branding.
- **Diagrams build as they are spoken.** Nodes pop, arrows draw, bars grow, table rows reveal, each on its phrase.
- **Every visual change lands on the phrase it illustrates,** timed from the narration audio itself (pause detection, word timestamps or ears), not from subtitle files alone.
- **A guide character is optional and topic-specific** (a data packet for networking, a molecule for chemistry, an owl for literature, or none). It hops between the things being discussed and points; it never covers text being read.

Not a kids' cartoon (no toy world, restrained confetti, adult reading pace); not a talking-head video (presenter ≤ 20 %); not a dark tech keynote (always the light pastel stage); not a slideshow (every scene moves, nothing holds dead for more than ~1.5 s).

## 2. Materials & rendering

- 2D HTML/CSS/SVG, rendered frame by frame; every frame is a pure function of t.
- **Cards and pills**: white, radius 26–34 px (pills fully round), a solid 7–9 px lilac under-shadow (`#e3defa`/`#dcd6ff`) plus a soft violet blur. Tip boxes: cream with a dashed butter border.
- **Devices**: phone (430×880 CSS screen at 0.9) and laptop (1280×800 CSS screen at 0.72), dark violet bezel `#1f1b3d`, soft drop shadow. They float (slow bob ±10 px, tilt ±2–4°), push in on the detail being discussed, and swap pages by slide, slide-up or fade. Real screenshots are captured at device scale factor 2 so they stay sharp under push-ins.
- **Drawn mock screens**: rounded cards, real-looking but generic labels, the same type and palette; highlight targets are found by selector so they fit any language.
- **Presenter**: keyed with `tools/key_presenter.sh` (ffmpeg chromakey + despill) to transparent PNG frames at 30 fps; cut-out has a 6 px white outline and a soft violet ground shadow, waist-up from the bottom edge, about 80 % of frame height, on the left or right third. The bubble is a 260–320 px circle with a white ring and a violet halo. Frames are loaded per frame (`render(t)` awaits decode), so long clips stay light.
- **Callouts**: coral/violet rounded highlight boxes that pop and pulse gently; zoom lenses (a white-ringed circle with a violet line and dot back to the source); tap ripples for touches.
- **Diagrams**: icon nodes (150 px rounded squares with an emoji or drawn icon, label below), arrows 9 px violet with round caps and an arrowhead, drawn along their length; dashed arrows for optional paths. Bar charts: rounded bars that grow with a count-up value. Everything sized for a phone screen viewer.

## 3. Colour logic

- Ground: the pastel gradient `#e6f7f8 → #f1e9fb → #fff6d8`, blobs lilac `#a29bfe`, mint `#55efc4`, butter `#ffeaa7`, peach `#fab1a0` at low opacity.
- Ink `#2d3436` for body text; headlines deep violet `#3b2fb8` with a white offset shadow; secondary headlines teal `#00a383`.
- **Violet `#6c5ce7` is the accent**: kickers, arrows, the current highlight, the device bezel tint. Teal `#00b894` = right / done / success; coral `#ff7675` = attention, warning, wrong, the one thing to look at; butter `#fdcb6e` = reward, key result, the takeaway.
- Pills take mint `#d9fff3`, lilac `#f1efff`, cream `#fff3c4` or white backgrounds; never more than three pill colours in one frame.
- A brand colour, when the user has one, replaces violet as the accent; the pastel ground stays.

## 4. Type & subtitles

- **On-screen language follows the narration**: English narration → English text; Hindi narration → Hindi text in Devanagari (technical terms and numbers may stay in Latin script, as spoken).
- Faces (all OFL): **Lilita One** for headlines (Latin), **Fredoka** 500–700 for body, pills and labels (Latin), **Baloo 2** 500–800 for every Devanagari glyph (headlines at 800). The stacks fall back glyph by glyph, so mixed Hindi-English lines render in one go.
- Sizes for 1080p: headline 78–110 px, kicker 28 px spaced caps, pills 34–50 px, diagram labels 30 px, captions 36 px. Nothing under 26 px.
- Headlines enter word by word (rise + slight overshoot, 80 ms stagger). Kickers slide in from the left.
- **Key-point captions**: one short line per spoken sentence in a dark pill (`rgba(36,30,70,.86)`, white, 22 px from the bottom), in the narration's language: a summary, not a transcript. Full subtitles are delivered as a separate `.srt`, not burned in.
- Reading time: every text holds at least its reading time (Latin 15 cps, Devanagari ~12 cps + 1.5 s).

## 5. Motion quality

- 30 fps. Pops use a back-ease (overshoot ~1.7) over 0.45 s; slides ease out cubic; exits shrink and fade in 0.3 s.
- **Sync is the law**: each pop, tap, page swap, arrow and highlight sits on the onset of its phrase (±0.15 s). When the narration lingers (a long sentence, a pause), the scene holds and breathes (device float, blob drift, a gentle highlight pulse) rather than moving on early. Scene boundaries sit in the pause before the next spoken section.
- Idle motion everywhere: devices bob, blobs drift, symbols rise slowly, the guide character breathes and blinks. No dead hold over ~1.5 s.
- The guide character hops with anticipation, squash on landing; cheers only for a real milestone.
- Confetti only for milestones (a result, a solved problem, the end), 20–30 pieces.

## 6. Camera grammar

There is no camera move on the stage itself; the "camera" is the device and the cards.

| Move | What it expresses | Can serve |
|---|---|---|
| Device push-in (scale 1.1–1.25 toward a point) | "look here" | a form field; a formula on a page; a setting |
| Device swap side (left ↔ right between scenes) | a new part of the lesson | step 1 → step 2 |
| Lens zoom with connector | a detail too small to read | a value in a table; a label in a figure |
| Diagram build-up | a process or structure | a pipeline; a cycle; a hierarchy |
| Presenter cut-out → bubble | the presenter hands over to the material | intro → content; content → summary |
| Diagonal three-colour wipe (0.9 s) | chapter change | between major sections |

## 7. Sound palette

- Narration is the main track. Music: a light, warm bed (marimba arpeggio, glockenspiel phrases, soft shaker and claps; CC0 VCSL samples) at 90–112 BPM, at least 16 dB under the voice while speech is present (ducked), about 10 dB under in gaps.
- Foley, light and off word onsets: whoosh on wipes, pop on reveals, tick on bars and list items, tap clicks, a soft ding for correct/success, a glockenspiel sparkle for milestones.
- Master: −14 LUFS integrated, true peak ≤ −1 dBTP.

## 8. Native moves

- **Presenter hand-off.** The presenter's cut-out shrinks into the corner bubble (or exits down) on the phrase that introduces the first diagram or screen.
- **Phrase-locked build.** A diagram or list assembles one piece per spoken item; the guide character hops to each new piece.
- **Real screen, guided.** A floating device with tap ripples, a highlight box, and a lens zoom on the one value that matters.
- **Mock screen when there's no real one.** The same interaction drawn in the style's own rounded UI.
- **Kinetic takeaway.** The key term of the scene pops as a headline; its definition lands as a pill beneath it.
- **Counter.** Numbers count up inside cards or bars as they are spoken.

## 9. Pitfalls of the medium

- Presenter over 20 % of running time → add up every appearance (`window.PRESENTER_SHARE`, and `tools/presenter_check.py` in the build); shorten the intro or drop a return.
- Visuals early or late against the voice → time every beat from the narration audio. Subtitle files from TTS tools can drift by 1–3 s inside long passages; check pause positions and listen at scene boundaries before rendering.
- Green fringes or holes in the presenter → adjust key colour/similarity in `key_presenter.sh`; light the green evenly when recording; despill is on.
- Hindi text in a Latin-only face → every headline and body class must fall back to Baloo 2; check one Hindi frame per film.
- Fixed-coordinate highlights on drawn screens break when the language changes → target elements by selector.
- Too many render workers with many full-size screenshots → keep 3–4 workers.
- A drawn mock screen that imitates a real product's logo or branding → keep mock screens generic.
- Childish tone → keep confetti rare, symbols faint, reading pace adult. Confetti bursts go beside the text (near the guide), never over it.
- An empty magnifier lens in the video (fine in stills): Chrome paints a lens that pops in from scale 0 only at its first tiny size when every frame is screenshotted → the lens content keeps `will-change: transform` and a fixed height (kit.js `Lens`). Check one lens frame from the rendered MP4, not only a still.
- An item whose end time is `undefined` (an option passed through as `tout: o.tout`) never appears: it gets NaN for position and opacity → default with `?? 1e9`.
- A value that doesn't fit inside a short bar → `Bars` puts it just outside the bar, in the bar's colour; keep values `nowrap`.

## 10. Engine

In [`demo/`](demo/) (rebuild: `sh demo/build.sh`; how it was made: [`DEMO.md`](DEMO.md)): `kit.js` (the reusable engine: pastel background and topic symbols; `Scene` with pills, heads, kickers, cards, emoji; `Device` phone/laptop with screenshots or drawn mock screens, taps, highlights by box or selector; `Lens`; `Diagram` nodes + drawn arrows; `Bars`; `Presenter` keyed-frame player with cut-out and bubble modes and the 20 % tally; `Mascot` for any SVG guide with `.armL/.armR/.eyes`; confetti; wipes; key-point captions; sound-event export), `index.html` (fonts, CSS for every piece), `film.js` (the demo's scenes), `tools/key_presenter.sh`, `tools/presenter_check.py`, `tools/mix.py` (music bed, foley, ducking, narration). Techniques from `$LIB/styles/living-screencast/` (device walkthrough grammar) and the library's `core/render` and `core/audio` tools.

## 11. Variation space

You decide per film: the topic, scene order, the guide character (or none), diagram types, which screens are real or drawn, phone vs laptop, presenter side, the music tempo and key, the opening and the ending.

- Openings: **presenter with the question** (the cut-out asks the lesson's question beside the title); **cold diagram** (a diagram already half-built, the voice explains while it completes); **the screen first** (the device lands with the problem on it).
- Structures: **step by step** (Step 1 / 2 / 3 kickers); **myth vs fact** (two columns, coral vs teal); **case walkthrough** (one real example from start to finish on a device).
- Endings: **recap card** (three ticks pop with the key points); **presenter bubble returns** for one line and a call to action; **the next lesson** teaser card.
