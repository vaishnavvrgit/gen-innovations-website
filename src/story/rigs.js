// The two photographic "sets" the film passes through: the delivery road and the
// installation site. Each rig draws its overlays in the photo's own pixel space and
// exposes pure functions of scroll progress, so everything replays in reverse.
import { hash } from './helpers.js';
import { deliveryBandSVG, installBandSVG, DL, IN } from '../art/reference.js';

/** Delivery road: both trucks drive towards the camera, golden trail on the road. */
export function roadRig(band) {
  band.insertAdjacentHTML('beforeend', deliveryBandSVG());
  const svg = band.querySelector('svg');
  const trail = svg.querySelector('.dl-trail');
  const glow = svg.querySelector('.dl-trail-glow');
  const chev = svg.querySelector('.dl-chevrons');
  const lamps = [...svg.querySelectorAll('.dl-lamps')];
  const L = trail.getTotalLength();
  [trail, glow].forEach((p) => { p.style.strokeDasharray = `${L} ${L}`; });
  const a = DL.trucks['truck-a'], b = DL.trucks['truck-b'];
  // each truck grows from its rear wheels, so it never uncovers the spot it was cut from
  const trucks = [
    { g: svg.querySelector('#dlTruckA'), ax: a[0] + a[2] - 20, ay: a[1] + a[3] - 10, grow: 0.2 },
    { g: svg.querySelector('#dlTruckB'), ax: b[0] + b[2] - 8, ay: b[1] + b[3] - 6, grow: 0.26 },
  ];
  function render(v) {
    const e = v * v * (3 - 2 * v);
    trucks.forEach(({ g, ax, ay, grow }, i) => {
      const bob = Math.sin(v * Math.PI * (14 + i * 3)) * 0.8;
      g.setAttribute('transform', `translate(${ax} ${ay + bob}) scale(${1 + grow * e}) translate(${-ax} ${-ay})`);
    });
    const off = L * (1 - (0.12 + 0.88 * v));
    trail.style.strokeDashoffset = off;
    glow.style.strokeDashoffset = off;
    chev.style.strokeDashoffset = -v * 900;
    lamps.forEach((l, i) => (l.style.opacity = 0.75 + 0.25 * Math.sin(v * 40 + i)));
  }
  render(0);
  /** where the generator is loaded: the side of the lead truck's box, in band pixels */
  const cargo = { x: a[0] + 230, y: a[1] + 40, w: 300 };
  return { render, cargo, size: DL.band };
}

/** Cables from the generator's control panel to the site's distribution pole, in band pixels. */
const CABLES = [
  'M968 236 C 1040 236, 1080 300, 1160 300 S 1196 230, 1196 214',
  'M968 262 C 1050 270, 1100 340, 1172 340 S 1214 250, 1214 220',
  'M960 300 C 1010 360, 1060 420, 1150 430',
];

/** Installation site: spanner, sparks, rings, cables and the generator coming alive. */
export function siteRig(band) {
  const canvas = band.querySelector('.sparks');
  canvas.insertAdjacentHTML('beforebegin', installBandSVG());
  const svg = band.querySelector('svg');
  const [gx, gy, gw, gh] = IN.generator;
  svg.insertAdjacentHTML('afterbegin', `
    <defs>
      <radialGradient id="inPanel"><stop offset="0" stop-color="#FFF4C8" stop-opacity=".95"/><stop offset=".4" stop-color="#FFC928" stop-opacity=".5"/><stop offset="1" stop-color="#FFC928" stop-opacity="0"/></radialGradient>
    </defs>`);
  svg.insertAdjacentHTML('beforeend', `
    <g class="in-cables" fill="none" stroke-linecap="round">
      ${CABLES.map((d) => `<path d="${d}" pathLength="1" stroke="#0B2D55" stroke-width="7"/><path class="in-cable-live" d="${d}" pathLength="1" stroke="#FFC928" stroke-width="2.4"/>`).join('')}
    </g>
    <g class="in-live" style="mix-blend-mode:screen">
      <circle cx="915" cy="205" r="70" fill="url(#inPanel)"/>
      <path class="in-rim" pathLength="1" fill="none" stroke="#FFD95A" stroke-width="3" stroke-linejoin="round"
        d="M${gx + 3} ${gy + 15} L${gx + 203} ${gy + 3} L${gx + 363} ${gy + 6} L${gx + 658} ${gy + 8} L${gx + 670} ${gy + 27} L${gx + 758} ${gy + 47} L${gx + 760} ${gy + gh - 6} L${gx + 3} ${gy + gh - 4} Z"/>
    </g>`);
  const q = (s) => svg.querySelectorAll(s);
  const spanner = svg.querySelector('.in-spanner');
  const torque = svg.querySelector('.in-torque');
  const ctx = canvas.getContext('2d');
  let sparkT = 0;

  function turn(v) {
    const p = (v * 5) % 1;
    const swing = p < 0.7 ? p / 0.7 : 1 - (p - 0.7) / 0.3;
    spanner.setAttribute('transform', `rotate(${150 + swing * 70}) scale(.72)`);
    torque.setAttribute('opacity', v > 0 && v < 1 ? (p < 0.7 ? 0.9 : 0.25) : 0);
  }
  function sparks(t) {
    sparkT = t;
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    if (t <= 0 || t >= 1 || !w) return;
    const s = w / IN.band[0];
    const ox = IN.spark[0] * s, oy = IN.spark[1] * s;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 90; i++) {
      const a = (t - (0.05 + (i / 90) * 0.85)) / 0.1;
      if (a < 0 || a > 1) continue;
      const ang = -Math.PI * (0.1 + hash(i) * 0.8) + (hash(i + 9) - 0.5) * 0.6;
      const sp = (60 + hash(i + 3) * 120) * s;
      const px = (k) => ox + Math.cos(ang) * sp * k;
      const py = (k) => oy + Math.sin(ang) * sp * k + 150 * s * k * k;
      ctx.strokeStyle = `rgba(255, ${190 + hash(i + 5) * 60 | 0}, 90, ${1 - a})`;
      ctx.lineWidth = (0.8 + hash(i + 1) * 1.2) * s * 1.6;
      ctx.beginPath(); ctx.moveTo(px(Math.max(0, a - 0.12)), py(Math.max(0, a - 0.12))); ctx.lineTo(px(a), py(a)); ctx.stroke();
    }
    const r = 30 * s, g = ctx.createRadialGradient(ox, oy, 0, ox, oy, r);
    g.addColorStop(0, `rgba(255,240,190,${0.9 * (0.5 + 0.5 * Math.abs(Math.sin(t * 90)))})`); g.addColorStop(1, 'rgba(255,201,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.offsetWidth * dpr;
    canvas.height = canvas.offsetHeight * dpr;
    sparks(sparkT);
  }
  turn(0);
  window.addEventListener('resize', resize);
  requestAnimationFrame(resize);
  return { q, turn, sparks, size: IN.band, panel: [915, 205] };
}
