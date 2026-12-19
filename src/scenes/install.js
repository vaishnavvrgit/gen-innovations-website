// Scene 4 – Expert installation: the client's reference shot. The kneeling
// technician's spanner turns with the scroll, sparks fly from the control panel
// and two energy rings counter-rotate around the generator.
import { gsap, copyIn, copyOut, hash } from '../story/helpers.js';
import { installBandSVG, IN } from '../art/reference.js';

export function install(scene) {
  const band = scene.querySelector('.ref-band');
  const media = scene.querySelector('.scene__media');
  band.querySelector('.sparks').insertAdjacentHTML('beforebegin', installBandSVG());
  const svg = band.querySelector('svg');
  const canvas = band.querySelector('.sparks');
  const ctx = canvas.getContext('2d');
  const q = (s) => svg.querySelectorAll(s);
  const spanner = svg.querySelector('.in-spanner');
  const torque = svg.querySelector('.in-torque');
  let sparkT = 0;

  /** Spanner angle: ratchets back and forth, a quarter turn per stroke, tied to scroll. */
  function turn(v) {
    const strokes = 5;
    const p = (v * strokes) % 1;
    const swing = p < 0.7 ? p / 0.7 : 1 - (p - 0.7) / 0.3;   // slow pull, quick return
    spanner.setAttribute('transform', `rotate(${150 + swing * 70}) scale(.72)`);
    torque.setAttribute('opacity', v > 0 && v < 1 ? (p < 0.7 ? 0.9 : 0.25) : 0);
  }
  turn(0);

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
    if (t <= 0 || t >= 1 || !w) return;
    const s = w / IN.band[0];
    const ox = IN.spark[0] * s, oy = IN.spark[1] * s;
    const N = 90, life = 0.1;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < N; i++) {
      const e = 0.05 + (i / N) * 0.85;
      const a = (t - e) / life;
      if (a < 0 || a > 1) continue;
      const ang = -Math.PI * (0.1 + hash(i) * 0.8) + (hash(i + 9) - 0.5) * 0.6;
      const sp = (60 + hash(i + 3) * 120) * s;
      const px = (k) => ox + Math.cos(ang) * sp * k;
      const py = (k) => oy + Math.sin(ang) * sp * k + 150 * s * k * k;
      const k1 = a, k0 = Math.max(0, a - 0.12);
      ctx.strokeStyle = `rgba(255, ${190 + hash(i + 5) * 60 | 0}, 90, ${1 - a})`;
      ctx.lineWidth = (0.8 + hash(i + 1) * 1.2) * s * 1.6;
      ctx.beginPath(); ctx.moveTo(px(k0), py(k0)); ctx.lineTo(px(k1), py(k1)); ctx.stroke();
    }
    const r = 30 * s;
    const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, r);
    const flick = 0.5 + 0.5 * Math.abs(Math.sin(t * 90));
    g.addColorStop(0, `rgba(255,240,190,${0.9 * flick})`); g.addColorStop(1, 'rgba(255,201,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill();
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
      // slow push-in on the crew
      tl.fromTo(band, { scale: 1 }, { scale: 1.06, duration: 2.2, ease: 'none' }, at - 0.2);
      tl.fromTo(q('.in-sweep'), { x: 150 }, { x: 1150, duration: 1.1, ease: 'power1.inOut' }, at + 0.1);
      tl.fromTo(q('.in-rings'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, at + 0.3);
      tl.fromTo(q('.ring-a'), { rotation: 0 }, { rotation: 540, transformOrigin: '50% 50%', duration: 2.2, ease: 'none' }, at - 0.1);
      tl.fromTo(q('.ring-b'), { rotation: 0 }, { rotation: -540, transformOrigin: '50% 50%', duration: 2.2, ease: 'none' }, at - 0.1);
      const work = { v: 0 };
      tl.fromTo(work, { v: 0 }, { v: 1, duration: 1.8, ease: 'none', onUpdate: () => turn(work.v) }, at);
      const beat = { t: 0 };
      tl.fromTo(beat, { t: 0 }, { t: 1, duration: 1.2, ease: 'none', onUpdate: () => drawSparks(beat.t) }, at + 0.75);
      copyIn(tl, scene, at + 0.2);
      copyOut(tl, scene, at + 1.55);
    },
    rest() {
      gsap.set(q('.in-rings'), { autoAlpha: 1 });
      turn(0.3);
    },
  };
}
