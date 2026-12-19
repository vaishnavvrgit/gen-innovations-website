// Scene 3 – Safe delivery: two trucks drive along the painted road to the village
import { gsap, copyIn, copyOut } from '../story/helpers.js';
import { deliverySVG } from '../art/delivery.js';

export function delivery(scene) {
  const media = scene.querySelector('.scene__media');
  const layer = scene.querySelector('[data-art="delivery"]');
  layer.innerHTML = deliverySVG();
  const svg = layer.querySelector('svg');
  const road = svg.querySelector('.dl-road');
  const L = road.getTotalLength();
  const trucks = [svg.querySelector('#truckA'), svg.querySelector('#truckB')];
  const treads = [...svg.querySelectorAll('.tread')];
  const trail = svg.querySelector('.dl-trail');
  const glow = svg.querySelector('.dl-trail-glow');
  const chev = svg.querySelector('.dl-chevrons');
  [trail, glow].forEach((p) => { p.style.strokeDasharray = `${L} ${L}`; });

  const place = (g, frac) => {
    const d = Math.max(0, Math.min(L, frac * L));
    const p = road.getPointAtLength(d);
    const q = road.getPointAtLength(Math.min(L, d + 2));
    const a = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
    g.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${a}) scale(1.05)`);
  };

  // On portrait screens the plate is wider than the viewport, so the camera
  // pans sideways to follow the lead truck.
  const portrait = window.matchMedia('(max-aspect-ratio: 4/5), (max-width: 640px)');
  function track(lead) {
    if (!portrait.matches) { gsap.set(media, { x: 0 }); return; }
    const vw = scene.clientWidth, mw = media.offsetWidth;
    const p = road.getPointAtLength(Math.max(0, Math.min(L, lead * L)));
    const x = vw / 2 - (p.x / 1920) * mw;
    gsap.set(media, { x: Math.min(0, Math.max(vw - mw, x)) });
  }
  let lastV = 0;
  window.addEventListener('resize', () => render(lastV));

  /** v in [0,1] – trucks progress */
  function render(v) {
    lastV = v;
    const lead = 0.06 + v * 0.74;          // fraction of the road, slow and steady
    track(lead - 0.05);
    place(trucks[0], lead);
    place(trucks[1], lead - 0.12);
    const off = L * (1 - lead);
    trail.style.strokeDashoffset = off;
    glow.style.strokeDashoffset = off;
    chev.style.strokeDashoffset = -lead * L * 0.6;
    const roll = -lead * L * 0.9;          // wheel tread movement
    treads.forEach((t) => (t.style.strokeDashoffset = roll));
  }
  render(0);

  return {
    id: 3,
    render,
    build(tl, at) {
      tl.set(scene, { visibility: 'visible' }, at - 0.3);
      // diagonal wipe from the bottom (direction the trucks come from)
      tl.fromTo(scene,
        { clipPath: 'polygon(0% 120%, 100% 100%, 100% 100%, 0% 100%)' },
        { clipPath: 'polygon(0% -20%, 100% -40%, 100% 100%, 0% 100%)', duration: 0.7, ease: 'power2.inOut' }, at - 0.3);
      tl.fromTo(media, { scale: 1.16 }, { scale: 1, duration: 1.5, ease: 'power2.out' }, at - 0.3);
      const beat = { v: 0 };
      tl.fromTo(beat, { v: 0 }, { v: 1, duration: 1.9, ease: 'none', onUpdate: () => render(beat.v) }, at);
      copyIn(tl, scene, at + 0.15);
      copyOut(tl, scene, at + 1.55);
      tl.to(media, { scale: 1.14, duration: 0.7, ease: 'power1.in' }, at + 1.65);
    },
    rest() { render(0.55); },
  };
}
