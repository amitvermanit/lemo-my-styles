# Desi Toy Cartoon 3D (印度乡村玩具卡通3D) — Style Prompt

Made from a blank page; techniques from Brick Toy (brick-toy) in Lemo-Opuscar.

> Smooth, rounded toy-like 3D characters in a sunlit Indian village, shot like a live-action music video: warm low sun, soft shadows, haze, gentle depth of field, and comic speech bubbles for every line of dialogue. Playful, safe for children, cut to music.
> References (grammar only): desi village comedy shorts and music videos (handheld-feeling shot rhythm, everyday village life as a backdrop); vinyl toy and soft-plastic figure photography (rounded forms, glossy eyes); comic books (bubbles). Never copy their characters, layouts, typefaces or music, and never name them in the film.

## 1. Essence, and what it is not

- **Toy-figure characters**: every body is built from spheres, capsules and cylinders; heads are big spheres (about 1/4 of the height), eyes are glossy black irises with two white highlights, mouths and brows are swappable curves that lie on the face. No noses except a clown nose or a tiny bump.
- **A real-looking place under a real sun**: PBR materials, one warm directional sun with soft shadows, a sky dome with a sun glow, distance haze, depth of field that grows as the lens gets longer.
- **Cinema grammar, not cartoon grammar**: shots are framed and cut like live action (close-ups, inserts, over-the-shoulder, POV, tracking), often on a music track's cut points.
- **Words live in comic bubbles** on a 2D layer above the picture, tail pointing to the speaker's head.
- **Children-safe action**: chases, leaps and fights become splashes, tugs and comic falls. Nobody is hurt; danger is never shown as real.

**What it is not.** Not *Brick Toy* (no studs, no macro desk, no stop-motion stepping: motion is smooth on ones). Not *Low-poly Island* (no faceting, no isometric orthographic lens). Not a 2D cartoon (*Mid-century Cartoon*, *Sci-Fi Sitcom Toon*): no outlines, no flat colour. Not a crayon or paper style (*Crayon World* was tried and rejected for this look). Not photoreal: forms stay simple and soft.

## 2. Materials & rendering

- three.js r170 (WebGL), `MeshStandardMaterial` only, cached by colour and options (`M()` in `demo/kit.js`). Roughness .55–.8 for cloth and skin, .2–.3 for eyes and plastic, metalness .85 for steel (lota, badge, bells).
- Image-based fill from `RoomEnvironment` through PMREM, `scene.environmentIntensity ≈ .45`, so metal and plastic never go black.
- Lights: `HemisphereLight` (sky blue over earth brown, ~1.15) + one sun `DirectionalLight` (warm, ~3.0) with 2048² PCF-soft shadows whose frustum follows the subject (`sunFrom(target, offset)`), + a weak warm rim from behind. Interiors: lower the hemisphere, add a warm point lamp and light shafts (additive, transparent cones).
- ACES filmic tone mapping, exposure ~1.05, sRGB output.
- Post (`/core/three/post.js` `makePost`): depth of field focused on the camera's look-at point, aperture rising as the field of view narrows (wide shots nearly sharp, close-ups soft behind); weak bloom (strength .2, threshold .9); warm vignette (amount .32, warm .4, saturation 1.08).
- Surfaces get texture from small procedural canvas textures (`texNoise`: speckles of 2–4 related colours), never photos. Thatch, mud walls, grass, mustard fields and dust all come from this.
- Particles are spheres or rings with transparency: dust puffs behind wheels, splash droplets on a ballistic arc, ripple rings on water.
- Screen space holds only the comic layer (bubbles, titles, end card) on a second canvas `#ui`.

## 3. Colour logic

