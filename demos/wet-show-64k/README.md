# WET SHOW (64k)

**Logline.** A 1967 ballroom liquid light show, performed by the code: the life of one drop of dye on the stage of an overhead projector. A lamp warms up in the dark, a hand lets one drop fall into clear oil; it trembles and parts into a warm drop and a cool one; they court, multiply into a colony, the colony orders itself into fractal figures and a great mandala; the lamp runs too hot, everything boils to mud and runs to the rim; the two that are left drift together, become one, and the pipette takes the drop back up. The last frame is the start screen. No words anywhere in the picture.

`dist/wet-show-64k.fable-5.2-high.html` - one file, no external requests, no packer. Click to start. 3:40 of show (226 s of audio), then an encore (below).

## Timeline

The music is free time first, then metered; times come from the tempo map in `src/music.js` (`SONG.T`).

| time | music | picture |
|---|---|---|
| before the click | - | cold projector on its pilot glow, the filament's ghost; a hand holds a pipette over the dish, a drop hangs from it and swells when the pointer is near |
| 0:00-0:11 | tanpura fades in, switch click, fan, a harp (swarmandal) strum | lamp warms from 1400 K to 4300 K, oil is poured, focus racks in, dust and a hair come sharp |
| 0:11-0:28 | **alap**, free time: low Sa as the drop lands, slow phrases with meend, a far voice | the drop falls (crown of droplets, rings), sits with two nuclei and a halo that separates into cyan and pink, trembles faster with the chikari |
| 0:28-0:38 | string pulled up to the high Sa; the tabla's first strokes; they answer each other; tihai | it parts: warm drop (sitar) and cool drop (tabla), each steps toward the other when its instrument speaks |
| 0:38-1:16 | **gat** in rupak tal, 9 cycles of 7 beats, 96 to 104 bpm; manjira, later a flute | courtship: orbit, kiss, figure of eight, promenade, gifts of colour; water cells in the oil; from cycle 5 they bud children, one per downbeat |
| 1:16-1:52 | **rock**, 17 bars of 4/4 at 112: fuzz bass riff, kit, twelve-string, organ, tabla in keherwa | upper glass laid on by hand (Newton's rings), rose gel wiped across; the colony grows to 76 children in two families; membranes grow; drops of gold, a straw, a marbling comb; the crowd's heads |
| 1:52-2:22 | **order**, 16 bars, 116 to 134 bpm: alankar runs, flute, backwards cymbals | necklaces on the contours of Julia sets of degree 2, 3 (under a three-mirror tube), 4; then an Apollonian gasket whose two great circles are the protagonists |
| 2:22-2:48 | **jhala**, 16 bars, 134 to 172 bpm, choir, tihai | mirror tube slid in: the mandala. Decomposition rays, a dendritic crystal growing from the middle, the colony in 13 figures (sunflower, rose, star, honeycomb...), eight mirrors halfway, hands in the air, convection cells as the heat rises |
| 2:48-3:08 | crash; toms roll off, backwards sitar, tape echo running away, through-zero flanging, the pads sink in pitch | the boil: bubbles, steam, dew on the glass, drops burst, oil and water shaken into mud that runs to the rim and burns on as crust |
| 3:08-3:40 | tanpura, fragments of the alap, flute, a voice, the low Sa again | two drops left; they wander, find each other, become one (it beats slowly); the hand comes back and draws it up into the pipette; lamp down to the pilot glow |

## Technique

Everything is a 2D simulation on ping-pong float targets, advanced in fixed steps of 1/60 s of **song time** (the audio clock), so it is the same at any frame rate and can be replayed exactly; rendering is two passes on top.

- **Oil:** stable-fluids velocity (256²) with a two-level pressure solve, vorticity confinement, thermocapillary flow away from the lamp's hot spot, bodies that drag it (the two protagonists, rod, comb, straw, the viewer's pointer).
- **Dyes** (512², magenta/cyan/yellow concentrations + film thickness): MacCormack advection with a limiter, cyan diffusing faster than magenta (the halo that separates), sources on the contours of the Julia potential, a compressible run-off term to the rim. Shown by Beer-Lambert through a six-band spectrum so mixtures keep a hue.
- **Drops:** up to 96 metaballs rendered to a field and thresholded after bicubic upsampling (crisp at any zoom, merge and split for free). CPU dynamics: repulsion, families, level-set attraction to fractal contours, Apollonian packing (Descartes' theorem in linear form), mandala figures, bursting.
- **Other layers, each its own PDE:** Gray-Scott membranes; a wave equation for the oil's surface (refraction + caustics, struck by the drums); mass-conserving Allen-Cahn emulsion (water cells, later the mud); Swift-Hohenberg convection cells; Kobayashi dendritic solidification (the crystal); a Barkley excitable medium (pale chemical wave fronts); advected home coordinates for pigment grain and mica flakes.
- **Fractals:** the smooth escape count and the binary/k-ary decomposition of `z^k + c` (k = 2, 3, 4, 6, 8; c on the rim of the main component) are a force (flow along contours), a dye source (bands and cells) and a potential for the drops.
- **Optics (compose + post):** black-body lamp with hot spot and filament ghost, Fresnel rings of the stage, thin-film interference from six wavelengths, lens-like beads with dispersion at the rim, vacuoles, bubbles that invert what is behind them, meniscus and glass rim, two- and three-mirror tubes (bounce losses, joint lines, dust inside), the operator's hand (jointed SDF, out of focus), pipette, beaker, rod, comb; then disc defocus with longitudinal and lateral colour, field curvature, halation through drifting smoke, a lens ghost, two gel wheels, dust/hair/lint/scratches/thumbprints on a separate focal plane, dew and mist, side projectors, lumia veils, the crowd's shadows, plaster and a hung sheet, keystone.
- **Sync:** `SONG.H` carries the onsets of nine instruments; each drives something (sitar: the warm drop and the pitch it leans to; tabla: the cool drop and the rim of the dish; low drums: the glass pressed; crash: lamp; flute: side projectors; tanpura: film; chikari: nuclei; tihai strokes: a hand tapping the dish).
- Resolution governor (compose scale 0.5-1, starting at 0.88; canvas capped at 0.86 Mpx), `prefers-reduced-motion` switches off beat pumping and lamp flicker.

## Music

Raga rock as a 1966-68 studio might have cut it, in `src/music.js` (16,140 bytes minified), one scheduler for live play and `SONG.render()`.

- **Raga Bhimpalasi** throughout (ascent n S g M P n S, descent with R and D), **just intonation** on Sa = D (294 Hz sitar, 147 Hz drone): 9/8, 6/5, 4/3, 3/2, 5/3, 9/5.
- **Strings:** Karplus-Strong with a jawari bridge: the loop shortens in proportion to how far the string swings toward the bridge, normalised by the envelope, so the buzz lasts as long as the note. Pitch is corrected to within about a cent by playing each buffer at `f·(N+a)/SR`. Sitar (one buffer per scale note, meend and gamak on the playback rate), chikari, tanpura (Pa Sa Sa Sa, two strings a quarter hertz apart), fuzz bass, twelve-string, swarmandal; eight sympathetic strings as tuned feedback combs.
- **Drums:** tabla (harmonic dayan partials, bayan with the wrist bend), manjira, a kit recorded "dark" (kick, snare, ride, toms, tambourine, claps) with rolls and fills; timing and velocity jittered per player.
- **Others:** combo organ, a formant choir and a solo voice (wordless), tape flute.
- **Tape and room:** saturating echo whose feedback runs away in the boil, plate and spring convolution, through-zero flanger on the whole mix, wow, hiss, backwards sitar and cymbals, the pads sinking like a tape running down; projector switch and fan, drops, the oil bubbling.
- **Form:** alap - gat in rupak (7) - rock in 4 - accelerating order - jhala - collapse - coda; tihais at the joins.

## What I added beyond the brief

The operator (hands, pipette, beaker, rod, comb, straw, gel sheet, taps on the tihai), the crowd, the side projectors, the Apollonian gasket with the protagonists as its great circles, the crystal, convection cells before the boil, chemical waves, water cells, the drop being drawn back into the pipette so that the end is literally the start screen, and the **encore**: after the end a click relights the lamp and the desk is yours (left alone, it starts by itself and plays itself).

Encore keys: click = a drop at the pointer (`1` `2` `3` choose warm, cool, gold; `0` alternate), move = stir, wheel/pinch = zoom, `m` mirror tubes (6, 8, three-mirror), `j` crystallise a Julia set (degrees 2-8), `k` arrange the drops in the next figure, `g` gels, `s` side projectors, `p` cellophane, `r` membranes, `c` (hold) seed a crystal at the pointer, `z` (hold) chemical wave from the pointer, `e` water cells, `b` convection cells, `h` (hold) heat, `v` (hold) straw, `x` (hold) wash, space = press the glass, arrows = tilt, `q` `e` turn the dish, `f` focus, `-` `=` lamp, `t` upper glass, `o` ruled acetates, `w` `a` crowd and arms, `l` loop the last drops, Backspace = clear, Enter = the show again.
During the show: space pauses, left/right seek 10 s, `1`-`9` jump to a chapter, Escape goes to the encore, double-click = full screen.

## Build and check

```
python3 build.py                              # dist/wet-show-64k.fable-5.2-high.html, dist/music.min.js
node tools/shot.mjs <outdir> 12.5 p28 f100 s60  # GPU headless: frame at a song time, frame-pair pop test, frame time, luminance stats
node tools/play.mjs <outdir> c480,270 w3 s01 kEscape ...   # drives the real page (clock, keys, encore)
node tools/mix.mjs dist/music.min.js all      # offline mix report, whole and per bus
```
GLSL is minified with one identifier map across all shaders, JS goes through terser (a copy in a sibling demo). Opening the built file with any `#hash` runs no audio and exposes `__s(t)` (replay the fixed steps to song time t, render, return a PNG) and `__f` (frame timing).

Measured on the build in this folder (base Apple M1, headless Chrome on Metal):
- 61,115 bytes total, music 16,140 (`budget.py` passes). `check.mjs e2e`: no errors, sound started inside its first 0.25 s poll; measured separately, synthesising the buffers takes about 0.45 s on a cold start, so the first sound comes roughly 0.6 s after the click.
- Frame time (one simulation step + one render, then `readPixels`) at a 1280x720 window (canvas 1236x695, compose at 88 %): 9 ms in the early chapters, 11-13 ms at the heaviest moments (three-mirror stage, mandala, boil); simulation 1-4 ms of that.
- Offline render: 226 s, peak 0.754, no NaN; RMS follows the form (-27 dB lamp, -17 gat, -12 rock, -10 jhala, -20 coda).
- Frames looked at: contact sheets of about 80 song times (every chapter, every transition, start and end), full-size frames of each chapter, about 50 frame pairs 1/30 s apart (worst 16x9 block changes by 25/255 at most outside the drop's landing; no frame is black or clipped: luminance p95 <= 224).
- Found and fixed that way: grid-like bubbles, a cross-shaped splat from a per-axis speed clamp, hatching from a dye sharpening pass, ghost images of trails under the mirrors, banded rays, loop-shaped "caustics", face-like ink blots on the side projectors, mist greying the wall, the two drops jumping on chapter boundaries and on note onsets (all offsets now fade and every hit envelope has a soft attack), the rod teleporting between strokes, a crystal that did not grow (NaN from atan(0,0)), chemical waves pinned to the grid, and audio automation throwing after a seek.

## Not verified

- **Nobody has heard the music.** Levels, spectra, tuning of the string model and the stereo picture were measured; whether the jawari sounds like a sitar, whether the phrases sing and the kit swings, was not.
- The picture was judged from stills and from numeric frame differences, not watched in motion with sound.
- Frame time was measured headless (draw then `readPixels`); a visible window on the same machine has compositor cost on top. The governor is there for that.
- The encore, seeking and pause were exercised by script in headless Chrome only; touch input and the wake lock not at all.
- Only Chrome on macOS was run.
