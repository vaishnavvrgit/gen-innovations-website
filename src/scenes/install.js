// Scene 4 – Expert installation: generator lowered into place, counter-rotating rings, sparks
import { gsap, copyIn, copyOut, coverPoint, hash } from '../story/helpers.js';
import { installOverlaySVG, GEN } from '../art/generator.js';

export function install(scene) {
  const media = scene.querySelector('.scene__media');
  media.querySelector('.sparks').insertAdjacentHTML('beforebegin', installOverlaySVG());
  const svg = media.querySelector('.gn-overlay');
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
    const [ox, oy] = coverPoint(media, ...GEN.spark).map((v) => v * k);
    const scale = Math.max(media.clientWidth / 1920, media.clientHeight / 1080) * 1.4 * k;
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
      // cinematic reveal: branding fades in and a golden light sweeps the canopy
      tl.fromTo(q('.gn-brand'), { opacity: 0 }, { opacity: 0.9, duration: 0.5 }, at + 0.25);
      tl.fromTo(q('.gn-sweep'), { x: 1000 }, { x: 2300, duration: 1.1, ease: 'power1.inOut' }, at + 0.1);
      // two rings: one clockwise, one anticlockwise, both tied to scroll
      tl.fromTo(q('.gn-rings'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, at + 0.3);
      tl.fromTo(q('.ring-a'), { rotation: 0 }, { rotation: 540, transformOrigin: '50% 50%', duration: 2.2, ease: 'none' }, at - 0.1);
      tl.fromTo(q('.ring-b'), { rotation: 0 }, { rotation: -540, transformOrigin: '50% 50%', duration: 2.2, ease: 'none' }, at - 0.1);
      const beat = { t: 0 };
      tl.fromTo(beat, { t: 0 }, { t: 1, duration: 1.2, ease: 'none', onUpdate: () => drawSparks(beat.t) }, at + 0.75);
      copyIn(tl, scene, at + 0.2);
      copyOut(tl, scene, at + 1.55);
    },
    rest() {
      gsap.set(q('.gn-rings'), { autoAlpha: 1 });
      gsap.set(q('.gn-brand'), { opacity: 0.9 });
    },
  };
}
