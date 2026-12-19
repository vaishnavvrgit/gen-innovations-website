// Scene 3 – Safe delivery: the client's reference shot, with both branded trucks
// driving towards the camera as you scroll and a golden trail along the road.
import { copyIn, copyOut } from '../story/helpers.js';
import { deliveryBandSVG, DL } from '../art/reference.js';

export function delivery(scene) {
  const media = scene.querySelector('.scene__media');
  const band = scene.querySelector('.ref-band');
  band.insertAdjacentHTML('beforeend', deliveryBandSVG());
  const svg = band.querySelector('svg');
  const trail = svg.querySelector('.dl-trail');
  const glow = svg.querySelector('.dl-trail-glow');
  const chev = svg.querySelector('.dl-chevrons');
  const lamps = [...svg.querySelectorAll('.dl-lamps')];
  const L = trail.getTotalLength();
  [trail, glow].forEach((p) => { p.style.strokeDasharray = `${L} ${L}`; });

  // Each truck grows from its rear wheels: it drives forward and out of the frame
  // without ever uncovering the spot it was cut out from.
  const a = DL.trucks['truck-a'], b = DL.trucks['truck-b'];
  const trucks = [
    { g: svg.querySelector('#dlTruckA'), ax: a[0] + a[2] - 20, ay: a[1] + a[3] - 10, grow: 0.2 },
    { g: svg.querySelector('#dlTruckB'), ax: b[0] + b[2] - 8, ay: b[1] + b[3] - 6, grow: 0.26 },
  ];
  const place = ({ g, ax, ay }, s, dy) =>
    g.setAttribute('transform', `translate(${ax} ${ay + dy}) scale(${s}) translate(${-ax} ${-ay})`);

  /** v in [0,1] – how far the convoy has driven */
  function render(v) {
    const e = v * v * (3 - 2 * v);                         // smoothstep: pull away, cruise, settle
    trucks.forEach((t, i) => {
      const bob = Math.sin(v * Math.PI * (14 + i * 3)) * 0.8;  // engine judder on the road
      place(t, 1 + t.grow * e, bob);
    });
    const off = L * (1 - (0.12 + 0.88 * v));
    trail.style.strokeDashoffset = off;
    glow.style.strokeDashoffset = off;
    chev.style.strokeDashoffset = -v * 900;                // road markings rush towards the viewer
    lamps.forEach((l, i) => (l.style.opacity = 0.75 + 0.25 * Math.sin(v * 40 + i)));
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
      // the camera tracks back slowly with the convoy
      tl.fromTo(band, { scale: 1.06, xPercent: 2 }, { scale: 1, xPercent: -1, duration: 2, ease: 'none' }, at - 0.1);
      const beat = { v: 0 };
      tl.fromTo(beat, { v: 0 }, { v: 1, duration: 1.9, ease: 'none', onUpdate: () => render(beat.v) }, at);
      copyIn(tl, scene, at + 0.15);
      copyOut(tl, scene, at + 1.55);
      tl.to(media, { scale: 1.14, duration: 0.7, ease: 'power1.in' }, at + 1.65);
    },
    rest() { render(0.6); },
  };
}
