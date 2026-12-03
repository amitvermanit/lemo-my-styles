# MOMO vs NAYU — series bible

## Cast (never swap roles)

| Character | Role | Look | Rides | Builder |
|---|---|---|---|---|
| **Momo** | hero, the younger sister | curly dark hair, pink shirt; as the hero a navy mask band with cardboard bat ears, black cape and a gold bat badge (a generic bat shape, not a brand logo) | the **toy unicorn** on wheels (white body, pink and lilac mane, gold horn, bat badge on its chest) | `makeMomo()`: `costume(on)`, `expr('smile' / 'grit' / 'O')`, `cape`, `badge` |
| **Nayu** | playful villain, the older sister | taller (scale 1.15), short dark bob, red headband, white clown face paint with blue diamonds and a red nose, purple suit, green shirt | the **pink tricycle** with a wicker basket | `makeNayu()`: `expr(mouth: 'grin' / 'O' / 'sheep', brows: 'up' / 'mean' / 'worry')`, `smudge` for the wet look |
| **Teddy** | the prize, the one who gets kidnapped | brown teddy bear | in the basket or on the unicorn | `makeTeddy()`: `head`, `shock(on)` |

Villagers (`makeVillager`): tea seller, barber and his client, the pump man, two women in saris, the cart driver; an ox and a bullock cart (`makeOx`).

Recurring extra: **Dadaji**, the bored bystander. Bald with a grey fringe, round glasses, white moustache, white vest and dhoti, round belly; sits on a blue plastic stool sipping chai from a steel tumbler. Built in Part 3 `film.js` (`makeVillager` + extras).

## World

A sunlit Indian village at dawn: railway with mustard fields and a signal box, a tree-lined lane, Momo's mud hut (with an interior set), a poster wall (WANTED: TEDDY THIEF, REWARD: 1 LOLLIPOP), a shed with light shafts where the unicorn sleeps, tea stall, barber under a tree, hand pump, charpai, a low cliff over a pond, the far shore with palms and reeds. Built by `world.js` (`buildWorld`, anchors in `W`).

## Tone

Music-driven, playful, safe for children. Nayu always loses with good humour and promises to return ("NEXT TIME... MAIN HERO!"). Bubbles in Hinglish capitals.

## Episodes

Video titles follow the pattern **BABY BATMAN – PART N** with "MOMO vs NAYU · <episode title>" under it, top right, clear of faces.

| # | Title | Watch | Length | Notes |
|---|---|---|---|---|
| 1 | Baby Batman Part 5: The Teddy Rescue | [Instagram](https://www.instagram.com/reel/DgXi-04Moba/) | 1:46 | Remake of the reference "Desi Batman 5", 66 shots on its cut points, using its soundtrack (user-supplied). Ends "THE END... OR IS IT?" |
| 2 | Baby Batman Part 3: The Balloon Mela | — | 1:35 | Remake of the reference "Desi Batman Part 3", 29 shots on its cut points, its soundtrack (user-supplied). Night mela set (`mela.js`), new character Dadaji (chai on a blue stool). Gentle comedy fight: gum pops, missed kick, tickle. Ends with a red teaser "HOMEWORK: DOOMSDAY" |
| 3 | Baby Batman Part 2: Joota Chupai | — | 1:08 | Remake of the reference "Desi Batman Part 2", 38 shots on its cut points, its soundtrack (user-supplied). Night wedding tent (`wedding.js`, `jutti()` golden shoes). Nayu as DJ, unicorn as the groom's mare, new groom and bride. Momo steals the groom's shoes; red finale "MISSION JOOTA CHUPAI: COMPLETE!" |
