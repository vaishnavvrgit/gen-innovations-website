// Scene 1 – Village power cut (top-down aerial, blackout)
import { gsap } from '../story/helpers.js';
import { copyOut } from '../story/helpers.js';
import { framePlayer, POWER } from '../components/frames.js';

export function villageDark(scene) {
  const media = scene.querySelector('.scene__media');
  const player = framePlayer(scene.querySelector('.s1-lights'), POWER);
  return {
    id: 1,
    /** Opening beat: darkness, the lights catch house by house, hold, then the power cuts out. */
    intro() {
      const root = document.documentElement;
      const clip = { p: 0 };
      const show = () => player.draw(clip.p);
      const done = () => { root.classList.remove('js-intro'); player.draw(0); };
      if (window.scrollY > 10 || matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
      const off = () => window.scrollY > 10 && (tl.progress(1), removeEventListener('scroll', off));
      const tl = gsap.timeline({ delay: 0.7, onComplete: () => { done(); removeEventListener('scroll', off); } })
        // power comes on: the light spreads out from the village centre
        .to(clip, { p: 1, duration: 1.3, ease: 'power1.in', onUpdate: show })
        // ...holds for a moment
        .to({}, { duration: 1.1 })
        // power cut: the whole grid stutters, then the lights die back house by house
        .to(clip, { p: 0.82, duration: 0.06, onUpdate: show })
        .to(clip, { p: 1, duration: 0.06, onUpdate: show })
        .to(clip, { p: 0.7, duration: 0.05, onUpdate: show }, '+=0.08')
        .to(clip, { p: 0.95, duration: 0.05, onUpdate: show })
        .to(clip, { p: 0, duration: 0.9, ease: 'power2.out', onUpdate: show }, '+=0.05')
        .fromTo(media, { filter: 'brightness(1)' }, { filter: 'brightness(0.6)', duration: 0.08, yoyo: true, repeat: 1 }, '<');
      addEventListener('scroll', off, { passive: true });
    },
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
