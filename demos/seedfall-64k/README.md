# SEEDFALL

A 64k intro. One dandelion seed drifts down through golden air into a meadow, goes under the soil, germinates
among roots and mycelium, climbs as a shoot through a forest that grows more fractal and more saturated the
higher it gets, opens as a vast flower above the treetops, and lets thousands of seeds go into a sunset sky.
The camera keeps one of them and follows it back down. There are no words in the picture.

It is meant to look like 16 mm colour reversal film shot in late-afternoon sun around 1970, and to sound like
a pastoral psychedelic folk group of the same years recorded to tape.

- `dist/seedfall-64k.fable-5.2-high.html`: 61,297 bytes, one file, no packer, no external requests
- soundtrack code (`dist/music.min.js`, inlined in the page): 16,108 bytes of the 16,384 allowed
- length 3:23 (202.8 s) plus a 4 s hold; then the start screen comes back
- click to start; sound and picture start together; the audio clock drives the picture
- `?t=SECONDS` on the URL shows the frame at that song time, silently (the picture is a pure function of time)

## Timeline

The eighth note is 0.3 s throughout. Bars are 6/8 (1.8 s) except in the forest, which is in 7/8 (2.1 s).

| bars | time | chapter | picture | music |
|---|---|---|---|---|
| start | - | | the seed hangs in a sunbeam, its down opening and closing, glowing and dimming | silence |
| 0-15 | 0:00 | AIR | the seed falls away from the camera, the meadow comes up (daisies, poppies, allium, dandelion clocks, cloud shadows), it comes down between grass blades onto bare soil and the earth closes over it | D Mixolydian. Nylon guitar alone; flute takes the tune at bar 4; 12-string, tape flutes, glockenspiel, reed organ from bar 8 |
| 16-31 | 0:29 | SOIL | dark; the seed glows like a pulse; mycelium lights outward from it thread by thread; old roots hang from the roof, a worm works round the wall; the seed coat splits, a root forks down, a shoot goes up the shaft towards daylight | D Dorian, sparse. Tape-string drone, a two-beat heartbeat on a low drum, single guitar notes, reversed strings, a cello line, dripping water; choir, hand drums and a cymbal roll as the shoot rises |
| 32-59 | 0:58 | FOREST | the shoot breaks the surface and climbs; the camera circles it. Floor: ferns, horsetails, fiddleheads, toadstools, a fairy ring, a snail. Middle: romanesco heads, sunflowers, lianas with flowers, garlands of vine, round leaves with dew and lantern fruit. Top: coral boughs ending in seed clocks. Colour and regularity rise with height | 7/8 (2+2+3), Dorian on D, then E (bar 42), then F# (bar 50). 12-string riff, tanpura, hand drums, bass, flute tune, brushes, dulcimer, tape strings, a bending sitar-like lead, organ creeping in |
| 60-83 | 1:56 | BLOOM | mist clears on a bud above a sea of treetops; sepals fold back, three whorls of petals untwist (bar 64-72), cut to above as the heart, a Mandelbrot-family bulb, grows from power 2 to 8 inside a corona of filaments (bar 68); wide shot with the sister flowers (bar 72); at bar 76 the heart gives up its seeds | D Lydian. Four bars held on organ and choir; a reversed cymbal into bar 68, where the kit comes in on sticks and the organ's rotary speaker spins up; flute tune, organ answers, choir line, trills over the release; thins from bar 80 |
| 84-95 | 2:40 | SKY | seeds against a plum sky; the camera lets them rise and swings round one that starts down: over a deck of sunset cloud, through it, out underneath | D Mixolydian again. 12-string, tape flutes, choir sighs, glockenspiel, a few drum touches |
| 96-107 | 3:01 | ENDING | the opening descent again at dusk; the seed lands and goes under; night; morning; a rosette, a stalk, a yellow flower, a clock, and one seed lifting off it into the same light the film began in | the first guitar and flute; at night only a low string and the heartbeat; the band returns over three bars; a last rolled chord and one tape note running down |

The scene program changes at the chapter boundaries. Air to soil is the earth closing (an iris with a soft
noisy edge), soil to forest is a flood of daylight, forest to bloom is mist, bloom to sky is a cut made while
only sky and seeds are in frame (the seed sprites and the followed seed are continuous across it), sky to
ending is the same program. Inside the bloom there are three plain cuts, on bar lines.

