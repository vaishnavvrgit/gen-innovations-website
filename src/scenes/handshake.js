// Scene 2 – Consult & plan: the real Gen Innovations dealers shaking hands.
// The clasped hands are a feathered copy of the photo that bobs with the scroll.
import { gsap, copyIn, copyOut } from '../story/helpers.js';
import { handshakeOverlaySVG, HAND, PHOTO } from '../art/handshake.js';

export function handshake(scene) {
  const media = scene.querySelector('.scene__media');
  const frame = scene.querySelector('.hs-frame');
  frame.insertAdjacentHTML('beforeend', handshakeOverlaySVG());
  const patch = frame.querySelector('.hs-patch');
  const svg = frame.querySelector('.hs-overlay');
  const rings = [...svg.querySelectorAll('.hs-ring')];
  const core = svg.querySelector('.hs-core');
  const pulse = svg.querySelector('.hs-pulse');

  /** v in [0,1] – progress through the handshake beat */
  function render(v) {
    const k = frame.clientHeight / PHOTO[1];
    const dy = Math.sin(v * Math.PI * 4) * 9 * Math.min(1, v * 6); // two gentle shakes (photo px)
    patch.style.transform = `translate3d(0, ${dy * k}px, 0)`;
    rings.forEach((r, i) => {
      const f = (v * 3 + i / rings.length) % 1;
      r.setAttribute('r', 70 + f * 260);
      r.setAttribute('opacity', (1 - f) * Math.min(1, v * 8));
    });
    core.setAttribute('opacity', 0.12 + 0.18 * Math.abs(Math.sin(v * Math.PI * 4)));
    pulse.setAttribute('transform', `translate(${HAND[0]} ${HAND[1] + dy})`);
  }

  // circle reveal opens from the handshake
  const origin = () => {
    const k = frame.clientHeight / PHOTO[1];
    const x = frame.offsetLeft + HAND[0] * k;
    const y = frame.offsetTop + HAND[1] * k;
    return `${x}px ${y}px`;
  };

  return {
    id: 2,
    render,
    build(tl, at) {
      tl.set(scene, { visibility: 'visible' }, at - 0.3);
      tl.fromTo(scene, { clipPath: () => `circle(0% at ${origin()})` }, { clipPath: () => `circle(150% at ${origin()})`, duration: 0.75, ease: 'power2.inOut' }, at - 0.3);
      tl.fromTo(media, { scale: 1.15 }, { scale: 1, duration: 1.4, ease: 'power2.out' }, at - 0.3);
      tl.fromTo(frame, { yPercent: 5 }, { yPercent: 0, duration: 1.2, ease: 'power2.out' }, at - 0.2);
      const beat = { v: 0 };
      tl.fromTo(beat, { v: 0 }, { v: 1, duration: 1.9, ease: 'none', onUpdate: () => render(beat.v) }, at);
      copyIn(tl, scene, at + 0.15);
      copyOut(tl, scene, at + 1.55);
      tl.to(media, { scale: 1.08, yPercent: -4, duration: 0.7, ease: 'power1.in' }, at + 1.65);
    },
    rest() { render(0.25); },
  };
}
