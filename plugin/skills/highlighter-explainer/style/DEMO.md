# Highlighter Explainer — demo film: "Why India runs on one clock"

One example among many. Don't reuse its story, arc, shots, props or timings.

30 s, 1920×1080, 30 fps. Music and sound effects, no voice, no subtitles.

## Story

India keeps one clock (UTC+5:30) across a country 29° of longitude wide, so the sun rises almost two hours earlier in the east than in the far west. Why keep one clock, and how did it come to be?

## Shots (four pages)

| Time | Page | Kicker / headline | What builds | Native moves |
|---|---|---|---|---|
| 0–7.2 | 1 | IST · INDIAN STANDARD TIME / ONE COUNTRY, ONE CLOCK | "1" (time zone) and "+5:30" pop in; the red pen loops ":30"; body line with "half hour" highlighted | highlight the headline, circle the number |
| 7.2 | — | yellow full-frame wipe | | yellow wipe |
| 7.6–14.8 | 2 | THE PROBLEM / THE COUNTRY IS WIDE | outlined bar in degrees; red "2 HOURS" threshold; fills 15° = 1 h, then 14° = 56 min and stops short; west/east labels; "1 h 56 min of sun time" | bar vs threshold |
| 14.8 | — | yellow wipe | | |
| 15.2–22.8 | 3 | THE DEBATE / WHY KEEP ONE CLOCK? | three cards drop left to right (FOR / AGAINST / PROPOSED 2017); 0.6 s near-silence; STILL ONE CLOCK stamp on the proposal; slow 1.03× push | cards build the argument, stamp the verdict |
| 22.8 | — | navy wipe, top to bottom | | |
| 23.3–30 | 4 (navy) | HOW WE GOT HERE / HOW INDIA SET ITS CLOCK | step timeline 1906 ✓ → 1948 ✓ → 1955 ✓ → TODAY ?; takeaway headline ONE CLOCK, A TWO-HOUR SKY | step timeline |
| all | — | ticker band with red progress line | | ticker band |

People-vs-seats squares (native move 6) aren't in this film; the function pattern is the bar's `outlinedRect` in rows.

## Palette in use

Paper `#F2E9D8`, ink `#16181D`, highlighter `#FFD21F`, red `#E23B2E`, blue `#2347D9`, orange `#F07A1A`, teal `#13917F`, navy `#191D2C`.

## Score

116 BPM, C – Am – F – G. Soft kick on 1 and 3, clap on 2 and 4, hats on the off-eighths, muted plucks in eighths, a tremolo Rhodes-like pad, a short saturated bass. Near-silence for 0.6 s before the stamp; the navy ending keeps pad and plucks only; a final C chord. Foley: paper slide on cards (+ a soft thud), marker squeak on the red loop, slide on headline wipes, whoosh on section wipes, thump + low-passed clack on the stamp, pops and a faint ding on timeline nodes.

## Build notes

- `demo/build.sh`: events → readcheck → video (4 workers) → `mix.py` → `mux.sh` (−14 LUFS, no grain). Output to `$OUT` (default `../out`).
- `main.js`: all timing hangs off `T1, T2, T3` (wipe starts) and `S2, S3, S4` (page starts). Each page is a function `pageN(t)`; every part takes its own start time, so moving a beat is one number.
- `redCircle` is seeded (`seed`) and drawn by path length at 900 px/s; widen `rx` if it touches a neighbouring glyph.
- `TEXTS(t)` renders the frame with recording on: every part calls `rec()` once it's fully in, so readcheck times what the viewer can actually read. Sources and the ticker are `pass: true`.
- `≈` isn't in the Poppins Latin subset: write "about" or "=" instead (or add the symbols subset).
- Facts and sources: `demo/FACTS.md`.
