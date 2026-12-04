# HOME, MADE

A 64k browser intro in the manner of a factory-tour television programme: how a suburban house is manufactured, from a nail to a neighbourhood. Each chapter is a step up in scale (65 mm, 2.4 m, 6 m, 15 m, 300 m, 200 m square, as far as required), and the last one prints the streets, sets down the houses, sprays on the lawn and installs the trees fully grown.

The story is told in text, not in a voice. The picture is a 2.22:1 window inside the 16:9 frame, and every caption, the chapter ladder and the scale bar sit in the black bars above and below it, so no text covers what the shot is about. Only short callouts with a leader line appear on the picture.

**Run:** open `dist/home-made-64k.fable-5.2-high.html` in Chrome, Safari or Firefox (WebGL 2 with float render targets) and click. Sound starts at once, because the music is synthesized live a bar ahead.

**Keys:** left and right arrows step through the chapters, `F` goes full screen.

**Build:** `python3 build.py` packs `src/` into the dist file and `dist/music.min.js` (for measuring), and fails if the page goes over 65 536 bytes or the soundtrack over 16 384. It needs terser: run `npm i` here once.

**Debug:** `?t=42` starts at bar 42, `?mute` runs silently on the wall clock. `python3 build.py dbg out.html` keeps the `window.__dbg` hooks that the tools below use.

| file | what |
|---|---|
| `src/gl.js` | engine: seven instanced meshes (box, cylinder, cone, sphere, gable prism, pyramid, billboard), a transform stack, shadow map, 4x MSAA float scene target, then ambient occlusion, depth of field, bloom and grading |
| `src/shaders.glsl` | all shaders; 21 procedural materials (sawn spruce with end grain, strand board, clapboard that is raw until it has passed the paint plane, shingles laid from the eaves up, glass with glazing bars and a lamp inside, lawn that follows the spray bar, asphalt with pavements and a centre line, pool water, chipped paint, ...) |
| `src/world.js` | palette, the house (one model whose state depends only on how far along the line it is), the machines, the three assembly lines, the street plan and the gantry that prints it |
| `src/show.js` | caption script, overlay graphics, clock, chapter keys |
| `src/music.js` | soundtrack |
| `tools/` | headless checks that use the real GPU: material-ID maps (`ids.sh`), per-bus audio levels (`stems.mjs`), camera-inside-geometry (`clear.js`) and line-of-sight (`occl.js`) sweeps, run through `probe.mjs` |

## Size

| | bytes | budget |
|---|---|---|
| total | 60 818 | 65 536 |
| music (`dist/music.min.js`) | 11 348 | 16 384 |

Raw and uncompressed (gzip: about 27 KB). No packer.

## Timeline (112 BPM, 4/4, 96 bars, 3:26)

| bars | time | chapter | picture | music |
|---|---|---|---|---|
| 0–5 | 0:00 | title | the finished house on a turntable, type on the left | vibraphone ident over electric piano, in F |
| 6–15 | 0:13 | 1 · the nail | macro: wire off a coil, through straightening rollers, cut and headed; nails rattle down a chute into a carton, which a small arm swaps for an empty one. Counter in the top bar | the header is the hi-hat: eighths, then sixteenths, which at 112 BPM is the 448 nails a minute the caption states. Bass and rim enter |
| 16–27 | 0:34 | 2 · the stud | logs through a debarker and a squaring head, a gang saw slices each cant into six studs, a laser scans them, a stamp grades them, an arm stacks them | full funk groove, clavinet; a log hits the saw on every downbeat and the stamp falls on beat 4; the tune is hinted at an octave down |
| 28–41 | 1:00 | 3 · the wall | studs slide onto the framing table one per beat at 16 inches, nail guns fire sixteenths along both plates, four sheets of board drop, a router cuts the window opening, an arm presses the window in and stamps the panel, the panel tilts up and rides off on the overhead line | the tune proper on vibraphone and marimba; a wood knock per stud; the guns take over from the hats for two bars |
| 42–57 | 1:30 | 4 · the house | on the line: four walls on four beats, furniture before the roof, nine trusses as a falling marimba scale, roof, shingles laid from the eaves up, the paint tunnel (the wall material turns from raw board to colour at the tunnel's plane), a robot hangs the door, porch, chimney ("decorative"), shutters, porch lamp | brass theme; at bar 50, as the paint goes on, everything lifts a tone to G and the strings come in |
| 58–61 | 2:04 | 5 · the plant | the wide shot: three lines, forklifts, travelling cranes, an inspection arch. On the middle line a house comes out pink; the lamp stays red and a crane takes it away | breakdown: four-on-the-floor, electric piano arpeggios, the machines as a polyrhythm |
| 62–65 | 2:13 | | outside: houses leave on lorries, three roads to the horizon | snare build, brass rising, air horns |
| 66–81 | 2:21 | 6 · the neighbourhood | a gantry bridge prints the streets (66), drops 36 houses on sixteenths (70), sprays the lawn (74), plants 70-odd trees as a marimba run (76); fences, hedges, pools, a playground and a water tower appear; cars are delivered last. Every 200 m tile to the horizon is built in step | the chorus in G with flute counter-line, congas, wah guitar; house thuds as a tom roll; a two-bar break for the lawn |
| 82–91 | 2:56 | 7 · the evening | street level as the sun is turned down on a dimmer; windows come on to a glockenspiel, then street lamps; a cat considers a gnome; the camera pulls back into the sunset over identical neighbourhoods | half-time, electric piano and vibraphone, crickets, a sprinkler |
| 92–95 | 3:17 | end card | "Next time: the garden gnome." | the ident again, final chord |

## What was made up beyond the brief

- The programme itself (*The Making of Things*), the narrator's deadpan lines, the six approved colours with their names, and the rejected pink house.
- The scale bar and the seven-pictogram ladder in the top bar, which make "increasing scale" a thing you can read off the screen.
- The site gantry: the neighbourhood is printed in four passes like a circuit board, and every neighbouring tile is built in the same instant.
- Furniture before the roof, the inspection stamp, the tyre swing, the gnome and the cat.
- Musically: the factory sits on the grid as percussion, and the key change is tied to the paint.

## Checked, and not checked

- Checked by tool: byte budgets; click to first sound (0.0 s in headless Chrome); no exceptions or GL errors on a sweep of the whole timeline; frame cost 6–12 ms per frame on an Apple M1 at 1600×720 internal resolution (a governor lowers the resolution if frames run slow); the camera never enters geometry; overlay text positions and widths; audio peak 0.90, no NaNs, levels from −22 dB (title) to −16 dB (chorus) RMS.
- Not checked: how it looks and sounds. No frame was viewed and the music was only measured, so framing, colour and the mix are reasoned, not seen or heard.
