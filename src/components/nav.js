// Fixed navigation: solid on scroll, mobile toggle, smooth anchor scrolling, active link.
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function nav() {
  const header = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const links = [...header.querySelectorAll('.nav__menu a[href^="#"]')].filter((a) => !a.classList.contains('nav__cta-mobile'));

  const setOpen = (open) => {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));
  window.addEventListener('keydown', (e) => e.key === 'Escape' && setOpen(false));

  const onScroll = () => header.classList.toggle('is-solid', window.scrollY > 30);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id === '#' || a.hasAttribute('data-goto')) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      setOpen(false);
      const top = id === '#home' ? 0 : target.getBoundingClientRect().top + window.scrollY - (id === '#enquire' ? 0 : 0);
      window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
    });
  });

  // highlight the section in view
  const setActive = (id) => links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === id));
  links.forEach((l) => {
    const el = document.querySelector(l.getAttribute('href'));
    if (!el) return;
    ScrollTrigger.create({ trigger: el, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => s.isActive && setActive(l.getAttribute('href')) });
  });
}
