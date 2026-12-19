// Scene 5 – Village lights turn on (same plate & camera as scene 1)
import { gsap, copyIn, coverPoint } from '../story/helpers.js';
import layout from '../data/layout.json';

export function villageLit(scene) {
  const media = scene.querySelector('.scene__media');
  const waves = scene.querySelectorAll('.wave');
  const [cx, cy] = layout.village.center;

  function centre() {
    const [x, y] = coverPoint(scene, cx, cy);
    scene.style.setProperty('--cx', `${x}px`);
    scene.style.setProperty('--cy', `${y}px`);
  }
  centre();
  window.addEventListener('resize', centre);

  return {
    id: 5,
    build(tl, at) {
      // the camera returns to the very same village, matching scene 1's framing
      tl.fromTo(scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'power1.inOut' }, at - 0.3);
      tl.fromTo(media, { scale: 1.14, rotation: -1.2 }, { scale: 1, rotation: 0, duration: 1.6, ease: 'power2.out' }, at - 0.3);
      // golden light spreads outward from the generator at the village square
      tl.fromTo(scene, { '--r': '0vmax' }, { '--r': '150vmax', duration: 1.5, ease: 'power1.in' }, at + 0.2);
      tl.fromTo(waves, { attr: { r: 10 }, opacity: 0.95 }, { attr: { r: 1900 }, opacity: 0, duration: 1.4, ease: 'power1.in' }, at + 0.2);
      copyIn(tl, scene, at + 0.7);
    },
    rest() { scene.style.setProperty('--r', '150vmax'); },
  };
}
