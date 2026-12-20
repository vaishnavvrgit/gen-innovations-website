// The Gen Innovations film: one pinned stage, one scrubbed master timeline.
//
// Nothing here is a slide. Every layer of the composition (village, handshake
// window, spec cards, delivery road, installation site, hero generator, energy
// spark and beam) lives for the whole story and is moved in and out by the scroll:
//
//   0 ─ 2    Blackout      the lights die back house by house to one golden spark
//   2 ─ 4    Consult       the spark opens the handshake; three options drop in and
//                          the right one becomes the generator (product reveal)
//   4 ─ 6    Delivery      the generator is loaded onto the lead truck, convoy drives
//   6 ─ 8    Installation  it is craned onto its plinth, cables connect, it comes alive
//   8 ─ 10.6 Power on      its energy runs to the village and the lights return
//
// Positions that depend on the layout (village centre, the hands, the truck's box,
// the generator's plinth) are measured on every ScrollTrigger refresh and read by
// function-based tween values, so the film lines up at any screen size.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import layout from '../data/layout.json';
import { IN } from '../art/reference.js';
import { coverPoint } from './helpers.js';
import { roadRig, siteRig } from './rigs.js';
import { framePlayer, POWER } from '../components/frames.js';
import { energyLine } from '../components/energyLine.js';
import { stages } from '../components/stages.js';

const END = 10.6;
const STAGE_TIMES = [0, 2.6, 4.7, 6.7, 9.2];
const PORTRAIT = '(max-aspect-ratio: 4/5), (max-width: 640px)';
const PHOTO = layout.handshake.photo;   // handshake photo pixels
const HAND = layout.handshake.hand;
const GEN = IN.generator;               // generator box inside the installation shot

