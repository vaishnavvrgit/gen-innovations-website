// Scene 4 – Expert installation: generator lowered into place, counter-rotating rings, sparks
import { gsap, copyIn, copyOut, figurePoint, hash } from '../story/helpers.js';
import { generatorSVG, GEN } from '../art/generator.js';

export function install(scene) {
  const media = scene.querySelector('.scene__media');
  const fig = scene.querySelector('[data-art="generator"]');
  fig.innerHTML = generatorSVG();
  const svg = fig.querySelector('svg');
  const canvas = scene.querySelector('.sparks');
  const ctx = canvas.getContext('2d');
  const q = (s) => svg.querySelectorAll(s);
  let sparkT = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.offsetWidth * dpr;
    canvas.height = canvas.offsetHeight * dpr;
    drawSparks(sparkT);
  }

  /** Sparks are a pure function of t, so they replay backwards on reverse scroll. */
  function drawSparks(t) {
    sparkT = t;
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    if (t <= 0 || t >= 1) return;
    const k = w / (canvas.offsetWidth || 1);
    const [ox, oy] = figurePoint(fig, media, 1200, 800, ...GEN.spark).map((v) => v * k);
    const scale = (fig.offsetHeight / 800) * k;
    const N = 110, life = 0.09;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < N; i++) {
      const e = 0.05 + (i / N) * 0.85;
      const a = (t - e) / life;
      if (a < 0 || a > 1) continue;
      const ang = -Math.PI * (0.15 + hash(i) * 0.7) + (hash(i + 9) - 0.5) * 0.6;
      const sp = (120 + hash(i + 3) * 260) * scale;
      const px = (s) => ox + Math.cos(ang) * sp * s;
      const py = (s) => oy + Math.sin(ang) * sp * s + 260 * scale * s * s;
      const s1 = a, s0 = Math.max(0, a - 0.12);
      ctx.strokeStyle = `rgba(255, ${190 + hash(i + 5) * 60 | 0}, 90, ${1 - a})`;
      ctx.lineWidth = (1.2 + hash(i + 1) * 1.6) * k;
      ctx.beginPath(); ctx.moveTo(px(s0), py(s0)); ctx.lineTo(px(s1), py(s1)); ctx.stroke();
    }
    // weld glow
    const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, 60 * scale);
    const flick = 0.5 + 0.5 * Math.abs(Math.sin(t * 90));
    g.addColorStop(0, `rgba(255,240,190,${0.9 * flick})`); g.addColorStop(1, 'rgba(255,201,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, 60 * scale, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }

  window.addEventListener('resize', resize);
  requestAnimationFrame(resize);

  return {
    id: 4,
    resize,
    build(tl, at) {
      tl.set(scene, { visibility: 'visible' }, at - 0.3);
      // curtain reveal from the top: the camera drops to ground level
      tl.fromTo(scene, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'power3.inOut' }, at - 0.3);
      tl.fromTo(media, { scale: 1.12, yPercent: -3 }, { scale: 1, yPercent: 0, duration: 1.4, ease: 'power2.out' }, at - 0.3);
      // generator lowered by crane – cinematic reveal
      tl.fromTo([q('.gn-unit'), q('.gn-cable')], { y: -520 }, { y: 0, duration: 0.85, ease: 'power2.out' }, at - 0.05);
      tl.fromTo(q('.gn-shadow'), { opacity: 0, scale: 0.3, transformOrigin: '50% 50%' }, { opacity: 0.6, scale: 1, duration: 0.85, ease: 'power2.out' }, at - 0.05);
      tl.to(q('.gn-cable'), { y: -700, opacity: 0, duration: 0.5, ease: 'power1.in' }, at + 0.9);
      tl.fromTo(q('.tech-1'), { autoAlpha: 0, x: -80 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out' }, at + 0.55);
      tl.fromTo(q('.tech-2'), { autoAlpha: 0, x: 80 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out' }, at + 0.65);
      // two rings: one clockwise, one anticlockwise, both tied to scroll
      tl.fromTo([q('.gn-rings-back'), q('.gn-rings-front')], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, at + 0.35);
      tl.fromTo(q('.ring-a'), { rotation: 0 }, { rotation: 540, transformOrigin: '50% 50%', duration: 2.2, ease: 'none' }, at - 0.1);
      tl.fromTo(q('.ring-b'), { rotation: 0 }, { rotation: -540, transformOrigin: '50% 50%', duration: 2.2, ease: 'none' }, at - 0.1);
      const beat = { t: 0 };
      tl.fromTo(beat, { t: 0 }, { t: 1, duration: 1.1, ease: 'none', onUpdate: () => drawSparks(beat.t) }, at + 0.75);
      tl.fromTo([q('.gn-display-on'), q('.gn-led')], { opacity: 0 }, { opacity: 1, duration: 0.15 }, at + 1.35);
      copyIn(tl, scene, at + 0.2);
      copyOut(tl, scene, at + 1.55);
    },
    rest() {
      gsap.set([q('.tech-1'), q('.tech-2'), q('.gn-rings-back'), q('.gn-rings-front')], { autoAlpha: 1 });
      gsap.set(q('.gn-cable'), { opacity: 0 });
      gsap.set([q('.gn-display-on'), q('.gn-led')], { opacity: 1 });
    },
  };
}
