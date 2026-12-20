import './styles/main.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createStory } from './story/timeline.js';
import { nav } from './components/nav.js';
import { preloadImages } from './components/preload.js';
import { enquiryForm } from './components/form.js';
import { stats } from './components/stats.js';
import { clipFrames, POWER } from './components/frames.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

document.documentElement.classList.add('js-story', 'js-intro');
document.getElementById('year').textContent = new Date().getFullYear();

const loader = document.getElementById('loader');
const bar = document.getElementById('loaderBar');
const story = document.getElementById('home');

async function boot() {
  const imgs = [...story.querySelectorAll('.story__stage img')];
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) imgs.push(...clipFrames(POWER));
  await preloadImages(imgs, (p) => (bar.style.width = `${Math.round(p * 100)}%`));
  const storyApi = createStory(story);
  nav();
  stats();
  enquiryForm(document.getElementById('enquiryForm'));
  await document.fonts?.ready;
  ScrollTrigger.refresh();
  if (location.hash && location.hash !== '#home') {
    document.querySelector(location.hash)?.scrollIntoView();
  }
  loader.classList.add('is-done');

  storyApi.intro?.();}
boot();