## How it is made

**Picture.** WebGL2. Four raymarched scene programs are compiled from one GLSL source with `#define CH`
(meadow/sky, soil, forest, bloom), so each only carries its own distance field. The scene is marched into a
640 x 384 half-float target (distance in alpha), then:
depth of field (44-tap gather with per-pixel rotation that changes at 24 Hz, like the grain), point sprites
(pollen, fireflies, the released seeds; each asks at four points whether it is hidden, so it fades behind
things), a bright pass, a separable blur for halation, a radial pass towards the sun for shafts, and a final
pass at display resolution: soft-lens tent, slight chromatic softness, red-orange halation, lens ghosts,
light leaks, a filmic curve with crosstalk and warm grade, two-scale grain, gate weave, vignette and a
rounded 1.67:1 gate (Super 16).

- *The seed's down* is not marched. It is drawn analytically in the last pass at display resolution: four
  nested cones of filaments, each ray-cone hit mapped to an azimuth and a Gaussian line whose width never
  falls below a pixel, so it stays crisp and never sparkles.
- *Romanesco*: a cone whose buds sit on a logarithmic-spiral lattice with 5 and 8 arms. In log-polar
  coordinates the lattice is a plain grid, so the nearest bud is found by one matrix multiply and a round;
  the bud is the same cone again, two or three levels deep. A wave runs along the bud index with the beat.
- *Roots, coral, hyphae*: one kaleidoscopic fold (mirror, turn, twist, scale) with a capsule per level and a
  growth parameter, so the seed's root visibly forks as it lengthens.
- *Ferns* are twice-pinnate from close by (a frond of pinnae, each a rib with its own pinnules);
  *fiddleheads* uncoil as the shoot passes.
- *The flower*: three whorls of seven petals that are one seamless bud while shut and part as they open; a
  Mandelbulb-family heart whose power climbs from 2 to 8, wrapped in a banded corona and 21 stamens.
- *Meadow*: grass is one sheared cell grid with two blades per cell, widened with distance and replaced by a
  surface at blade-tip height far away; flowers pick one of four kinds per cell.
- *Sky*: a marched cumulus deck between two heights (steps bunched near the camera), cirrus, a halo and
  sundogs, cloud shadows on the meadow, stars at night.
- Lighting everywhere favours soft organic cues over CG ones: wrap and back-lit translucency in leaves and
  petals, a soft shadow that tracks the closest pass of the ray, dappled light and shafts in the forest from
  one noise "gobo", a point lamp with an analytic glow underground.

**Sound.** WebAudio, scheduled bar by bar about a second ahead (the same code renders offline for
measurement). Nylon guitar, 12-string, upright bass, tanpura and the sitar-like lead are Karplus-Strong
strings computed into buffers on demand, with a tuned allpass (measured tuning error under 0.5 cent), a
pick-position comb and frequency-dependent loss; the 12-string doubles each course (octave below B, unison
above), the tanpura and sitar get a soft-clipped "buzzing bridge", the sitar bends by playback rate, and
"reversed" strings are the same buffers played backwards. Flute: sine and triangle with a breath band, a
scoop, delayed vibrato and occasional grace notes. A tape keyboard with flute, string and choir (three
formants) voices, a shared wow and flutter, a little saturation and an 8-second note limit. A tonewheel-style
organ as one periodic wave of drawbar partials, through a rotary speaker (horn and drum bands, each a tremolo
plus a modulated delay, spinning up at the bloom). Hand drums, a tabla-like low drum that bends up, brushes
and then a stick kit from filtered noise and sine bodies, tambourine, shaker, woodblock, glockenspiel, reed
organ, autoharp sweeps, dulcimer, water drips. One plate reverb, a tape echo on flute and sitar, a slowly
wandering delay over the whole mix, tape-style saturation and a gentle compressor. Timing and loudness are
jittered per note and the second quaver of each 6/8 pulse is played slightly late.

## What I added beyond the brief

- The ending goes one step past "it ends as it began": the seed lands at dusk, night passes, and in the
  morning a dandelion grows on the spot, goes to seed, and one seed lifts off into the light of the first
  frame. The start screen that returns afterwards is that image.
- The heartbeat drum of the soil chapter returns for two bars in the night of the ending.
- A beat pulse from the song reaches the shaders: the romanesco, the fireflies, the flower's heart and the
  mycelium breathe with the music.
