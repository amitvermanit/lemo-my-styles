# Desi Toy Cartoon 3D — how the demo was made

One example among many. Don't reuse its story, arc, shots, props or timings.

**Film:** *Baby Batman Part 5 — MOMO vs NAYU: The Teddy Rescue* (1:46, 1920×1080, 24 fps; [watch on Instagram](https://www.instagram.com/reel/DgXi-04Moba/)). Episode 1 of the series. The film is not stored in this repo because its soundtrack belongs to the reference video.

## Story
A shot-for-shot retelling of a live-action village comedy short, with the characters swapped. Momo (the younger sister: curly hair, pink shirt, homemade bat mask, cape and badge) is the hero on a toy unicorn on wheels. Nayu (the older sister: short bob, red headband, clown face paint, purple suit, green shirt) is the playful villain on a pink tricycle. Teddy is the prize. Dawn by the railway → WANTED posters → Nayu lures Teddy with a lollipop → Momo suits up in the mud hut → the unicorn wakes in the shed → a ride through the village (tea stall, barber, pump, women, a bullock cart) → a face-off and a chase → the tricycle sails off the bank, Momo leaps and plucks Teddy in mid-air → a splash fight in the pond → Nayu gives up → all three walk home → "THE END… OR IS IT?".

## Shots
66 shots, one function each (`S[0]`–`S[65]` in `demo/film.js`), on the reference's exact cut points measured with ffmpeg scene detection (`select='gt(scene,0.28)'`), stored in `T`.

## Palette
Hero pink #ff8fbc and navy #23283f; villain purple #7b4fc4, green #3fbf5a and white face paint; unicorn white with pink and lilac mane; tricycle #ff4f93; gold badge #ffc93a; haze #f3e2c6.

## Score
The reference video's own soundtrack, supplied by the user (rights are the user's), muxed at −14 LUFS. No voice; 9 Hinglish bubbles (`BUB`) plus title and end card.

## Build
`demo/build.sh` (set `REF` to the reference video, which provides the audio; `OUT` for the output folder). Steps: `readcheck.mjs` → `video.mjs --fps 24 --workers 4` → extract the audio → `mux.sh` → poster still.

## Which file draws what
- `kit.js`: materials, primitives, face curves, eyes, textures, IK.
- `chars.js`: rig and poses; Momo, Nayu, Teddy, unicorn, tricycle, villagers, ox.
- `world.js`: the village, railway, hut, shed, tea stall, barber, pump, pond, cliff, hut interior.
- `film.js`: lights, camera, shots, particles, bubbles, titles.

## Lessons from review
Back-of-head framings, POV cameras inside heads, a badge hidden inside a body, the costume showing before the change, and oversized ripples were each found on contact sheets and fixed. Make a contact sheet of every shot before the final render.
