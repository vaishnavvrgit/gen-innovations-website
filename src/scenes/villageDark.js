// Scene 1 – Village power cut (top-down aerial, blackout)
import { gsap } from '../story/helpers.js';
import { copyOut } from '../story/helpers.js';

export function villageDark(scene) {
  const media = scene.querySelector('.scene__media');
  return {
    id: 1,
    /** @param {gsap.core.Timeline} tl */
    build(tl, at) {
      // slow, steady "drone" push-in while the village sits in darkness
      tl.fromTo(media, { scale: 1, rotation: 0 }, { scale: 1.14, rotation: -1.2, duration: 2, ease: 'none' }, at);
      copyOut(tl, scene, at + 1.25);
      // transition away: the camera keeps rising into the dark as scene 2 opens
      tl.to(media, { scale: 1.32, autoAlpha: 0.35, duration: 0.7, ease: 'power1.in' }, at + 1.65);
    },
  };
}
