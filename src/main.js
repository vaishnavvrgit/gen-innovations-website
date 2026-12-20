import './styles/main.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { nav } from './components/nav.js';
import { preloadImages } from './components/preload.js';
import { enquiryForm } from './components/form.js';
import { stats } from './components/stats.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

document.documentElement.classList.add('js-native-story');
document.getElementById('year').textContent = new Date().getFullYear();

const loader = document.getElementById('loader');
const bar = document.getElementById('loaderBar');
const story = document.getElementById('home');

async function boot() {
  const imgs = [...story.querySelectorAll('.story__static img')];
  await preloadImages(imgs, (p) => (bar.style.width = `${Math.round(p * 100)}%`));
  nav();
  stats();
  enquiryForm(document.getElementById('enquiryForm'));
  await document.fonts?.ready;
  ScrollTrigger.refresh();
  if (location.hash && location.hash !== '#home') {
    document.querySelector(location.hash)?.scrollIntoView();
  }
  loader.classList.add('is-done');

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.utils.toArray('.story__static li, .section__head, .card, .steps li, .stat, .about__text, .form').forEach((el) => {
      gsap.fromTo(el, { autoAlpha: 0, y: 34 }, {
        autoAlpha: 1, y: 0, duration: 0.75, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }
}
boot();
