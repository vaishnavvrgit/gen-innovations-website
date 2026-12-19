// Shared helpers for the scroll story.
import { gsap } from 'gsap';
import layout from '../data/layout.json';

export const DESIGN = layout.design; // 1920 x 1080 art space

/** Map a design-space point (painted plates) to px inside `el`, matching object-fit: cover. */
export function coverPoint(el, x, y) {
  const w = el.clientWidth, h = el.clientHeight;
  const s = Math.max(w / DESIGN.width, h / DESIGN.height);
  return [w / 2 + (x - DESIGN.width / 2) * s, h / 2 + (y - DESIGN.height / 2) * s];
}

/** Point inside an SVG figure (own viewBox) to px relative to `container`. Ignores transforms. */
export function figurePoint(figure, container, vbW, vbH, x, y) {
  const fl = figure.offsetLeft, ft = figure.offsetTop;
  const fw = figure.offsetWidth, fh = figure.offsetHeight;
  // figure may be centred with translateX(50%) on mobile: measure via rects instead
  const fr = figure.getBoundingClientRect(), cr = container.getBoundingClientRect();
  const sx = cr.width / container.offsetWidth || 1;
  const left = (fr.left - cr.left) / sx, top = (fr.top - cr.top) / sx;
  const w = fr.width / sx, h = fr.height / sx;
  const s = Math.min(w / vbW, h / vbH);
  const ox = (w - vbW * s) / 2, oy = (h - vbH * s) / 2;
  return [left + ox + x * s, top + oy + y * s, fl + ft + fw + fh];
}

/** Copy reveal: eyebrow, title lines, lede and extras rise in. */
export function copyIn(tl, scene, at) {
  const parts = scene.querySelectorAll('.scene__copy > .eyebrow, .scene__copy .title .line, .scene__copy > .lede, .scene__copy > .btn');
  tl.fromTo(parts, { autoAlpha: 0, y: 46, filter: 'blur(6px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.42, stagger: 0.06, ease: 'power3.out' }, at);
}

export function copyOut(tl, scene, at) {
  const parts = scene.querySelectorAll('.scene__copy > *, .scene__copy .title .line');
  tl.to(scene.querySelector('.scene__copy'), { autoAlpha: 0, y: -40, duration: 0.36, ease: 'power2.in' }, at);
  return parts;
}

/** deterministic pseudo random in [0,1) */
export const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export { gsap };
