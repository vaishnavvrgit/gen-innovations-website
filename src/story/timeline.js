// The Gen Innovations story: five real page sections that scroll with the page.
//
// Each section holds still (a ScrollTrigger pin) while its own animation plays,
// then scrolls on and the next section rises into view. A fixed layer of
// travelling objects crosses the section boundaries, the way the mango falls out
// of the crate into the next section in the reference:
//
//   1 Blackout   the lights die back house by house to one golden spark
//      ↓         the spark falls into the next section, onto the handshake
//   2 Consult    the handshake glows, three options drop in, the right one
//                becomes the generator (product reveal)
//      ↓         the generator falls into the next section, onto the lead truck
//   3 Delivery   the convoy drives towards the camera
//      ↓         the generator is carried down onto its plinth on site
//   4 Install    cables connect, spanner, sparks, rings; it comes alive
//      ↓         its energy falls into the last section, onto the village
//   5 Power on   the lights return house by house; brand and enquiry
//
// Everything is one master timeline measured in scroll pixels and rebuilt on every
// ScrollTrigger refresh, so it lines up at any screen size and reverses exactly.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import layout from '../data/layout.json';
import { IN } from '../art/reference.js';
import { coverPoint } from './helpers.js';
import { roadRig, siteRig } from './rigs.js';
import { framePlayer, POWER } from '../components/frames.js';
import { energyLine } from '../components/energyLine.js';
import { stages } from '../components/stages.js';

const PORTRAIT = '(max-aspect-ratio: 4/5), (max-width: 640px)';
const PHOTO = layout.handshake.photo;
const HAND = layout.handshake.hand;
const GEN = IN.generator;
const GEN_W = 764;                                   // natural width of hero-generator.png
// how long each section holds still while its animation plays (in viewport heights)
const HOLD = [0.55, 1.05, 0.65, 0.95, 0.85];

