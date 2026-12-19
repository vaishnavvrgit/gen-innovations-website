// Scene 1 – Village power cut (top-down aerial, blackout)
import { gsap } from '../story/helpers.js';
import { copyOut } from '../story/helpers.js';

export function villageDark(scene) {
  const media = scene.querySelector('.scene__media');
  const lights = scene.querySelector('.s1-lights');
  return {
    id: 1,
    /** Opening beat: darkness, the lights flicker on for a moment, then the power cuts out. */
    intro() {
      const root = document.documentElement;
      const done = () => { root.classList.remove('js-intro'); gsap.set(lights, { clearProps: 'opacity' }); };
      if (window.scrollY > 10 || matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
      const off = () => window.scrollY > 10 && (tl.progress(1), removeEventListener('scroll', off));
      const tl = gsap.timeline({ delay: 0.9, onComplete: () => { done(); removeEventListener('scroll', off); } })
        // power comes on: a couple of stutters, then the village glows
        .set(lights, { opacity: 0 })
        .to(lights, { opacity: 0.35, duration: 0.06 })
        .to(lights, { opacity: 0.05, duration: 0.06 }, '+=0.06')
        .to(lights, { opacity: 0.6, duration: 0.08 }, '+=0.12')
        .to(lights, { opacity: 0.25, duration: 0.05 })
        .to(lights, { opacity: 0.88, duration: 0.5, ease: 'power2.out' })
        // ...and holds for a moment
        .to({}, { duration: 1.3 })
        // power cut
        .to(lights, { opacity: 0.25, duration: 0.05 })
        .to(lights, { opacity: 0.7, duration: 0.07 })
        .to(lights, { opacity: 0.1, duration: 0.05 }, '+=0.08')
        .to(lights, { opacity: 0.5, duration: 0.06 })
        .to(lights, { opacity: 0, duration: 0.12 }, '+=0.05')
        .fromTo(media, { filter: 'brightness(1)' }, { filter: 'brightness(0.55)', duration: 0.08, yoyo: true, repeat: 1 }, '<');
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
