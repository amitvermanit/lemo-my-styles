# Highlighter Explainer (荧光笔解说) — Style Prompt

Made from a blank page; techniques from Broadcast News Package (news-package) in Lemo-Opuscar. Moves borrowed from Marker on Paper (marker-paper) and Data Storytelling (dataviz).

> A flat editorial explainer printed on warm cream paper. Every section opens with a heavy all-caps headline set on a yellow highlighter block under a small black kicker tag; facts arrive as ink-outlined cards with hard offset shadows that drop in one at a time, left to right; numbers are drawn as plain flat bars, pictograms and step timelines; and a red marker circles, underlines and stamps the one thing that matters. A ticker band runs along the bottom of every frame, and a full-frame yellow wipe turns each page. The ending moves to dark navy paper.
> References (grammar only): web-native online news explainers of the 2010s–20s (highlighted headlines, annotated charts, a page that builds one fact at a time); print-magazine fact boxes; a reporter's red pen on a printout. Copy none of their logos, idents, fonts, colours or music, and never name them in the film.

## 1. Essence, and what it is not

- **One page per idea.** Each section is a page: kicker → highlighted headline → one graphic that builds. A page answers one question.
- **The highlighter is the hierarchy.** Yellow belongs only to headlines and the one key word in a body line. If everything is yellow, nothing is.
- **Flat print, hard shadows.** Cards, bars and tags are flat colour with a 3 px ink outline and a hard ink shadow offset (+8, +8). No gradients, no glow, no blur, no 3D.
- **The red pen judges.** Red is the reporter's hand: a loop around the decisive number, an underline, an arrow, a tilted stamp (FELL SHORT, PASSED). One red judgement per page, drawn stroke by stroke.
- **Facts build left to right.** Comparisons are cards or columns that arrive one by one, each with a coloured header for its side.

Not **Broadcast News Package** (no dark newsroom, no lower-third strap, no rundown, no brand plate: the page is the paper itself). Not **Caption News** (no footage, type is ordered and mid-sized, the graphic leads). Not **Marker on Paper** (the type is set, not hand-lettered; only the red judgement is hand-drawn). Not a slide deck (no centred title-and-bullets, no page curls, no fades).

## 2. Frame and layout (1920×1080)

| Zone | Position | Content |
|---|---|---|
| Kicker tag | x 64, y 52, height 34 | black tag, yellow caps `DATE · TOPIC` / `WHAT IT MEANS`, Poppins 600, 20 px, tracking 1 px |
| Headline | x 64, y 98, height 76 | Poppins 800 caps 56 px, ink on a yellow block that wipes in left→right (padding 14 px) |
| Aside | right-aligned x 1856, y 128 | small caps grey `ILLUSTRATIVE ONLY` / `WHAT THE GOVERNMENT SAYS`, 16 px |
| Content | x 64–1856, y 220–940 | the page's one graphic |
| Source line | x 64, y 978 | Poppins 500 15 px, ink at 55 % |
| Ticker band | y 1010–1080, full width | ink band, a red 6 px progress line on its top edge (film progress), scrolling caps `/// SECTION · EXPLAINED` in yellow and paper, 18 px |

Left-aligned grid, 64 px margins, 32 px gutters. Nothing centred except the end card.

## 3. Materials and rendering

- Canvas 2D, flat fills. Paper `#F2E9D8` with a very fine, static grain (2 % noise, fixed seed) and a 6 % vignette; the grain never moves.
- **Cards**: paper-light fill `#FBF6EC`, 3 px ink outline, hard shadow (+8, +8) in ink, a header strip in the side's colour with white caps 18 px.
- **Bars**: a flat ink-outlined track in `#E4DAC6`, filled by side colour from the left; a threshold is a red vertical tick with a caps label above.
- **Pictograms**: squares in rows (1 square = a fixed unit, stated); people and seats as filled squares with a 2 px outline.
- **Red marks**: a 5 px round-capped marker stroke, slightly wobbly (seeded noise), drawn with a growing path length; the loop overshoots its start by 8 %.
- **Stamp**: red double-outlined rectangle, caps 44 px, rotated −6° to −9°, 3 % ink dropout texture.
- **Dark pages**: navy `#191D2C`, the same parts inverted (paper text, yellow headline blocks keep ink text).

