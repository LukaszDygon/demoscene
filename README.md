# demoscene

Size-coded browser intros: each one is a single self-contained HTML file with real-time WebGL graphics and a soundtrack synthesized in WebAudio, under a demoscene byte budget (64k or 16k).

## Watch

Online: **https://lukaszdygon.github.io/demoscene/**. Click a demo's screen to start it with sound.

Locally:

```bash
python3 -m http.server 8000      # from this folder
```
Open http://localhost:8000. The page lists every demo with a moving preview, and you can filter by size budget (16k, 64k) and by the model that built it. Click a demo to open it, then click its start screen to play with sound. Use the browser's back button to return to the list. You can also open any `demos/*/dist/*.html` directly.

The page is a directory: each card plays a 4-second looping clip of the demo's start screen and links to the demo itself. The clips are `demos/<folder>/thumb.webm` (VP8) and `thumb.mp4` (H.264, for browsers without WebM), with `thumb.png` as the poster. A clip only plays while its card is near the screen, because phones have few video decoders. VP8 is used rather than VP9 because hardware VP9 decoding in Chrome on macOS throws decode errors. With reduced motion turned on, the card shows only the poster.

To regenerate the clips after adding a demo to `index.html`, run `node tools/thumbs.mjs [folder]`. It needs Chrome, Node 22 or later, and ffmpeg with libvpx and libx264. It steps Chrome's virtual clock one frame per capture, so the motion is smooth even on a slow machine. Some heavy raymarched pages wedge headless Chrome's compositor under virtual time (screenshots stop returning); the tool then fails with an error rather than hanging, and `REALTIME=1 node tools/thumbs.mjs <folder>` records that demo on the wall clock instead.

| Demo | Budget | Notes |
|---|---|---|
| [Vapor Mall](demos/vapor-mall) | 64k | FPV flight through a vaporwave mall into a giant's pocket |
| [Descensus](demos/descensus) | 64k | Deep-sea descent, raymarched |
| [KAIJU](demos/kaiju-16k) | 16k | Neon city at night with a raymarched monster, one shader |
| [The Tapestry](demos/the-tapestry-64k) | 64k | Medieval siege embroidered on a living tapestry |
| [INSERT COIN](demos/insert-coin-64k) | 64k | Pixel brawler attract mode, fight run by a simulation |
| [The Meadow Counts](demos/meadow-counts-64k) | 64k | IDM: warm 70s school film, 88 BPM boom-bap, silent-film intertitles |
| [RECURSOR](demos/recursor-64k) | 64k | IDM: 170 BPM acid drill'n'bass, 4D and hyperbolic geometry |
| [PLEASE ASSEMBLE](demos/please-assemble-64k) | 64k | IDM: TTS announcer, impossible objects, 7/8 and 5/4 |
| [PROTON MOTIVE](demos/proton-motive-64k) | 64k | Techno: 134 BPM warehouse, inside a mitochondrion, ATP synthase on the drop |
| [READING FRAME](demos/reading-frame-64k) | 64k | Techno: 124 BPM progressive, the GFP gene transcribed and folded, the arpeggio is the DNA |
| [CLEAVE](demos/cleave-64k) | 64k | Techno: dub to peak-time, cell division under seven microscopes, GPU reaction-diffusion |
| [COWBELL GRAND PRIX](demos/cowbell-grand-prix-64k) | 64k | Drift phonk at 130 BPM: a kart race through a megacity with ridiculous powerups, settled by a rubber duck |
| [UNDERGLOW](demos/underglow-64k) | 64k | Memphis-style phonk at 96 BPM: a night drive from a garage through downtown and a car meet to an overlook above the moonlit city |
| [HOME, MADE](demos/home-made-64k) | 64k | Library funk at 112 BPM: a captioned factory tour from a nail to a house to a printed neighbourhood, each chapter a step up in scale |
| [LONG DUSK](demos/long-dusk-64k) | 64k | Liquid drum and bass at 172 BPM in just intonation: alien plants and animals on a tidally locked red-dwarf planet, a herd walking into the night side |
| [THE PAISLEY DOOR](demos/paisley-door-64k) | 64k | Wordless acid rock in 4/4, 7/4 and 6/8: a silkscreen poster comes alive, a grey figure follows a red petal through op-art, paisley and fractal coasts to a great sun and comes home in colour |
| [SEEDFALL](demos/seedfall-64k) | 64k | Wordless acid folk in 6/8 and 7/8: a raymarched dandelion seed falls, germinates, climbs a fractal forest and blooms into a Mandelbulb-hearted flower, on 16 mm film |
| [WET SHOW](demos/wet-show-64k) | 64k | Wordless raga rock in Bhimpalasi, alap to jhala: a liquid light show on an overhead projector, one drop of dye becoming two, a colony, a fractal mandala and one drop again, GPU fluid and reaction-diffusion |

Each demo folder has `src/`, `build.py` (rebuilds `dist/` and checks the budget) and a README with its timeline and assumptions.

Each shipped file is named after the model and effort level that built it, e.g. `kaiju-16k.opus-5.5-medium.html` or `ka-boom-16k.haiku-5.5-medium.html`. The label was taken from the Claude Code session logs.

## The skill

`skill/demoscene-intro/` is a Claude Code skill for making new intros from your own art direction. It covers the spec, the pitfalls and the checking scripts (byte budget, click-to-sound, audio levels, camera clearance). All the Opus 5.5 · medium demos were made with it. To install it:

```bash
cp -r skill/demoscene-intro ~/.claude/skills/
```
