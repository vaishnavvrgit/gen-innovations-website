# Gen Innovations – Cinematic Scroll-Driven Website

A single pinned, full-screen story (GSAP + ScrollTrigger) that travels through five
scenes as you scroll, and reverses naturally when you scroll back up:

1. **Village power cut** – top-down aerial village at night, slow drone push-in
2. **Consult & plan** – customer + two dealers; the handshake bobs with the scroll, golden pulse rings
3. **Safe delivery** – two branded trucks drive along the road to the village, golden energy trail, rolling wheels
4. **Expert installation** – generator lowered by crane, technicians, two counter-rotating rings, sparks
5. **Lights on** – the *same* village plate and camera; golden light spreads out from the village square

A glowing golden energy line links the scenes, and stage indicators on the right show (and jump to) the current stage.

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
index.html                 page structure (nav, story stage, content sections)
src/main.js                boot: preload images, build story, nav, form
src/story/timeline.js      master pinned + scrubbed timeline, reduced-motion fallback
src/story/helpers.js       shared helpers (copy reveals, coordinate mapping)
src/scenes/*.js            one module per scene: villageDark, handshake, delivery, install, villageLit
src/art/*.js               inline SVG artwork (people, trucks, generator, rings)
src/components/*.js        energy line, stage indicators, navigation, preloader, form, stats
src/styles/main.css        all styling + responsive + reduced-motion rules
src/data/layout.json       shared layout (roads, village centre, truck path) used by art + JS
public/images/*.webp       scene plates (desktop 2560px + "-sm" 1280px for mobile)
public/brand/*.png         logo variants generated from the supplied logo
scripts/generate_scenes.py procedural generator for the scene plates (Python 3 + Pillow + NumPy)
scripts/make_logo.py       turns the supplied logo into transparent white / navy / gold PNGs
```

### Timeline tuning

Each scene occupies 2 units of timeline time (`SCENE_SPAN` in `src/story/timeline.js`);
transitions overlap the boundaries. The total scroll length is `window.innerHeight * 6.5`
– raise it for a slower story, lower it for a faster one. `scrub: 0.9` adds smoothing.

### Swapping in photography

The plates are procedurally painted so that scenes 1 and 5 match pixel-for-pixel. To use real
or AI-generated photos instead, replace the files in `public/images/` (keep the names, 16:9,
2560×1440 plus a 1280×720 `-sm` copy). For scenes 1 and 5 the dark and lit photos **must** share the
same framing. If you change the delivery photo, update `delivery.road` in `src/data/layout.json`
(1920×1080 coordinates) so the trucks follow your road. Regenerate the painted plates with
`npm run generate:art`.

Ready-made AI image prompts for all five scenes are in `docs/photo-prompts.md`.

## Accessibility & performance

- `prefers-reduced-motion: reduce` → no pinning or scrubbing; the scenes are shown as calm stacked sections in their final states.
- All scene images are preloaded and decoded before the story starts (no flicker); mobile gets 1280px plates via `srcset`.
- Animations use transforms, opacity, clip-path and SVG attributes; sparks are drawn on a canvas as a pure function of scroll, so they replay backwards too.
- On portrait phones the copy moves to the bottom and the delivery camera pans to follow the trucks.
