// Scene 2 – Consult & plan: real photo of a customer and two dealers.
// The clasped hands are a feathered copy of the photo that bobs with the scroll.
import { gsap, copyIn, copyOut, coverPoint } from '../story/helpers.js';
import { handshakeOverlaySVG, HAND } from '../art/handshake.js';

export function handshake(scene) {
  const media = scene.querySelector('.scene__media');
  media.insertAdjacentHTML('beforeend', handshakeOverlaySVG());
  const patch = scene.querySelector('.hs-patch');
  const svg = scene.querySelector('.hs-overlay');
  const rings = [...svg.querySelectorAll('.hs-ring')];
  const core = svg.querySelector('.hs-core');
  const pulse = svg.querySelector('.hs-pulse');
  let scale = 1;

  function layoutPatch() {
    const [x, y] = coverPoint(media, ...HAND);
    scale = Math.max(media.clientWidth / 1920, media.clientHeight / 1080);
    media.style.setProperty('--hx', `${x}px`);
    media.style.setProperty('--hy', `${y}px`);
    media.style.setProperty('--hr', `${130 * scale}px`);
  }
  layoutPatch();
  window.addEventListener('resize', layoutPatch);

  /** v in [0,1] – progress through the handshake beat */
  function render(v) {
    const dy = Math.sin(v * Math.PI * 4) * 7 * Math.min(1, v * 6); // two gentle shakes (design px)
    patch.style.transform = `translate3d(0, ${dy * scale}px, 0)`;
    rings.forEach((r, k) => {
      const f = (v * 3 + k / rings.length) % 1;
      r.setAttribute('r', 50 + f * 170);
      r.setAttribute('opacity', (1 - f) * Math.min(1, v * 8));
    });
    core.setAttribute('opacity', 0.1 + 0.16 * Math.abs(Math.sin(v * Math.PI * 4)));
    pulse.setAttribute('transform', `translate(${HAND[0]} ${HAND[1] + dy})`);
  }

  const origin = () => {
    const [x, y] = coverPoint(media, ...HAND);
    return `${x + media.offsetLeft}px ${y}px`;
  };

  return {
    id: 2,
    render,
    build(tl, at) {
      tl.set(scene, { visibility: 'visible' }, at - 0.3);
      tl.fromTo(scene, { clipPath: () => `circle(0% at ${origin()})` }, { clipPath: () => `circle(150% at ${origin()})`, duration: 0.75, ease: 'power2.inOut' }, at - 0.3);
      tl.fromTo(media, { scale: 1.18 }, { scale: 1, duration: 1.4, ease: 'power2.out' }, at - 0.3);
      const beat = { v: 0 };
      tl.fromTo(beat, { v: 0 }, { v: 1, duration: 1.9, ease: 'none', onUpdate: () => render(beat.v) }, at);
      copyIn(tl, scene, at + 0.15);
      copyOut(tl, scene, at + 1.55);
      tl.to(media, { scale: 1.08, yPercent: -4, duration: 0.7, ease: 'power1.in' }, at + 1.65);
    },
    rest() { render(0.25); },
  };
}