## 4. Colour

| Role | Value | Use |
|---|---|---|
| paper | `#F2E9D8` | the ground |
| card | `#FBF6EC` | card bodies |
| ink | `#16181D` | text, outlines, shadows, kicker tag, ticker band |
| highlighter | `#FFD21F` | headline blocks, key word blocks, kicker text, the section wipe |
| red pen | `#E23B2E` | circles, underlines, stamps, thresholds, warnings — judgement only |
| side A | `#2347D9` blue | first side / the "yes" |
| side B | `#F07A1A` orange | second side / the "no" |
| side C | `#13917F` teal | a third side or neutral category |
| muted | `#8A8270` | asides, axis labels, empty tracks' text |
| navy | `#191D2C` | the ending's paper |

At most three side colours on one page. Ink text on yellow; never yellow text on paper.

## 5. Type

- **Poppins** (OFL, Google Fonts) only: 800 for headlines, big numbers and stamps; 600 for card headers, labels and kickers; 500 for body and sources. Poppins covers Latin and Devanagari, so Hindi films use the same family.
- Headlines: caps, 56 px, ≤ 28 characters per line, one line (two only on the title page).
- Body: sentence case, 26 px, line height 1.35, ≤ 40 characters per line.
- Big numbers: 800, 96–140 px, coloured by their side; they count up only when the figure is real data.
- Kicker and ticker: caps with 1 px tracking.

## 6. Motion

- **Snappy and stepped by beat**, 112–124 BPM grid. Every entry has an ease-out-back with a small overshoot (6–10 %), 0.25–0.4 s.
- Headline: the yellow block wipes left→right (0.3 s), the words stamp in 0.06 s behind it.
- Kicker tag: slides 20 px from the left with the block.
- Cards: drop 40 px from above with their shadow growing from 0 to +8 (as if laid on the page), 0.35 s apart.
- Bars fill from the left in 0.6 s (ease-out); numbers roll with them.
- Red marks draw at 900 px/s with a squeak; a stamp lands from 1.6× scale in 0.14 s with a 4 px shake.
- Ticker scrolls continuously at 60 px/s.
- **A new action every 0.6–1.2 s** inside a page; no frame flat for more than 1.5 s except one deliberate pause per film.

## 7. Camera and editing grammar

- No camera moves except one slow push (≤ 1.06×) on a page that holds for its argument, and a hard push-in (1.0 → 1.25) on the decisive number.
- **Section change = the yellow wipe**: a full-frame highlighter panel sweeps in from the left (0.35 s), holds 2 frames, sweeps out to the right revealing the new page. The new page's kicker and headline enter under it.
- **Within a section**: the page stays and builds; new elements are added, nothing replaces the whole page.
- **Ending**: the paper turns navy behind the last section with a vertical wipe in navy.
- No dissolves, no fades between pages, no 3D flips, no page curls.

## 8. Sound palette

| Layer | What | Level |
|---|---|---|
| Narrator (when the film has one) | one sentence per build step, starting 0.1 s after it | music ducked −8 dB under speech |
| Bed | 116 BPM light electronic-pop: muted plucks, soft kick on 1 and 3, clap on 2 and 4, a warm Rhodes pad | quiet, never busy |
| Foley | paper slide on card drops, marker squeak on red strokes, a thick thud + clack on stamps, a whoosh on the yellow wipe, soft ticks on rolling numbers, a pop on headline stamps | clear, close, dry |
| Signature | one bar of silence before the verdict stamp; the bed drops to pad only on the navy ending | |

Master −14 LUFS, true peak ≤ −1 dBTP (`core/render/mux.sh`). Foley synthesised (`core/audio/sfx.py`).

## 9. Native moves