- Small lives along the way: a ladybird, an earthworm, a snail with a log-spiral shell, a fairy ring,
  fireflies, sister flowers opening on the horizon when the great one does.
- Seed clocks at the ends of the coral boughs in the canopy, as a quiet clue to what the flower will do.

## Build

    python3 build.py                 # dist/seedfall-64k.fable-5.2-high.html and dist/music.min.js
    python3 build.py dbg out.html    # same, keeping the /*DBG*/ hooks (window.__dbg) used by tools/

`build.py` minifies all GLSL chunks of `src/shaders.glsl` with one identifier map and runs terser over the
JavaScript (it looks in `node_modules` here, then in sibling demos; or set `TERSER`).

    node tools/frames.mjs shots dbg.html outdir t1 t2 ...   # PNG frames on the GPU (headless Chrome, Metal)
    node tools/frames.mjs time  dbg.html t1 t2 ...          # GPU ms per frame (draw + readPixels)
    node tools/frames.mjs pairs dbg.html t1 t2 ...          # two frames 1/30 s apart, grain frozen: flicker/pop check
    node tools/frames.mjs probe dbg.html t0 t1 step         # scene SDF at the camera, raymarch step counts
    node tools/audio.mjs  dist/music.min.js                 # per-section RMS, peak, crest, stereo, band split

## Checked

- Budget: 61,297 / 65,536 total; music 16,108 / 16,384. No external references.
- `check.mjs e2e`: sound starts on the click, no errors. `check.mjs audio`: peak 0.843, no NaN; levels follow
  the arrangement (solo guitar about -26 dB, soil -29 rising to -20, forest -21 to -17, bloom hush -22, full
  band -15, sky -22, night -25, last chord -21).
- Frames looked at (GPU-rendered, 640 x 384 and some at 1280 x 768): start screen, every chapter several
  times over, each transition, the cuts, the ending; the shipped file itself (start screen and `?t=`) through
  the compositor.
- Camera clearance: the scene SDF evaluated at the camera every 0.25 s over the whole film; minimum 0.14
  units (a vine near the lens in the forest), never inside anything.
- Frame pairs 1/30 s apart at 48 times: large differences only at the three intended cuts.
- Frame time on this base M1, whole pipeline, scene target 640 x 384: air 2-13 ms, soil 7-16, forest 14-19,
  bloom 5-11, sky 2-3, ending 10-16. At 480 x 288: forest 11-12 ms, everything else under 10. A governor
  steps the scene target down when frames run late and tries the step back up with a doubling back-off.

Things found by looking and fixed: the noise texture unbound by a later bind (everything read zero); a
far-plane edge showing as a "dune" from altitude; step exhaustion in the grass drawn as contour bands;
displacement switched on by an `if` making shadow contours; shadow acne on the thin petals; the closed inner
whorls tearing where petals met (now one seamless bud while shut); single NaN pixels from `atan(0,0)` at the
centre of seed sprites spreading into black blocks through the blur; fireflies popping when they crossed a
leaf; a debug flag sharing a uniform with the particle count; and `isnan()` in the scene shader, which made
every chapter about seven times slower on Metal (it turns fast-math off for the whole shader).

## Not verified

- Nobody has heard the music. Tuning, levels and spectral balance are measured; whether the flute, the tape
  choir, the organ or the sitar-like lead are pleasant is not known, nor whether the 7/8 groove feels human.
- Nobody has watched it in motion. Stills and frame pairs were inspected, not the moving picture: camera
  speed, the feel of the cuts, fine shimmer on the romanesco or fern detail at full frame rate, and the
  visibility of the governor's resolution steps are judged from stills only.
- Real frame rate in a real window. Headless Chrome paces `requestAnimationFrame` at 12-45 fps even on a
  2 ms frame, so the governor could only be smoke-tested there; the frame times above are GPU draw times.
  In the forest this machine will probably sit at 480 x 288 or 560 x 336 for the scene target.
- Other GPUs and browsers. Only Chrome on the M1 (ANGLE/Metal) was run. The shaders use reversed-edge
  `smoothstep` in places, which is undefined by the specification though it behaves as expected here.
- First-load shader compile time was not measured in a cold browser; all four scene programs are compiled
  before the first frame, behind the start screen's fade-in.
