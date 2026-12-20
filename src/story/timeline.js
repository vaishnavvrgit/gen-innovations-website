// Master scroll story: one pinned stage, one scrubbed timeline, five scenes.
// Scene i occupies timeline time [2i, 2i + 2]; transitions overlap the boundaries.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { villageDark } from '../scenes/villageDark.js';
import { handshake } from '../scenes/handshake.js';
import { delivery } from '../scenes/delivery.js';
import { install } from '../scenes/install.js';
import { villageLit } from '../scenes/villageLit.js';
import { energyLine } from '../components/energyLine.js';
import { stages } from '../components/stages.js';

export const SCENE_SPAN = 2;
const END_HOLD = 0.6;

export function createStory(section) {
  const stage = section.querySelector('.story__stage');
  const el = (n) => stage.querySelector(`[data-scene="${n}"]`);
  const scenes = [villageDark(el(1)), handshake(el(2)), delivery(el(3)), install(el(4)), villageLit(el(5))];
  const line = energyLine(stage.querySelector('.energy'));
  const dots = stages(stage.querySelector('.stages'));
  const bar = stage.querySelector('.story__progress span');
  const hint = stage.querySelector('.scroll-hint');

  const mm = gsap.matchMedia();
  let api = { goTo() {} };

  mm.add(
    { motion: '(prefers-reduced-motion: no-preference)', reduced: '(prefers-reduced-motion: reduce)' },
    (ctx) => {
      if (ctx.conditions.reduced) {
        // Accessible fallback: no pinning or scrubbing, scenes shown in their resolved states.
        section.classList.add('story--static');
        document.documentElement.classList.remove('js-story');
        scenes.forEach((s) => s.rest?.());
        api.goTo = (i) => el(i + 1).scrollIntoView();
        return () => section.classList.remove('story--static');
      }

      document.documentElement.classList.add('js-story');
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: () => {
          const t = tl.time();
          line.update(t);
          dots.update(t);
        },
      });
      scenes.forEach((s, i) => s.build(tl, i * SCENE_SPAN));
      tl.to(hint, { autoAlpha: 0, y: 20, duration: 0.3 }, 0.05);
      tl.to({}, { duration: END_HOLD }, scenes.length * SCENE_SPAN);

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        // Give each story beat enough scroll distance to feel cinematic. Keep a slightly
        // shorter journey on compact screens so the pinned sequence remains usable.
        end: () => `+=${Math.round(window.innerHeight * (window.innerWidth < 700 ? 6.5 : 8))}`,
        pin: stage,
        pinSpacing: true,
        scrub: 0.75,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        animation: tl,
        onUpdate: (self) => gsap.set(bar, { scaleX: self.progress }),
      });

      line.update(0);
      dots.update(0);

      api.goTo = (i) => {
        const time = i === 0 ? 0 : i * SCENE_SPAN + 0.75;
        const y = st.start + (time / tl.duration()) * (st.end - st.start);
        window.scrollTo({ top: Math.ceil(y), behavior: 'smooth' });
      };
      return () => document.documentElement.classList.remove('js-story');
    }
  );

  stage.querySelectorAll('[data-goto]').forEach((b) =>
    b.addEventListener('click', (e) => { e.preventDefault(); api.goTo(Number(b.dataset.goto)); })
  );
  window.addEventListener('resize', () => scenes[3].resize?.());
  api.intro = () => scenes[0].intro?.();
  return api;
}