1. **Highlight the headline** — every page opens with the yellow block wiping under a heavy caps headline, a kicker tag above it.
2. **Circle the number** — the red marker loops around the decisive figure, overshooting its start, with a squeak.
3. **Stamp the verdict** — a tilted red stamp lands once per section at most, after one beat of silence.
4. **Cards build the argument** — one card per side or fact drops in left to right, coloured header first, each with its hard shadow.
5. **Bar against the threshold** — a flat bar fills toward a red threshold tick; it either crosses it or stops short.
6. **People vs seats** — two pictogram rows (one unit stated) compared side by side, an arrow showing what moves.
7. **Step timeline** — stages on a line with ✓ for done and ? for not yet; the line fills to the current stage.
8. **The yellow wipe** — the section change is the highlighter itself sweeping across the frame.
9. **The ticker band** — `/// SECTION · EXPLAINED` scrolls along the bottom from start to end; its top edge is a red progress line.

## 10. Engine

Canvas 2D page per film (`index.html` + `main.js`) exposing `DUR`, `render(t)`, `READY`, `EV`, `TEXTS`. Fonts from `fonts/` (Poppins woff2, OFL). Parts as functions of (t, start) in [demo/main.js](demo/main.js): `kicker`, `headline`, `body` (key-word highlight), `card`, `aside`, `source`, `redCircle`, `stamp`, `wipe` (yellow), `navyWipe`, `ticker`; bars, pictograms and the step timeline are built per page from `outlinedRect` and canvas paths. Score and foley: [demo/mix.py](demo/mix.py), fully synthesized. Build notes: [DEMO.md](DEMO.md). Techniques from `$LIB/styles/news-package/demo/main.js` (package parts, stamps, band wipes) and `$LIB/core/lib.js`, `$LIB/core/audio/sfx.py`.

## 11. Material

- **Facts first.** Every number on screen comes from an official source or is attributed to the report it comes from; log claim, source and wording in `FACTS.md`. Uncertain figures are labelled (`first reports show`, `not reported yet`).
- **Illustrative graphics are tagged** `ILLUSTRATIVE ONLY` in the aside position whenever the shapes stand for an idea, not real data.
- Source line on every page that shows a figure.
- No photos needed; if the user supplies photos or a logo, photos sit inside an ink-outlined card with a hard shadow and a coloured header, never full-frame. Real people are named in card headers, never caricatured.
- Logos of parties, companies or institutions are not used; set the name in type.

## 12. Pitfalls

- **Yellow everywhere.** Highlighter on more than the headline plus one key word kills the hierarchy.
- **Red as decoration.** Red only judges; a red card header or a red side colour confuses it with the pen. Use red for a side only when that side *is* the warning, and then drop the circle on that page.
- **Shadows without outlines** read as blur; every shadowed shape has its 3 px ink outline.
- **Cards too tall.** A card holds ≤ 4 lines of body; more means two cards or a new page.
- **Ticker over content.** Content ends at y 940; the source line at 978 sits clear of the band.
- **Headline overflow.** At 56 px caps, more than ~28 characters runs past the safe width: shorten, never shrink below 48 px.
- **Rolling fake numbers.** Only real data counts up; a schematic figure appears whole.
- **Wobble that moves.** The red stroke's wobble is seeded per mark; never re-randomise per frame.
- **Missing glyphs.** The Poppins Latin subset has no `≈`, `→` or `✓`: write words or "=", draw ticks and arrows as paths, or add the symbols subset to `fonts/`.

## 13. Variation space

Decide per film: the topic, the number of sections (3–7), which native moves each section uses, whether there is a narrator, the ticker words, and whether the ending goes navy.

- **Three structures:** news hook → "so what is it?" → background → rounds of events → reactions → what happens next; a single question answered in steps; a myth-vs-fact series of pages.
- **Three openings:** the decisive number first (cold open on a bar), a highlighted question, a kicker-only date page.
- **Three endings:** navy step timeline with an open question; a final stamp; a one-line highlighted takeaway.