export function createStory(section) {
  const stage = section.querySelector('.story__stage');
  const $ = (s) => stage.querySelector(s);
  const $$ = (s) => [...stage.querySelectorAll(s)];

  const village = $('.film__village');
  const lightsCanvas = $('.film__lights');
  const floor = $$('.film__floor, .film__horizon');
  const bigTitle = $('.film__bigtitle');
  const win = $('.film__handshake');
  const photo = $('.film__photo');
  const rings = $$('.pulse-rings circle');
  const core = $('.pulse-core');
  const cardWrap = $('.film__cards');
  const cards = $$('.spec-card');
  const road = $('.film__road');
  const site = $('.film__site');
  const siteImg = site.querySelector('.ref-band__img');
  const gen = $('.film__gen');
  const genImg = $('.film__gen-img');
  const outline = $('.film__gen-outline path');
  const spark = $('.film__spark');
  const beams = $$('.fx-beam');
  const waves = $$('.fx-wave');
  const status = $('.film__status');
  const shadeTop = $('.film__shade--top');
  const copy = (n) => $(`.film-copy[data-act="${n}"]`);
  const hint = $('.scroll-hint');
  const bar = $('.story__progress span');

  const roadSet = roadRig(road);
  const siteSet = siteRig(site);
  const lights = framePlayer(lightsCanvas, POWER);
  const line = energyLine($('.energy'));
  const dots = stages($('.stages'));

  // village lights = what the scroll asks for × how far the opening has switched them on
  const L = { scroll: 1, intro: 0 };
  const drawLights = () => lights.draw(L.scroll * L.intro);

  /* ------------------------------------------------------------ geometry */
  const G = {};
  const boxOf = (el, size, [x, y, w]) => {
    const k = el.offsetWidth / size[0];
    return { x: el.offsetLeft + x * k, y: el.offsetTop + y * k, w: w * k };
  };
  function measure() {
    const W = stage.clientWidth, H = stage.clientHeight;
    const portrait = matchMedia(PORTRAIT).matches;
    Object.assign(G, { W, H, portrait });
    [G.vx, G.vy] = coverPoint(village, ...layout.village.center);
    gsap.set(village, { transformOrigin: `${G.vx}px ${G.vy}px` });

    const k = win.offsetWidth / PHOTO[0];
    G.hx = win.offsetLeft + HAND[0] * k;
    G.hy = win.offsetTop + HAND[1] * k;
    G.clipAt = `${((G.vx - win.offsetLeft) / win.offsetWidth) * 100}% ${((G.vy - win.offsetTop) / win.offsetHeight) * 100}%`;

    const pick = cards[1];
    G.cx = cardWrap.offsetLeft + pick.offsetLeft + pick.offsetWidth / 2;
    G.cy = cardWrap.offsetTop + pick.offsetTop + pick.offsetHeight / 2;

    // the generator element sits on its plinth in the installation shot; every other
    // state is a transform from there (transform-origin 0 0)
    const base = boxOf(site, siteSet.size, GEN);
    G.base = base;
    gen.style.left = `${base.x}px`;
    gen.style.top = `${base.y}px`;
    gen.style.width = `${base.w}px`;
    const ratio = GEN[3] / GEN[2];
    const sw = portrait ? W * 0.84 : Math.min(W * 0.44, H * 1.2);
    const scx = portrait ? W / 2 : W * 0.6, scy = portrait ? H * 0.37 : H * 0.6;
    G.studio = { x: scx - sw / 2, y: scy - (sw * ratio) / 2, w: sw };
    G.cargo = boxOf(road, roadSet.size, [roadSet.cargo.x, roadSet.cargo.y, roadSet.cargo.w]);
    G.above = { x: base.x, y: base.y - H * 0.6, w: base.w };
    G.landing = [base.x + base.w / 2, base.y + base.w * ratio];
    G.genCentre = [scx, scy];

    // the energy beam: from the control panel, up over the frame and down to the village
    const kp = site.offsetWidth / siteSet.size[0];
    const px = site.offsetLeft + siteSet.panel[0] * kp, py = site.offsetTop + siteSet.panel[1] * kp;
    const d = `M${px} ${py} C ${px} ${py - H * 0.55}, ${G.vx} ${G.vy - H * 0.6}, ${G.vx} ${G.vy}`;
    beams.forEach((b) => b.setAttribute('d', d));
    waves.forEach((w) => { w.setAttribute('cx', G.vx); w.setAttribute('cy', G.vy); });
    G.beam = beams[1];
  }
  /** transform that puts the generator element on the box G[name] */
  const state = (name) => ({ x: () => G[name].x - G.base.x, y: () => G[name].y - G.base.y, scale: () => G[name].w / G.base.w });
  /** spark positions, read from the latest measurement */
  const P = {
    village: [() => G.vx, () => G.vy],
    hand: [() => G.hx, () => G.hy],
    card: [() => G.cx, () => G.cy],
    gen: [() => G.genCentre[0], () => G.genCentre[1]],
  };

  /* ------------------------------------------------------------ reduced motion */
  const mm = gsap.matchMedia();
  let api = { goTo() {} };
  mm.add(
    { motion: '(prefers-reduced-motion: no-preference)', reduced: '(prefers-reduced-motion: reduce)' },
    (ctx) => {
      if (ctx.conditions.reduced) {
        section.classList.add('story--static');
        document.documentElement.classList.remove('js-story');
        api.goTo = (i) => section.querySelectorAll('.story__static > li')[i]?.scrollIntoView();
        return () => section.classList.remove('story--static');
      }
      document.documentElement.classList.add('js-story');
      measure();

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: () => { const t = tl.time(); line.update(t); dots.update(t); },
      });
      /** fromTo that never renders early: initial states are set once below */
      const ft = (t, from, to, at) => tl.fromTo(t, from, { ...to, immediateRender: false }, at);
      const copyIn = (n, at) => ft(copy(n).querySelectorAll('.film-copy__mark, .eyebrow, .title .line, .lede, .btn'),
        { autoAlpha: 0, y: 46, filter: 'blur(6px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.42, stagger: 0.06, ease: 'power3.out' }, at);
      const copyOut = (n, at) => ft(copy(n), { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -40, duration: 0.36, ease: 'power2.in' }, at);
      const sparkTo = (a, b, at, duration) =>
        ft(spark, { x: a[0], y: a[1] }, { x: b[0], y: b[1], duration, ease: 'power2.inOut' }, at);

      // initial composition
      gsap.set([win, cardWrap, road, site, gen, spark, status, shadeTop, bigTitle, ...floor], { autoAlpha: 0 });
      gsap.set(cards, { autoAlpha: 0 });
      gsap.set([copy(2), copy(3), copy(4), copy(5)], { autoAlpha: 1 });
      gsap.set(copy(5).querySelectorAll('.film-copy__mark, .eyebrow, .title .line, .lede, .btn'), { autoAlpha: 0 });
      [2, 3, 4].forEach((n) => gsap.set(copy(n).querySelectorAll('.eyebrow, .title .line, .lede'), { autoAlpha: 0 }));
      gsap.set(siteImg, { opacity: 0 });
      gsap.set([siteSet.q('.in-rings'), siteSet.q('.in-live')], { autoAlpha: 0 });
      gsap.set(siteSet.q('.in-cable-live, .in-cables path, .in-rim'), { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(beams, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(outline, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(waves, { opacity: 0 });
      gsap.set(spark, { x: () => G.vx, y: () => G.vy, scale: 0 });

      /* ---------------- 1 · Blackout: the lights die back to a single spark */
      ft(L, { scroll: 1 }, { scroll: 0, duration: 1.15, ease: 'power1.inOut', onUpdate: drawLights }, 0.15);
      ft(village, { scale: 1, rotation: 0 }, { scale: 1.55, rotation: -2, duration: 2, ease: 'power1.in' }, 0);
      ft(village, { autoAlpha: 1, filter: 'blur(0px)' }, { autoAlpha: 0, filter: 'blur(10px)', duration: 0.55, ease: 'power1.in' }, 1.55);
      copyOut(1, 0.85);
      ft(hint, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: 20, duration: 0.3 }, 0.05);
      ft(spark, { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(3)' }, 1.15);
      ft(spark, { scale: 1 }, { scale: 1.8, duration: 0.25, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 1.5);
      ft(floor, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 1.6);

      /* ---------------- 2 · Consult: the spark opens the handshake */
      ft(win, { autoAlpha: 1, clipPath: () => `circle(0% at ${G.clipAt})`, scale: 0.92 },
        { autoAlpha: 1, clipPath: () => `circle(120% at ${G.clipAt})`, scale: 1, duration: 0.75, ease: 'power2.inOut' }, 1.85);
      sparkTo(P.village, P.hand, 1.95, 0.6);
      ft(photo, { scale: 1 }, { scale: 1.22, transformOrigin: `${(HAND[0] / PHOTO[0]) * 100}% ${(HAND[1] / PHOTO[1]) * 100}%`, duration: 1.4, ease: 'power1.inOut' }, 2.15);
      rings.forEach((r) => { r.setAttribute('cx', HAND[0]); r.setAttribute('cy', HAND[1]); });
      core.setAttribute('cx', HAND[0]); core.setAttribute('cy', HAND[1]);
      ft(rings, { attr: { r: 20 }, opacity: 0.9 }, { attr: { r: 260 }, opacity: 0, duration: 0.8, stagger: 0.2, ease: 'power1.out' }, 2.5);
      ft(core, { opacity: 0 }, { opacity: 0.9, duration: 0.3, yoyo: true, repeat: 1 }, 2.5);
      copyIn(2, 2.35);
      copyOut(2, 3.35);
      // planning: the window steps back, three options drop into the studio
      ft(win, { scale: 1, xPercent: 0, yPercent: 0, autoAlpha: 1, filter: 'blur(0px)' },
        { scale: 0.6, xPercent: () => (G.portrait ? 0 : -38), yPercent: () => (G.portrait ? -30 : -12), autoAlpha: 0, filter: 'blur(6px)', duration: 0.6, ease: 'power2.in' }, 3.2);
      ft(cardWrap, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 3.05);
      ft(cards, { autoAlpha: 0, y: () => -G.H * 0.7, rotation: (i) => [-14, 6, 12][i] },
        { autoAlpha: 1, y: 0, rotation: 0, duration: 0.55, stagger: 0.09, ease: 'back.out(1.3)' }, 3.05);
      sparkTo(P.hand, P.card, 3.35, 0.35);
      ft(cards[1], { '--pick': 0 }, { '--pick': 1, duration: 0.2 }, 3.62);
      ft([cards[0], cards[2]], { y: 0, autoAlpha: 1, rotation: 0 }, { y: () => G.H * 0.35, autoAlpha: 0, rotation: (i) => (i ? 18 : -18), duration: 0.4, ease: 'power2.in' }, 3.72);
      // product reveal: the chosen card becomes the generator
      ft(bigTitle, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power2.out' }, 3.6);
      ft(cards[1], { scale: 1, autoAlpha: 1 }, { scale: 1.5, autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, 3.85);
      ft(gen, { autoAlpha: 0, ...state('studio') }, { autoAlpha: 1, ...state('studio'), duration: 0.01 }, 3.8);
      ft(outline, { strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, duration: 0.4, ease: 'power1.inOut' }, 3.8);
      ft(genImg, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.45, ease: 'power2.out' }, 3.95);
      ft(outline, { opacity: 1 }, { opacity: 0, duration: 0.3 }, 4.3);
      sparkTo(P.card, P.gen, 3.95, 0.25);
      ft(spark, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: 3, duration: 0.3 }, 4.15);
      ft(bigTitle, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: 1.08, duration: 0.35 }, 4.35);

      /* ---------------- 3 · Delivery: loaded onto the lead truck */
      ft(shadeTop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 4.2);
      ft(road, { autoAlpha: 0, xPercent: 40 }, { autoAlpha: 1, xPercent: 0, duration: 0.6, ease: 'power2.out' }, 4.25);
      ft(gen, { ...state('studio') }, { ...state('cargo'), duration: 0.55, ease: 'power2.inOut' }, 4.5);
      ft(gen, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.14 }, 4.95);
      ft(spark, { autoAlpha: 0, scale: 0, x: () => G.cargo.x + G.cargo.w / 2, y: () => G.cargo.y + G.cargo.w * 0.25 },
        { autoAlpha: 1, scale: 4, duration: 0.15, x: () => G.cargo.x + G.cargo.w / 2, y: () => G.cargo.y + G.cargo.w * 0.25 }, 4.98);
      ft(spark, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.2 }, 5.13);
      const drive = { v: 0 };
      ft(drive, { v: 0 }, { v: 1, duration: 1.4, onUpdate: () => roadSet.render(drive.v) }, 4.55);
      copyIn(3, 4.35);
      copyOut(3, 5.55);
      ft(road, { autoAlpha: 1, xPercent: 0 }, { autoAlpha: 0, xPercent: -45, duration: 0.5, ease: 'power2.in' }, 5.7);
      ft(floor, { autoAlpha: 1 }, { autoAlpha: 0.45, duration: 0.4 }, 4.3);

      /* ---------------- 4 · Installation: craned in, connected, commissioned */
      ft(site, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 5.85);
      ft(gen, { autoAlpha: 0, ...state('above') }, { autoAlpha: 1, ...state('above'), duration: 0.01 }, 5.86);
      ft(gen, { ...state('above') }, { x: 0, y: 0, scale: 1, duration: 0.55, ease: 'power3.out' }, 5.9);
      ft(spark, { autoAlpha: 0, scale: 0, x: () => G.landing[0], y: () => G.landing[1] },
        { autoAlpha: 1, scale: 5, duration: 0.18, x: () => G.landing[0], y: () => G.landing[1] }, 6.38);
      ft(spark, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25 }, 6.56);
      ft(siteImg, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power1.inOut' }, 6.35);
      ft(gen, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.15 }, 6.78);
      ft(siteSet.q('.in-cables path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, stagger: 0.05, ease: 'power1.inOut' }, 6.6);
      const work = { v: 0 }, weld = { t: 0 };
      ft(work, { v: 0 }, { v: 1, duration: 1.6, onUpdate: () => siteSet.turn(work.v) }, 6.4);
      ft(weld, { t: 0 }, { t: 1, duration: 1, onUpdate: () => siteSet.sparks(weld.t) }, 6.95);
      ft(siteSet.q('.in-sweep'), { x: 150 }, { x: 1150, duration: 1.1, ease: 'power1.inOut' }, 6.6);
      ft(siteSet.q('.in-rings'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 6.55);
      ft(siteSet.q('.ring-a'), { rotation: 0 }, { rotation: 540, transformOrigin: '50% 50%', duration: 2, ease: 'none' }, 6.4);
      ft(siteSet.q('.ring-b'), { rotation: 0 }, { rotation: -540, transformOrigin: '50% 50%', duration: 2, ease: 'none' }, 6.4);
      // commissioning: the generator comes alive
      ft(siteSet.q('.in-live'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 7.2);
      ft(siteSet.q('.in-rim'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, ease: 'power1.inOut' }, 7.2);
      ft(siteImg, { filter: 'brightness(0.82) saturate(0.9)' }, { filter: 'brightness(1.12) saturate(1.08)', duration: 0.4 }, 7.2);
      ft(status, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out' }, 7.35);
      copyIn(4, 6.45);
      copyOut(4, 7.6);
      ft(status, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.3 }, 7.95);

      /* ---------------- 5 · Power on: the energy runs to the village */
      const ride = { p: 0 };
      ft(beams, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: 'power1.inOut' }, 7.75);
      ft(ride, { p: 0 }, {
        p: 1, duration: 0.6, ease: 'power1.inOut',
        onUpdate: () => { const b = G.beam, pt = b.getPointAtLength(b.getTotalLength() * ride.p); gsap.set(spark, { x: pt.x, y: pt.y }); },
      }, 7.75);
      ft(spark, { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1.4, duration: 0.15 }, 7.75);
      ft(site, { autoAlpha: 1, scale: 1, yPercent: 0 }, { autoAlpha: 0, scale: 0.6, yPercent: -25, duration: 0.65, ease: 'power2.in' }, 7.85);
      ft(shadeTop, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4 }, 7.9);
      ft(floor, { autoAlpha: 0.45 }, { autoAlpha: 0, duration: 0.4 }, 7.9);
      ft(village, { autoAlpha: 0, filter: 'blur(10px)' }, { autoAlpha: 1, filter: 'blur(0px)', duration: 0.5 }, 8.0);
      ft(village, { scale: 1.55, rotation: -2 }, { scale: 1, rotation: 0, duration: 1.8, ease: 'power2.out' }, 8.0);
      ft(beams, { opacity: 1 }, { opacity: 0, duration: 0.4 }, 8.4);
      ft(spark, { scale: 1.4, autoAlpha: 1 }, { scale: 6, autoAlpha: 0, duration: 0.35 }, 8.35);
      ft(L, { scroll: 0 }, { scroll: 1, duration: 1.25, onUpdate: drawLights }, 8.35);
      ft(waves, { attr: { r: 10 }, opacity: 0.95 }, { attr: { r: () => Math.hypot(G.W, G.H) }, opacity: 0, duration: 1.3, stagger: 0.12, ease: 'power1.in' }, 8.35);
      copyIn(5, 9.0);
      tl.to({}, { duration: 0.01 }, END - 0.01);

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * (window.innerWidth < 700 ? 5.5 : 6.5))}`,
        pin: stage,
        pinSpacing: true,
        scrub: 0.75,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        animation: tl,
        onUpdate: (self) => gsap.set(bar, { scaleX: self.progress }),
      });
      ScrollTrigger.addEventListener('refreshInit', measure);
      line.update(0);
      dots.update(0);

      api.goTo = (i) => {
        const y = st.start + (STAGE_TIMES[i] / tl.duration()) * (st.end - st.start);
        window.scrollTo({ top: Math.ceil(y) + (i ? 2 : 0), behavior: 'smooth' });
      };
      return () => {
        ScrollTrigger.removeEventListener('refreshInit', measure);
        document.documentElement.classList.remove('js-story');
      };
    }
  );

  stage.querySelectorAll('[data-goto]').forEach((b) =>
    b.addEventListener('click', (e) => { e.preventDefault(); api.goTo(Number(b.dataset.goto)); })
  );

  /** Opening on load: the village sits in darkness, then the lights catch house by house. */
  api.intro = () => {
    const root = document.documentElement;
    const done = () => { L.intro = 1; drawLights(); root.classList.remove('js-intro'); };
    if (window.scrollY > 10 || matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
    const tl = gsap.timeline({ delay: 0.5, onComplete: done });
    const show = { onUpdate: drawLights };
    tl.to(L, { intro: 0.35, duration: 0.25, ...show })
      .to(L, { intro: 0.12, duration: 0.08, ...show })
      .to(L, { intro: 1, duration: 1.2, ease: 'power2.out', ...show }, '+=0.1');
    const skip = () => { if (window.scrollY > 10) { tl.progress(1); removeEventListener('scroll', skip); } };
    addEventListener('scroll', skip, { passive: true });
  };
  return api;
}
