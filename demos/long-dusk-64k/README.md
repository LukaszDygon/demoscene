# LONG DUSK (64k) - part III

**Logline.** We follow the star that part II ended on until it becomes a red dwarf and its planet resolves: a tidally locked world where the sun never moves, so day and night are places, not times. A herd of sail-backed grazers walks out of the endless afternoon, across the edge of day, into the frozen night side, where the plants light up and release their seeds. The last image looks up from that night at a small pale yellow star: ours.

## Invented biology (one star, one logic)
- **Star:** M-dwarf, ~3000 K. Light is deep orange-red; the disk is huge (6 degrees) and fixed in the sky. Sun elevation is a function of *where* you stand (it drops 0.002 rad per metre walked toward the night side), so walking is how the sun sets. Storms ring the terminator (lightning on the twilight horizon, also visible from space); the red dwarf's flares light aurorae over the night side. A ringed gas giant shares the system (flown past on the way in, a crescent in the sky afterwards).
- **Pigment:** plants are black-violet to catch every photon of a dim red sun; backlit they glow crimson. Night-side life signals in teal bioluminescence, the colour the red sun never supplies.
- **Wind:** cold air flows along the ground from the night side toward the day side, so seeds drift back toward the light and the wheelbacks are rolled sunward.
- **Plants:** *vanes* (black sail-fronds, every one turned to the fixed sun, folding as the light fails), *lanterns* (bulb clusters that open and glow only in the dark, then release balloon seeds), *tubemoss* (ground carpet that retracts when anything steps near it), *coilwoods* (braided trunks with hanging ribbons), *glassreeds* (lake-shore stems with violet tips), plus frost crystals, stone hoodoos and a great arch.
- **Animals:** *sailbacks* (six-legged grazers, tripod gait with world-anchored feet, a dorsal light-sail tilted toward the sun and folded at night, teal spots that flash in sync at night, calves at their mothers' sides), *ribbonwings* (four-winged gliders with trailing tails, boids flocking, hunt hoppers by day), *hoppers* (bipeds that hop in bursts; a sentinel rears up, the colony folds into rock-coloured shells), *peekers* (burrowing worms that look around and pull back from footsteps), *wheelbacks* (eight spoke-legs and a web, rolled by the wind; the contact spoke never slides), *pollinators* (lights circling open lanterns), and *the drifter* with its calf (buoyant gas-animals with rippling side fins and trailing tentacles that eat the seed clouds; eaten seeds stay eaten).

## Storyboard (172 BPM, 1 bar = 1.395 s, 136 bars = 3:10)
| bars | scene | camera | music |
|---|---|---|---|
| 0-8 | starfield, one star ringed (handoff) | slow push | pads, drone, star motif in just intonation |
| 8-14 | star resolves into red disk, comet, ringed giant flies past; title | accelerating approach | thin hats enter |
| 14-20 | planet: night side with teal lights and storms along the terminator | dive past the limb, sun rising behind it | riser, solar wind |
| 19-21 | fall through the cloud deck | | impact |
| 20-26 | day side from above: vane forests, hoodoos, salt flats; the edge of day and aurora ahead | high aerial drift | muffled break, sub at 24 |
| 26-32 | backlit vanes, ribbonwings cross the sun; a wheelback rolls past | low glide, tracking | filter opens, snare roll, riser |
| 32-48 | sailback herd basking and grazing; moss retracts under feet; a grazer looks at us | low wide, tracking, close-up, high orbit | DROP 1 (sung hook 40-48) |
| 48-56 | ribbonwing hunt: a sentinel rears, hoppers hide, the flock dives and misses | looking up, ride the dive, low with the hoppers | drop 1, alarm chirps |
| 56-64 | the herd turns and walks away from the sun; "Night is a place you walk to." | follow from behind | drop 1, herd calls |
| 64-72 | crossing the edge of day: the sun sets inside a stone arch as we walk; storms on the horizon | low dolly toward the night | BREAKDOWN: pads, harmonic-series lead, thunder |
| 72-80 | last light; lanterns open and glow in a wave | rising crane | choir, snare roll, riser |
| 80-94 | night side: frost, glowing fields, synced sail flashes; lanterns release seeds | tracking, frontal, tilt up with the seeds | DROP 2 (second break, hand drums, reese) |
| 94-112 | the herd crosses a frozen lake (footsteps flare); the drifter and its calf eat the seed clouds | low on the ice, looking up, orbit, ride the flock | drop 2, drifter moans, vocal chops, piano rolls |
| 112-128 | the herd lies down on the ice and in the glow | slow orbit, crane, tilt to the sky | outro, break filters down |
| 128-136 | night sky; our Sun ringed; end card | still, slow push-in | coda in a major chord; the star motif returns in equal temperament |

## Technique
Hybrid WebGL2, one HDR target at governed resolution (capped at 0.85 Mpx, governor 0.42-1.0), bloom, filmic tonemap, god rays toward the light, 2.39:1 window with text only in the bars.
- **Space:** fullscreen raytrace: star (granulation, spots, flares), planet (continents, clouds, night lights, lightning, atmosphere rim), ringed gas giant with ring shadow, comet, galaxy and stars; 3D star points for parallax.
- **Sky:** scattering keyed to the local sun elevation (looking toward the night side the sky darkens), oblate sun at the horizon, clouds, storm bank with lightning, aurora, sibling planet with rings, our Sun and its ring marker.
- **Terrain:** raster grid (denser near the camera) with an analytic sine height `H()` shared by GLSL and JS, frozen lake, salt-flat cracks, wind ripples, frost glints, heightfield sun shadows, ray-sphere soft shadows of the animals, cloud shadows, glowing moss and fairy rings, ice with sky/star/aurora reflections and footprint glow.
- **Flora:** GPU-placed instances (integer hash grid around the camera, biome by distance to the terminator, the same hash in JS), two poses per mesh (open/closed, extended/retracted), gusts, bending away from animals and a low camera.
- **Animals:** CPU "capsule soup" (instanced tapered capsules) plus membrane triangles; procedural gaits, IK legs, closed-form hop schedules, fixed-step boids, chains for tentacles; CPU particles for footfall dust and night breath.
- **Points:** seeds (analytic paths, eaten by the drifter permanently by checking its past path), pollinators, dust devils, motes.

## Music recipe
Liquid DnB, 172 BPM, in `src/music.js` (one scheduler for live and `SONG.render()`). Two one-bar breaks synthesized into buffers at start (kick, snare, ghosts, swung hats, early reflections, saturation) and *chopped* per 16th from slice maps with fills and stutters; clean kick/snare layers follow the chops; sine sub with 2nd harmonic, side-chained; reese in drop 2; detuned-saw pads with stereo chorus; FM electric piano; snare-roll builds; risers and impacts. The unexpected part is the tuning: every chord is just intonation from the harmonic series (septimal minor sevenths, 7/8 flat roots, an 11th-harmonic lead), the leads are creature calls (FM chirps of ribbonwings, a formant moan for the drifter, a formant choir), and the only equal-tempered notes are the closing star motif for our Sun.

## Build and check
```
python3 build.py                 # dist/long-dusk-64k.opus-5.5-high.html, dist/music.min.js
python3 build.py dbg out.html    # keeps window.__dbg and window.__probe (clearance boxes)
```
GLSL is minified with one identifier map across all shaders; JS goes through terser (`TERSER=` or the copy in `../underglow-64k`). No packer.