export function createStory(story) {
  const acts = [...story.querySelectorAll('.act')];
  const $ = (i, s) => acts[i].querySelector(s);
  const $$ = (i, s) => [...acts[i].querySelectorAll(s)];

  const village1 = $(0, '.act__village');
  const village5 = $(4, '.act__village');
  const photoBox = $(1, '.consult__photo');
  const photo = $(1, '.consult__img');
  const rings = $$(1, '.pulse-rings circle');
  const cards = $$(1, '.spec-card');
  const bigTitle = $(1, '.act__bigtitle');
  const road = $(2, '.act__road');
  const site = $(3, '.act__site');
  const siteImg = site.querySelector('.ref-band__img');
  const status = $(3, '.install__status');
  const waves = $$(4, '.wave');
  const gen = story.querySelector('.actor-gen');
  const genImg = story.querySelector('.actor-gen__img');
  const outline = story.querySelector('.actor-gen__outline path');
  const spark = story.querySelector('.actor-spark');
  const bar = story.querySelector('.story__progress span');
  const hint = $(0, '.scroll-hint');
  const copyParts = (i) => $$(i, '.act__mark, .eyebrow, .title .line, .lede, .act__steps, .act__facts, .act__ctas');

  const roadSet = roadRig(road);
  const siteSet = siteRig(site);
  const lights1 = framePlayer($(0, '.act__lights'), POWER);
  const lights5 = framePlayer($(4, '.act__lights'), POWER);
  const line = energyLine(story.querySelector('.energy'));
  const dots = stages(story.querySelector('.stages'));

  // scene 1's lights = what the scroll asks for × how far the opening has switched them on
  const L1 = { scroll: 1, intro: 0 }, L5 = { p: 0 };
  const draw1 = () => lights1.draw(L1.scroll * L1.intro);
  const draw5 = () => lights5.draw(L5.p);

  /* ---------------------------------------------------- geometry (viewport px) */
  // Every point is where something sits inside its section *while that section is
  // pinned at the top of the screen*, which is when the travelling objects meet it.
  const G = {};
  const rel = (el, sec) => {
    let x = 0, y = 0;
    for (let n = el; n && n !== sec; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    return [x, y];
  };
  const inBand = (band, sec, size, [x, y, w]) => {
    const [bx, by] = rel(band, sec), k = band.offsetWidth / size[0];
    return { x: bx + x * k, y: by + y * k, w: w * k };
  };
  function measure() {
    const W = window.innerWidth, H = acts[0].clientHeight;
    const portrait = matchMedia(PORTRAIT).matches;
    Object.assign(G, { W, H, portrait });
    [G.vx, G.vy] = coverPoint(village1, ...layout.village.center);
    G.village = [G.vx, G.vy];
    gsap.set([village1, village5], { transformOrigin: `${G.vx}px ${G.vy}px` });
    waves.forEach((w) => { w.setAttribute('cx', G.vx); w.setAttribute('cy', G.vy); });

    const [px, py] = rel(photoBox, acts[1]), k = photoBox.offsetWidth / PHOTO[0];
    G.hand = [px + HAND[0] * k, py + HAND[1] * k];
    const [cx, cy] = rel(cards[1], acts[1]);
    G.card = [cx + cards[1].offsetWidth / 2, cy + cards[1].offsetHeight / 2];

    const ratio = GEN[3] / GEN[2];
    const sw = portrait ? W * 0.84 : Math.min(W * 0.42, H * 1.15);
    const scx = portrait ? W / 2 : W * 0.62, scy = portrait ? H * 0.42 : H * 0.6;
    G.studio = { x: scx - sw / 2, y: scy - (sw * ratio) / 2, w: sw };
    G.cargo = inBand(road, acts[2], roadSet.size, [roadSet.cargo.x, roadSet.cargo.y, roadSet.cargo.w]);
    G.cargoCentre = [G.cargo.x + G.cargo.w / 2, G.cargo.y + G.cargo.w * 0.25];
    G.plinth = inBand(site, acts[3], siteSet.size, GEN);
    G.landing = [G.plinth.x + G.plinth.w / 2, G.plinth.y + G.plinth.w * ratio];
    const p = inBand(site, acts[3], siteSet.size, [...siteSet.panel, 0]);
    G.panel = [p.x, p.y];
  }
  const box = (name) => ({ x: () => G[name].x, y: () => G[name].y, scale: () => G[name].w / GEN_W });
  const pt = (name) => ({ x: () => G[name][0], y: () => G[name][1] });

  /* ---------------------------------------------------- pins + master timeline */
  const mm = gsap.matchMedia();
  let api = { goTo(i) { acts[i]?.scrollIntoView({ behavior: 'smooth' }); } };

  mm.add({ motion: '(prefers-reduced-motion: no-preference)', reduced: '(prefers-reduced-motion: reduce)' }, (ctx) => {
    if (ctx.conditions.reduced) {
      // no pins, no travelling objects: every section shows its finished state
      story.classList.add('story--static');
      L1.intro = 1; L1.scroll = 1; draw1();
      L5.p = 1; draw5();
      return () => story.classList.remove('story--static');
    }

    // initial states (set once; every tween below is a fromTo that never renders early)
    gsap.set([gen, spark, status], { autoAlpha: 0 });
    gsap.set(siteImg, { opacity: 0 });
    gsap.set(siteSet.q('.in-rings, .in-live, .in-spanner'), { autoAlpha: 0 });
    gsap.set(siteSet.q('.in-cable-live, .in-cables path, .in-rim'), { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(outline, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(cards, { autoAlpha: 0 });
    gsap.set(cards[1], { '--pick': 0 });
    gsap.set(bigTitle, { autoAlpha: 0 });
    gsap.set(story.querySelectorAll('.act__steps li'), { '--on': 0 });
    [1, 2, 3, 4].forEach((i) => gsap.set(copyParts(i), { autoAlpha: 0 }));
    draw5();

    const vh = () => acts[0].clientHeight;
    const pins = acts.map((sec, i) => ScrollTrigger.create({
      trigger: sec, start: 'top top', end: () => `+=${Math.round(vh() * HOLD[i] * (matchMedia(PORTRAIT).matches ? 0.85 : 1))}`,
      pin: true, pinSpacing: true, anticipatePin: 1,
    }));
    const inRange = ScrollTrigger.create({
      trigger: story, start: 'top top', end: () => pins[4].end + vh() * 0.2,
      toggleClass: { targets: story, className: 'is-in' },
    });

    let master;
    function build() {
      const progress = master ? master.scrollTrigger?.progress : 0;
      if (master) { master.scrollTrigger?.kill(); master.kill(); }
      measure();
      const S = pins.map((p) => p.start), E = pins.map((p) => p.end);
      const T0 = S[0];
      const hold = (i, a) => S[i] + (E[i] - S[i]) * a - T0;          // inside section i's pin
      const move = (i, a) => E[i] + (S[i + 1] - E[i]) * a - T0;      // section i scrolling away, i+1 arriving
      const span = (a, b) => Math.max(1, b - a);
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      const ft = (t, from, to, at, dur) => tl.fromTo(t, from, { ...to, duration: dur, immediateRender: false }, at);
      const rise = (i, at, dur) => ft(copyParts(i), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, stagger: dur * 0.12, ease: 'power3.out' }, at, dur * 0.6);
      const steps = (i, ats) => $$(i, '.act__steps li').forEach((li, k) => ft(li, { '--on': 0 }, { '--on': 1 }, ats[k], (E[i] - S[i]) * 0.06));

      /* 1 · Blackout */
      const h0 = (a) => hold(0, a);
      ft(L1, { scroll: 1 }, { scroll: 0, ease: 'power1.inOut', onUpdate: draw1 }, h0(0.02), span(h0(0.02), h0(0.85)));
      ft(village1, { scale: 1 }, { scale: 1.3, ease: 'power1.in' }, h0(0), span(h0(0), move(0, 0.6)));
      ft(hint, { autoAlpha: 1 }, { autoAlpha: 0 }, h0(0), span(h0(0), h0(0.25)));
      ft(spark, { autoAlpha: 0, scale: 0, ...pt('village') }, { autoAlpha: 1, scale: 1, ...pt('village'), ease: 'back.out(3)' }, h0(0.72), span(h0(0.72), h0(1)));
      // the spark falls out of the village into the next section, onto the handshake
      ft(spark, { ...pt('village') }, { ...pt('hand'), ease: 'power1.inOut' }, move(0, 0), span(move(0, 0), move(0, 1)));
      rise(1, move(0, 0.45), span(move(0, 0.45), move(0, 1)));

      /* 2 · Consult */
      const h1 = (a) => hold(1, a);
      const T1 = (a, b) => [h1(a), span(h1(a), h1(b))];
      ft(spark, { scale: 1, autoAlpha: 1 }, { scale: 4, autoAlpha: 0 }, ...T1(0, 0.12));
      rings.forEach((r) => { r.setAttribute('cx', HAND[0]); r.setAttribute('cy', HAND[1]); });
      ft(rings, { attr: { r: 20 }, opacity: 0.9 }, { attr: { r: 260 }, opacity: 0, stagger: (E[1] - S[1]) * 0.06, ease: 'power1.out' }, ...T1(0.02, 0.2));
      ft(photo, { scale: 1 }, { scale: 1.2, transformOrigin: `${(HAND[0] / PHOTO[0]) * 100}% ${(HAND[1] / PHOTO[1]) * 100}%`, ease: 'power1.inOut' }, ...T1(0, 0.4));
      steps(1, [h1(0.08), h1(0.22), h1(0.5)]);
      ft(photoBox, { scale: 1, xPercent: 0, yPercent: 0, autoAlpha: 1, filter: 'blur(0px)' },
        { scale: 0.55, xPercent: () => (G.portrait ? 0 : -20), yPercent: () => (G.portrait ? -30 : -18), autoAlpha: 0, filter: 'blur(6px)', ease: 'power2.in' }, ...T1(0.36, 0.56));
      ft(cards, { autoAlpha: 0, y: () => -G.H * 0.7, rotation: (i) => [-14, 6, 12][i] },
        { autoAlpha: 1, y: 0, rotation: 0, stagger: (E[1] - S[1]) * 0.04, ease: 'back.out(1.3)' }, ...T1(0.38, 0.56));
      ft(cards[1], { '--pick': 0 }, { '--pick': 1 }, ...T1(0.58, 0.63));
      ft([cards[0], cards[2]], { y: 0, autoAlpha: 1, rotation: 0 }, { y: () => G.H * 0.35, autoAlpha: 0, rotation: (i) => (i ? 18 : -18), ease: 'power2.in' }, ...T1(0.64, 0.76));
      ft(bigTitle, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, ease: 'power2.out' }, ...T1(0.6, 0.75));
      ft(cards[1], { scale: 1, autoAlpha: 1 }, { scale: 1.5, autoAlpha: 0, ease: 'power2.in' }, ...T1(0.68, 0.78));
      ft(gen, { autoAlpha: 0, ...box('studio') }, { autoAlpha: 1, ...box('studio') }, ...T1(0.68, 0.69));
      ft(outline, { strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, ease: 'power1.inOut' }, ...T1(0.68, 0.82));
      ft(genImg, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out' }, ...T1(0.74, 0.9));
      ft(outline, { opacity: 1 }, { opacity: 0 }, ...T1(0.92, 1));
      // the generator falls into the next section and is loaded onto the lead truck
      ft(gen, { ...box('studio') }, { ...box('cargo'), ease: 'power2.inOut' }, move(1, 0.05), span(move(1, 0.05), move(1, 0.95)));
      ft(gen, { autoAlpha: 1 }, { autoAlpha: 0 }, move(1, 0.9), span(move(1, 0.9), move(1, 1)));
      ft(spark, { autoAlpha: 0, scale: 0, ...pt('cargoCentre') }, { autoAlpha: 1, scale: 4, ...pt('cargoCentre') }, move(1, 0.92), span(move(1, 0.92), move(1, 1)));
      rise(2, move(1, 0.45), span(move(1, 0.45), move(1, 1)));

      /* 3 · Delivery */
      const h2 = (a) => hold(2, a);
      ft(spark, { autoAlpha: 1, scale: 4 }, { autoAlpha: 0, scale: 6 }, h2(0), span(h2(0), h2(0.15)));
      const drive = { v: 0 };
      ft(drive, { v: 0 }, { v: 1, onUpdate: () => roadSet.render(drive.v) }, move(1, 0.6), span(move(1, 0.6), move(2, 0.3)));
      // the generator is lifted off the truck and carried down onto its plinth
      ft(gen, { autoAlpha: 0, ...box('cargo') }, { autoAlpha: 1, ...box('cargo') }, move(2, 0), span(move(2, 0), move(2, 0.1)));
      ft(gen, { ...box('cargo') }, { ...box('plinth'), ease: 'power2.inOut' }, move(2, 0.05), span(move(2, 0.05), move(2, 1)));
      rise(3, move(2, 0.45), span(move(2, 0.45), move(2, 1)));

      /* 4 · Installation */
      const h3 = (a) => hold(3, a);
      const T3 = (a, b) => [h3(a), span(h3(a), h3(b))];
      ft(spark, { autoAlpha: 0, scale: 0, ...pt('landing') }, { autoAlpha: 1, scale: 5, ...pt('landing') }, ...T3(0, 0.05));
      ft(spark, { autoAlpha: 1 }, { autoAlpha: 0 }, ...T3(0.05, 0.12));
      ft(siteImg, { opacity: 0 }, { opacity: 1, ease: 'power1.inOut' }, ...T3(0, 0.14));
      ft(siteSet.q('.in-spanner'), { autoAlpha: 0 }, { autoAlpha: 1 }, ...T3(0.06, 0.14));
      ft(gen, { autoAlpha: 1 }, { autoAlpha: 0 }, ...T3(0.15, 0.2));
      ft(siteSet.q('.in-cables path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: (E[3] - S[3]) * 0.02, ease: 'power1.inOut' }, ...T3(0.15, 0.35));
      const work = { v: 0 }, weld = { t: 0 };
      ft(work, { v: 0 }, { v: 1, onUpdate: () => siteSet.turn(work.v) }, ...T3(0.08, 0.95));
      ft(weld, { t: 0 }, { t: 1, onUpdate: () => siteSet.sparks(weld.t) }, ...T3(0.3, 0.75));
      ft(siteSet.q('.in-sweep'), { x: 150 }, { x: 1150, ease: 'power1.inOut' }, ...T3(0.2, 0.55));
      ft(siteSet.q('.in-rings'), { autoAlpha: 0 }, { autoAlpha: 1 }, ...T3(0.18, 0.3));
      ft(siteSet.q('.ring-a'), { rotation: 0 }, { rotation: 540, transformOrigin: '50% 50%' }, move(2, 0.5), span(move(2, 0.5), move(3, 0.5)));
      ft(siteSet.q('.ring-b'), { rotation: 0 }, { rotation: -540, transformOrigin: '50% 50%' }, move(2, 0.5), span(move(2, 0.5), move(3, 0.5)));
      ft(siteSet.q('.in-live'), { autoAlpha: 0 }, { autoAlpha: 1 }, ...T3(0.62, 0.72));
      ft(siteSet.q('.in-rim'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'power1.inOut' }, ...T3(0.62, 0.78));
      ft(siteImg, { filter: 'brightness(0.82) saturate(0.9)' }, { filter: 'brightness(1.12) saturate(1.08)' }, ...T3(0.62, 0.75));
      ft(status, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, ease: 'power3.out' }, ...T3(0.7, 0.8));
      steps(3, [h3(0.12), h3(0.32), h3(0.55), h3(0.72)]);
      // its energy falls into the last section, onto the village
      ft(spark, { autoAlpha: 0, scale: 0, ...pt('panel') }, { autoAlpha: 1, scale: 1.4, ...pt('panel') }, ...T3(0.85, 0.95));
      ft(spark, { ...pt('panel') }, { ...pt('village'), ease: 'power1.inOut' }, move(3, 0), span(move(3, 0), move(3, 1)));
      ft(village5, { scale: 1.3 }, { scale: 1, ease: 'power2.out' }, move(3, 0.3), span(move(3, 0.3), hold(4, 0.85)));

      /* 5 · Power on */
      const h4 = (a) => hold(4, a);
      const T4 = (a, b) => [h4(a), span(h4(a), h4(b))];
      ft(spark, { scale: 1.4, autoAlpha: 1 }, { scale: 6, autoAlpha: 0 }, ...T4(0, 0.12));
      ft(L5, { p: 0 }, { p: 1, onUpdate: draw5 }, ...T4(0.02, 0.7));
      ft(waves, { attr: { r: 10 }, opacity: 0.95 }, { attr: { r: () => Math.hypot(G.W, G.H) }, opacity: 0, stagger: (E[4] - S[4]) * 0.06, ease: 'power1.in' }, ...T4(0.02, 0.7));
      rise(4, h4(0.5), span(h4(0.5), h4(0.85)));
      tl.set({}, {}, E[4] - T0);

      master = tl;
      ScrollTrigger.create({
        start: S[0], end: E[4], scrub: 1, animation: tl,
        onUpdate: (self) => {
          gsap.set(bar, { scaleX: self.progress });
          const y = self.scroll();
          let i = 0; while (i < 4 && y >= S[i + 1] - vh() * 0.5) i++;
          const a = Math.min(1, Math.max(0, (y - S[i]) / ((i < 4 ? S[i + 1] : E[4]) - S[i])));
          line.update(i * 2 + a * 2);
          dots.update(i * 2 + a * 1.6);
        },
      });
      if (progress) tl.progress(progress);
      api.goTo = (i) => window.scrollTo({ top: Math.ceil(S[i] + (i ? (E[i] - S[i]) * 0.1 : 0)), behavior: 'smooth' });
    }
    ScrollTrigger.addEventListener('refresh', build);
    measure();
    line.update(0);
    dots.update(0);
    return () => {
      ScrollTrigger.removeEventListener('refresh', build);
      master?.scrollTrigger?.kill(); master?.kill();
      pins.forEach((p) => p.kill()); inRange.kill();
    };
  });

  story.querySelectorAll('[data-goto]').forEach((b) =>
    b.addEventListener('click', (e) => { e.preventDefault(); api.goTo(Number(b.dataset.goto)); })
  );

  /** Opening on load: the village sits in darkness, then the lights catch house by house. */
  api.intro = () => {
    const root = document.documentElement;
    const done = () => { L1.intro = 1; draw1(); root.classList.remove('js-intro'); };
    if (window.scrollY > 10 || matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
    const tl = gsap.timeline({ delay: 0.5, onComplete: done });
    const show = { onUpdate: draw1 };
    tl.to(L1, { intro: 0.35, duration: 0.25, ...show })
      .to(L1, { intro: 0.12, duration: 0.08, ...show })
      .to(L1, { intro: 1, duration: 1.2, ease: 'power2.out', ...show }, '+=0.1');
    const skip = () => { if (window.scrollY > 10) { tl.progress(1); removeEventListener('scroll', skip); } };
    addEventListener('scroll', skip, { passive: true });
  };
  return api;
}