- **Ground**: warm, sunlit and natural: green grass, ochre earth paths, mud-brown walls, golden thatch, pale blue sky to a cream horizon, warm cream haze.
- **Characters carry the saturated colour**: each main character owns one or two strong hues that no prop or set may use at the same strength (in the demo: hero pink and navy, villain purple and green, the toy steed white with pink and lilac mane).
- **Villagers and extras** wear whites, creams and one muted traditional colour (a red or saffron sari, a white turban), so they never compete with the cast.
- **Comic layer**: white bubbles, a dark plum outline (#231a2e) and red lettering (#e8323c); titles use a gradient from the hero's colour to the villain's.
- Skin tones are warm browns; face paint and costume may override them.
- Example palette (the demo's): pink #ff8fbc, navy #23283f, purple #7b4fc4, green #3fbf5a, gold #ffc93a, tricycle pink #ff4f93, haze #f3e2c6.

## 4. Type & subtitles

- **Lilita One** (OFL, `/core/fonts/fonts.css`) for everything: bubbles 54–66 px, titles 150–180 px with a 16–18 px plum stroke, small tags 60 px.
- **Bubbles** are the subtitles: an ellipse sized to the text plus a tail aimed at the speaker's head on screen (projected each frame), falling back to a fixed tail when the head is off screen. They pop in over .12 s with a slight scale-up and fade out over .1 s.
- Dialogue in capitals, short lines (2–5 words). Language: the user's choice; Hinglish in the demo, with an optional `.srt` of English glosses.
- Reading rule: hold ≥ max(1.8 s, speech + 0.6 s); check with `readcheck.mjs`, which reads `window.TEXTS`.
- For educational films: labels and callouts use the same bubble or a rounded tag (plum outline, white or colour fill), pinned to a 3D point and projected the same way.

## 5. Motion quality

- 24 fps, smooth on ones; no stepping and no boil.
- Animation is procedural and driven by time: `walkPose` and `runPose` cycles, 2-bone IK for pedalling and reaching (`ik2`, `reachArm`, `reachLeg`), and smoothstep easing (`ss`) for camera moves and gestures.
- Weight: a slight bob on every step, heads lead turns, vehicles bob with distance travelled, and wheels spin by distance divided by radius (never by time).
- Big actions arc: jumps rise fast and hang, falls accelerate (ballistic), splashes follow gravity.
- What never moves: the set, the sun direction within a scene, and the bubble layer once a bubble has settled.

## 6. Camera grammar

A perspective camera, `setCam(position, lookAt, fov, roll)` and `camMove(u, p0, p1, l0, l1, fov)`, computed fresh in every shot function.

| Move | What it expresses | Can serve |
|---|---|---|
| Slow push-in on a face (fov 28–32) | a decision, a reaction | a realisation; a lesson's key moment; a comic double take |
| Low tracking alongside a moving subject | speed, momentum | a chase; a journey; a process running |
| Insert of a prop (fov 26–30, very close) | a detail that matters | a badge, a cup, a tool, a number on a sign |
| Over-the-shoulder | who faces whom | a deal, a lure, a question and an answer |
| POV from a character | being inside the action | riding, falling, looking for something |
| Locked wide (fov 36–42) | place and calm | a village at dawn; a classroom; time passing |
| Slow rise or crane out | release, ending | leaving a place; a summary |

Framing: the speaker's head stays in the upper half, with room for a bubble. A face fills at least a third of the frame height in close-ups. Cut on the music: shot lengths come from the track (scene detection on a reference, or beat analysis). Transitions are hard cuts; at most one fade, to the end card. No whip-pans or spins.

## 7. Sound palette

- Music-led. Either the user's own supplied track (its rights are the user's) or a cheerful score in the library's music tools: dholak, tabla, harmonium, shehnai or bansuri lines, hand claps, and a bass that drives chases.
- No voice by default: the bubbles speak. A narrator may be added for educational films (warm, child-friendly, slow).
- Foley when there's no song: soft plastic bumps, wheel squeaks, bicycle bells, splashes, cartoon whooshes. Never real impact sounds for hits.
- Mix: −14 LUFS integrated (`mux.sh`), music ducked under narration.

## 8. Native moves

- **The comic face-off.** Two close-ups of rival characters cut back to back, each with a bubble, on two music hits. *Fits content like:* a quiz duel between two students; a debate between two ideas; a before-and-after.
- **Badge insert on the beat.** A tight insert of a hero's emblem, catching a glint of sun, cut on a downbeat as a motif. *Fits content like:* a chapter marker; a team logo; the "rule of the day" in a lesson.
- **The hang-time leap.** A jump that rises, hangs for seconds while the camera circles, then falls into water with a splash and rings. *Fits content like:* a big reveal; the moment a lesson clicks; a festival kite-flying climax.
- **Village life carries on.** Inserts of extras doing ordinary things (tea, a shave, a hand pump) while the story rushes past. *Fits content like:* a "meanwhile"; showing a community; the setting for a civics or hygiene lesson.
- **Projected label.** A bubble or tag pinned to a 3D object that follows it as the camera moves. *Fits content like:* the parts of a plant; a map of a village; the steps of handwashing.

## 9. Pitfalls of the medium

- **Characters face away.** Rigs face +x; a camera on the wrong side shows the back of a head. Check head yaw against camera position in every close-up, and keep a contact sheet of every shot.
- **POV cameras inside the body.** Place a POV camera in front of the face, never at the head's centre.
- **Steel or plastic goes black.** Keep the PMREM environment on.
- **Props fall out of hands or float.** Parent props to the hand group (`hold`) or the head (the twig), never place them in world space.
- **Inner geometry shows through** (a badge inside a body). Check inserts at the closest framing.
- **Costumes appear before the change.** Drive visibility from time (`costume(t >= tChange)`), not per shot.
- **Effects too big at close range.** Size ripples, dust and splashes per shot.
- **Bubbles too short to read.** Run `readcheck.mjs` before the final render.
- **Swapped roles.** In a series, write the cast sheet down and check every shot (who rides what, who wears what).
- **Simple extras look unfinished.** Keep villagers in the background or in soft focus; give the main cast the detail.

## 10. Engine

In `demo/` (three.js r170, ES modules served at `/@film/`):

- `kit.js`: `M()` cached materials, `COL` palette, primitives (`sph`, `cap`, `cyl`, `box`, `tube`), `arc` (a curve lying on a head sphere, for mouths, brows and hair lines), `eye`, `texNoise`, `canvasTex`, `batShape` (a generic bat silhouette), `ik2`.
- `chars.js`: `makeRig(o)` (hips → torso → head; arms shoulder → elbow → hand; legs hip → knee → foot), `pose`, `walkPose`, `runPose`, `reachArm`, `reachLeg`; the cast builders `makeMomo`, `makeNayu`, `makeTeddy`, `makeUnicorn`, `makeTrike`, `makeVillager(o)` (dhoti, sari, turban, veil, moustache, beard options), `makeOx`.
- `world.js`: `buildWorld(scene)` (ground, tree-lined lane, railway, fields, huts, tea stall, barber, hand pump, pond and cliff, hut interior) and the anchor table `W`.
- `film.js`: renderer and post set-up (`init`), sky shader, lights, `sunFrom`, `setCam` and `camMove`, the shot array `S[i](u, lt, t)` indexed by the cut list `T`, particles (`puffs`, `splash`, `ripple`), the comic layer (`BUB`, `bubble`, titles), and `frame(t)`.
- Page contract (`index.html`): `window.DUR`, `render(t)`, `TEXTS(t)`, `READY`.

Minimal new use: a teacher at a blackboard under a tree.

```js
const teacher = makeVillager({ top: 0x3f86ee, low: 0xf2efe6, sari: 0x3f86ee, veil: 0x3f86ee });
stand(teacher, 0, 0, 0, Math.PI / 2, { armR: [-1.4, .4, 0] });
mesh(box(2, 1.2, .08), M(0x1d3b2a), 0, 1.4, -1);   // the blackboard
setCam(V3(0, 1.3, 4), V3(0, 1.2, 0), 36); sunFrom(V3(0, 0, 0));
```

Render with the library tools from `$LIB`: `still.mjs` for frames, `video.mjs --fps 24` for the picture, `mux.sh` for sound.

## 11. Variation space

Free in every film: story, cast (new characters are made with `makeRig` and a colour pair), sets, language, music, structure, pacing, opening and ending.

- **Three structures:** a three-act chase comedy; a lesson in five steps where a character tries, fails, learns and succeeds; a day-in-the-village montage with one recurring gag.
- **Three openings:** a cold open on a close-up insert; a wide dawn establishing shot with a title; a character talking straight to camera in a bubble.
- **Three endings:** walking away down a road; a freeze frame with a "THE END… OR IS IT?" tag; a recap board where every lesson point returns as a bubble.

---

How our demo was made (story, shots, score, end card, build): [DEMO.md](DEMO.md). Read it after your treatment exists.
