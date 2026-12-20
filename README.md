# Gen Innovations – Cinematic Scroll-Driven Website

Five real page sections (GSAP + ScrollTrigger), in the style of a scroll-story product site.
The page scrolls normally from one section to the next; each section pins for a moment while
its own content animates in (steps tick, cards drop, trucks drive, cables connect). Two
travelling objects sit in a fixed layer above the sections and cross the boundaries between
them: the golden spark (village → handshake, panel → village) and a cut-out of the real Gen
Innovations generator (spec card → truck → installation plinth). Everything reverses when you
scroll back up.

1. **Blackout** – the lit village goes dark house by house while the camera dives in; the last light becomes a golden spark
2. **Consult & plan** – the spark opens the dealer and customer handshake; three generator options drop in, the right one is picked and turns into the generator (product reveal behind a large "The right power" title)
3. **Safe delivery** – the generator is loaded onto the lead truck and the convoy drives towards the camera on the client's road shot, with a golden trail
4. **Installation** – the generator is craned onto its plinth in the client's site shot, the technicians appear, cables connect, the spanner turns, sparks fly, and it comes alive (rim light, panel glow, "Commissioned" status)
5. **Power on** – its energy runs as a beam to the village, the camera pulls back and the lights return house by house; brand lockup and enquiry call to action

A glowing golden energy line and the stage indicators on the right show (and jump to) the current stage.
Visitors with reduced motion (or no JavaScript) get the same five sections, unpinned and fully shown.

## Run locally

Requires Node 18+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build
```

## Deploy

**Netlify** – push the folder to a Git repo and "Add new site → Import", or drag the `dist/` folder
onto app.netlify.com/drop. `netlify.toml` already sets `npm run build` / `dist`. The enquiry form uses
Netlify Forms (`data-netlify="true"`), so submissions appear under *Forms* in the Netlify dashboard.

**Vercel** – `npx vercel` (or import the repo in the dashboard). `vercel.json` sets the build. On Vercel,
connect the form to a service (Formspree, a serverless function, etc.) in `src/components/form.js`.

## Project structure

```
index.html                 page structure (nav, five story sections, travelling actors, content sections)
src/main.js                boot: preload images, build story, nav, form
src/story/timeline.js      section pins, the travelling spark/generator and the scrubbed master timeline
src/story/rigs.js          the delivery road and installation site overlays (trucks, spanner, sparks, cables)
src/story/helpers.js       shared helpers (coordinate mapping)
src/art/*.js               inline SVG overlays (pulse, trail, spanner, rings)
src/components/*.js        energy line, stage indicators, navigation, preloader, form, stats
src/styles/main.css        all styling + responsive + reduced-motion rules
src/data/layout.json       shared layout (roads, village centre, truck path) used by art + JS
public/images/*.webp       graded photo plates (desktop 2560px + "-sm" 1280px for mobile)
public/brand/*.png         logo variants generated from the supplied logo
scripts/build_photo_plates.py  crops + grades the Pexels photos into the scene plates
scripts/generate_scenes.py procedural illustrated plates (previous version, optional)
scripts/build_hero_generator.py  cuts the generator out of the installation shot (hero object)
scripts/make_logo.py       turns the supplied logo into transparent white / navy / gold PNGs
```

### Timeline tuning

Each section pins for `HOLD[i]` viewport heights (0.3–0.5) (`src/story/timeline.js`, ×0.85 on portrait
screens) – raise a value to give that section's animation more scroll. One master timeline is
measured in scroll pixels from the pins' start and end, so the travelling objects stay in step
with the sections; it is rebuilt on every ScrollTrigger refresh (resize, rotation). `scrub: 1`
adds smoothing. Each section's own moment (lights going out, cards dropping, the crew at work,
the lights returning, copy rising) is a separate "beat" timeline that plays by itself in real
time when the section arrives and plays backwards when you scroll back above it.

### Scene photography

The scenes use free Pexels photos, graded into the navy-and-gold night look by
`scripts/build_photo_plates.py` (credits and rebuild steps: `docs/photo-credits.md`).
Scenes 1 and 5 are two gradings of **one** aerial photo, so the village, framing and camera
angle match exactly. Scenes 1 and 5 play a rendered "power" clip (`public/frames/power/`, 36 frames built by
`scripts/build_light_frames.py`): the scroll scrubs it so the houses light up one by one from the
village centre, and the opening plays it lights-on then lights-off.
Scenes 3 and 4 use the client's own reference shots (`scripts/build_reference_plates.py`).
The trucks, trail, spanner, rings, sparks and light spread are animated on top.

To use your own photos, replace the files in `public/images/` (keep the names, 16:9,
2560×1440 plus a 1280×720 `-sm` copy) and update the matching points in
`src/data/layout.json` (1920×1080 coordinates): `handshake.hand` (in the dealer photo's pixels) and
`village.center` (where the light spreads from). Scene 3 and 4 points (truck boxes, spanner, sparks, rings) are in
`src/data/reference.json`, in the pixels of the band images.
Ready-made AI image prompts are in `docs/photo-prompts.md`. The original illustrated plates can
be regenerated with `npm run generate:art` (written to `art-painted/`).

## Accessibility & performance

- `prefers-reduced-motion: reduce` → no pinning or scrubbing; the scenes are shown as calm stacked sections in their final states.
- All scene images are preloaded and decoded before the story starts (no flicker); mobile gets 1280px plates via `srcset`.
- Animations use transforms, opacity, clip-path and SVG attributes; sparks are drawn on a canvas as a pure function of scroll, so they replay backwards too.
- On portrait phones the copy moves to the bottom and the delivery and installation shots are framed on their subject above it.
