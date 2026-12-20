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
// how long each section holds still (in viewport heights); its own animation plays by itself
const HOLD = [0.3, 0.5, 0.35, 0.45, 0.4];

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

    let master, beats = [];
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

      /* ---- scrubbed by the scroll: the travelling objects and the camera ---- */

      /* 1 · Blackout */
      const h0 = (a) => hold(0, a);
      ft(village1, { scale: 1 }, { scale: 1.3, ease: 'power1.in' }, h0(0), span(h0(0), move(0, 0.6)));
      ft(spark, { autoAlpha: 0, scale: 0, ...pt('village') }, { autoAlpha: 1, scale: 1, ...pt('village'), ease: 'back.out(3)' }, h0(0.5), span(h0(0.5), h0(1)));
      // the spark falls out of the village into the next section, onto the handshake
      ft(spark, { ...pt('village') }, { ...pt('hand'), ease: 'power1.inOut' }, move(0, 0), span(move(0, 0), move(0, 1)));

      /* 2 · Consult */
      const h1 = (a) => hold(1, a);
      const T1 = (a, b) => [h1(a), span(h1(a), h1(b))];
      ft(spark, { scale: 1, autoAlpha: 1 }, { scale: 4, autoAlpha: 0 }, ...T1(0, 0.2));
      ft(gen, { ...box('studio') }, { ...box('studio') }, ...T1(0, 0.01));
      // the generator falls into the next section and is loaded onto the lead truck
      ft(gen, { ...box('studio') }, { ...box('cargo'), ease: 'power2.inOut' }, move(1, 0.05), span(move(1, 0.05), move(1, 0.95)));
      ft(gen, { autoAlpha: 1 }, { autoAlpha: 0 }, move(1, 0.9), span(move(1, 0.9), move(1, 1)));
      ft(spark, { autoAlpha: 0, scale: 0, ...pt('cargoCentre') }, { autoAlpha: 1, scale: 4, ...pt('cargoCentre') }, move(1, 0.92), span(move(1, 0.92), move(1, 1)));

      /* 3 · Delivery */
      const h2 = (a) => hold(2, a);
      ft(spark, { autoAlpha: 1, scale: 4 }, { autoAlpha: 0, scale: 6 }, h2(0), span(h2(0), h2(0.25)));
      const drive = { v: 0 };
      ft(drive, { v: 0 }, { v: 1, onUpdate: () => roadSet.render(drive.v) }, move(1, 0.6), span(move(1, 0.6), move(2, 0.3)));
      // the generator is lifted off the truck and carried down onto its plinth
      ft(gen, { autoAlpha: 0, ...box('cargo') }, { autoAlpha: 1, ...box('cargo') }, move(2, 0), span(move(2, 0), move(2, 0.1)));
      ft(gen, { ...box('cargo') }, { ...box('plinth'), ease: 'power2.inOut' }, move(2, 0.05), span(move(2, 0.05), move(2, 1)));
      ft(siteImg, { opacity: 0 }, { opacity: 1, ease: 'power1.inOut' }, move(2, 0.75), span(move(2, 0.75), move(2, 1)));

      /* 4 · Installation */
      const h3 = (a) => hold(3, a);
      const T3 = (a, b) => [h3(a), span(h3(a), h3(b))];
      ft(spark, { autoAlpha: 0, scale: 0, ...pt('landing') }, { autoAlpha: 1, scale: 5, ...pt('landing') }, ...T3(0, 0.06));
      ft(spark, { autoAlpha: 1 }, { autoAlpha: 0 }, ...T3(0.06, 0.18));
      ft(gen, { autoAlpha: 1 }, { autoAlpha: 0 }, ...T3(0.02, 0.12));
      // its energy falls into the last section, onto the village
      ft(spark, { autoAlpha: 0, scale: 0, ...pt('panel') }, { autoAlpha: 1, scale: 1.4, ...pt('panel') }, ...T3(0.8, 0.95));
      ft(spark, { ...pt('panel') }, { ...pt('village'), ease: 'power1.inOut' }, move(3, 0), span(move(3, 0), move(3, 1)));
      ft(village5, { scale: 1.3 }, { scale: 1, ease: 'power2.out' }, move(3, 0.3), span(move(3, 0.3), hold(4, 0.85)));

      /* 5 · Power on */
      ft(spark, { scale: 1.4, autoAlpha: 1 }, { scale: 6, autoAlpha: 0 }, hold(4, 0), span(hold(4, 0), hold(4, 0.2)));

      /* ---- played by themselves: each section's own moment runs in real time once
         the section arrives, and runs backwards when you scroll back above it ---- */
      beats.forEach(({ b, st }) => { st.kill(); b.kill(); });
      beats = [];
      const beat = (i, start, fill) => {
        const b = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
        fill((t, from, to, at, dur) => b.fromTo(t, from, { ...to, duration: dur, immediateRender: false }, at));
        const st = ScrollTrigger.create({ trigger: acts[i], start, onEnter: () => b.play(), onLeaveBack: () => b.reverse() });
        const past = st.scroll() > st.start;
        b.progress(1).progress(past ? 1 : 0).pause();
        beats.push({ b, st });
      };
      const riseIn = (go, i, at = 0) => go(copyParts(i), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, stagger: 0.1, ease: 'power3.out' }, at, 0.8);
      const tick = (go, i, ats) => $$(i, '.act__steps li').forEach((li, k) => go(li, { '--on': 0 }, { '--on': 1 }, ats[k], 0.3));

      // 1 · the lights die back house by house as soon as you start scrolling
      beat(0, S[0] + 8, (go) => {
        go(L1, { scroll: 1 }, { scroll: 0, ease: 'power1.inOut', onUpdate: draw1 }, 0, 1.6);
        go(hint, { autoAlpha: 1 }, { autoAlpha: 0 }, 0, 0.3);
      });
      [1, 2, 3].forEach((i) => beat(i, 'top 45%', (go) => riseIn(go, i)));

      // 2 · handshake, options drop in, the right one is picked, it becomes the generator
      rings.forEach((r) => { r.setAttribute('cx', HAND[0]); r.setAttribute('cy', HAND[1]); });
      const pushOrigin = `${(HAND[0] / PHOTO[0]) * 100}% ${(HAND[1] / PHOTO[1]) * 100}%`;
      beat(1, 'top 12%', (go) => {
        go(rings, { attr: { r: 20 }, opacity: 0.9 }, { attr: { r: 260 }, opacity: 0, stagger: 0.22, ease: 'power1.out' }, 0, 1.1);
        go(photo, { scale: 1 }, { scale: 1.2, transformOrigin: pushOrigin, ease: 'power1.inOut' }, 0, 1.3);
        tick(go, 1, [0.3, 0.8, 1.9]);
        go(photoBox, { scale: 1, xPercent: 0, yPercent: 0, autoAlpha: 1, filter: 'blur(0px)' },
          { scale: 0.55, xPercent: () => (G.portrait ? 0 : -20), yPercent: () => (G.portrait ? -30 : -18), autoAlpha: 0, filter: 'blur(6px)', ease: 'power2.in' }, 1.1, 0.6);
        go(cards, { autoAlpha: 0, y: () => -G.H * 0.7, rotation: (k) => [-14, 6, 12][k] },
          { autoAlpha: 1, y: 0, rotation: 0, stagger: 0.1, ease: 'back.out(1.3)' }, 1.2, 0.6);
        go(cards[1], { '--pick': 0 }, { '--pick': 1 }, 2.0, 0.25);
        go([cards[0], cards[2]], { y: 0, autoAlpha: 1, rotation: 0 }, { y: () => G.H * 0.35, autoAlpha: 0, rotation: (k) => (k ? 18 : -18), ease: 'power2.in' }, 2.3, 0.45);
        go(bigTitle, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1 }, 2.2, 0.6);
        go(cards[1], { scale: 1, autoAlpha: 1 }, { scale: 1.5, autoAlpha: 0, ease: 'power2.in' }, 2.5, 0.4);
        go(gen, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none' }, 2.5, 0.05);
        go(outline, { strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, ease: 'power1.inOut' }, 2.5, 0.7);
        go(genImg, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)' }, 2.7, 0.7);
        go(outline, { opacity: 1 }, { opacity: 0 }, 3.4, 0.4);
      });

      // 4 · the crew connects it, the spanner turns, sparks fly, and it comes alive
      beat(3, 'top 12%', (go) => {
        const work = { v: 0 }, weld = { t: 0 };
        go(siteSet.q('.in-spanner'), { autoAlpha: 0 }, { autoAlpha: 1 }, 0, 0.3);
        go(siteSet.q('.in-cables path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.08, ease: 'power1.inOut' }, 0.1, 0.8);
        go(work, { v: 0 }, { v: 1, ease: 'none', onUpdate: () => siteSet.turn(work.v) }, 0.2, 2.8);
        go(weld, { t: 0 }, { t: 1, ease: 'none', onUpdate: () => siteSet.sparks(weld.t) }, 0.7, 1.6);
        go(siteSet.q('.in-sweep'), { x: 150 }, { x: 1150, ease: 'power1.inOut' }, 0.5, 1.2);
        go(siteSet.q('.in-rings'), { autoAlpha: 0 }, { autoAlpha: 1 }, 0.3, 0.3);
        go(siteSet.q('.ring-a'), { rotation: 0 }, { rotation: 360, transformOrigin: '50% 50%', ease: 'none' }, 0.3, 3.2);
        go(siteSet.q('.ring-b'), { rotation: 0 }, { rotation: -360, transformOrigin: '50% 50%', ease: 'none' }, 0.3, 3.2);
        tick(go, 3, [0.3, 0.9, 1.6, 2.3]);
        go(siteSet.q('.in-live'), { autoAlpha: 0 }, { autoAlpha: 1 }, 2.1, 0.4);
        go(siteSet.q('.in-rim'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'power1.inOut' }, 2.1, 0.6);
        go(siteImg, { filter: 'brightness(0.82) saturate(0.9)' }, { filter: 'brightness(1.12) saturate(1.08)' }, 2.1, 0.5);
        go(status, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, ease: 'power3.out' }, 2.4, 0.4);
      });

      // 5 · the lights return house by house, then the brand and the enquiry
      beat(4, 'top 12%', (go) => {
        go(L5, { p: 0 }, { p: 1, ease: 'power1.inOut', onUpdate: draw5 }, 0, 2.2);
        go(waves, { attr: { r: 10 }, opacity: 0.95 }, { attr: { r: () => Math.hypot(G.W, G.H) }, opacity: 0, stagger: 0.3, ease: 'power1.in' }, 0, 2);
        riseIn(go, 4, 1.1);
      });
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
      beats.forEach(({ b, st }) => { st.kill(); b.kill(); });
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
