// Scene 2 – Consult & plan: customer + two dealers, scroll-linked handshake
import { gsap, copyIn, copyOut, figurePoint } from '../story/helpers.js';
import { handshakeSVG, poseHandshake, HANDSHAKE } from '../art/handshake.js';

export function handshake(scene) {
  const media = scene.querySelector('.scene__media');
  const fig = scene.querySelector('[data-art="handshake"]');
  fig.innerHTML = handshakeSVG();
  const svg = fig.querySelector('svg');
  const rings = [...svg.querySelectorAll('.hs-ring')];
  const core = svg.querySelector('.hs-core');
  poseHandshake(svg, 0);

  /** v in [0,1] – progress through the handshake beat */
  function render(v) {
    const dy = Math.sin(v * Math.PI * 4) * 16 * Math.min(1, v * 6); // two gentle shakes
    poseHandshake(svg, dy);
    rings.forEach((r, k) => {
      const f = (v * 3 + k / rings.length) % 1;
      r.setAttribute('r', 46 + f * 150);
      r.setAttribute('opacity', (1 - f) * Math.min(1, v * 8));
    });
    core.setAttribute('opacity', 0.12 + 0.18 * Math.abs(Math.sin(v * Math.PI * 4)));
    svg.querySelector('.hs-pulse').setAttribute('transform', `translate(${HANDSHAKE.hand[0]} ${HANDSHAKE.hand[1] + dy})`);
  }

  const origin = () => {
    const [x, y] = figurePoint(fig, scene, 900, 800, ...HANDSHAKE.hand);
    return `${x}px ${y}px`;
  };

  return {
    id: 2,
    render,
    build(tl, at) {
      tl.set(scene, { visibility: 'visible' }, at - 0.3);
      tl.fromTo(scene, { clipPath: () => `circle(0% at ${origin()})` }, { clipPath: () => `circle(150% at ${origin()})`, duration: 0.75, ease: 'power2.inOut' }, at - 0.3);
      tl.fromTo(media, { scale: 1.18 }, { scale: 1, duration: 1.4, ease: 'power2.out' }, at - 0.3);
      tl.fromTo(fig, { yPercent: 6 }, { yPercent: 0, duration: 1, ease: 'power2.out' }, at - 0.2);
      const beat = { v: 0 };
      tl.fromTo(beat, { v: 0 }, { v: 1, duration: 1.9, ease: 'none', onUpdate: () => render(beat.v) }, at);
      copyIn(tl, scene, at + 0.15);
      copyOut(tl, scene, at + 1.55);
      tl.to(media, { scale: 1.08, yPercent: -4, duration: 0.7, ease: 'power1.in' }, at + 1.65);
    },
    rest() { render(0.25); },
  };
}
