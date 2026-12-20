// Scene 5 – Village lights turn on (same plate & camera as scene 1)
import { copyIn } from '../story/helpers.js';
import { framePlayer, POWER } from '../components/frames.js';

export function villageLit(scene) {
  const media = scene.querySelector('.scene__media');
  const waves = scene.querySelectorAll('.wave');
  const player = framePlayer(scene.querySelector('.s5-power'), POWER);

  return {
    id: 5,
    build(tl, at) {
      // the camera returns to the very same village, matching scene 1's framing
      tl.fromTo(scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'power1.inOut' }, at - 0.3);
      tl.fromTo(media, { scale: 1.14, rotation: -1.2 }, { scale: 1, rotation: 0, duration: 1.6, ease: 'power2.out' }, at - 0.3);
      // golden light spreads outward from the generator at the village square
      // the power clip plays with the scroll: houses light up one by one from the generator outward
      const clip = { p: 0 };
      tl.fromTo(clip, { p: 0 }, { p: 1, duration: 1.5, ease: 'none', onUpdate: () => player.draw(clip.p) }, at + 0.2);
      tl.fromTo(waves, { attr: { r: 10 }, opacity: 0.95 }, { attr: { r: 1900 }, opacity: 0, duration: 1.4, ease: 'power1.in' }, at + 0.2);
      copyIn(tl, scene, at + 0.7);
    },
    rest() { player.draw(1); },
  };
}
