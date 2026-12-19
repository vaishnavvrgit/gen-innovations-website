// Overlays drawn in the pixel space of the client's reference shots
// (delivery-band.webp and install-band.webp, built by scripts/build_reference_plates.py).
import ref from '../data/reference.json';

export const DL = ref.delivery;
export const IN = ref.install;

const box = (b) => `x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}"`;

/** Golden trail along the road, from the depot behind the trucks to the front of the shot. */
export const DL_ROAD = 'M1080 283 C 950 292, 820 304, 700 316 S 420 336, 260 344 S 60 356, -40 362';

export function deliveryBandSVG() {
  const [W, H] = DL.band;
  const a = DL.trucks['truck-a'], b = DL.trucks['truck-b'];
  return `
<svg class="band-svg dl-band" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <filter id="dlGlow" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="6"/></filter>
    <radialGradient id="dlLamp"><stop offset="0" stop-color="#FFF6D8" stop-opacity=".95"/><stop offset=".35" stop-color="#FFD95A" stop-opacity=".45"/><stop offset="1" stop-color="#FFC928" stop-opacity="0"/></radialGradient>
  </defs>
  <g class="dl-trailwrap" style="mix-blend-mode:screen">
    <path class="dl-trail-glow" d="${DL_ROAD}" fill="none" stroke="#FFC928" stroke-width="16" stroke-linecap="round" opacity=".55" filter="url(#dlGlow)"/>
    <path class="dl-trail" d="${DL_ROAD}" fill="none" stroke="#FFE38A" stroke-width="3.2" stroke-linecap="round"/>
    <path class="dl-chevrons" d="${DL_ROAD}" fill="none" stroke="#FFF3C4" stroke-width="2.4" stroke-dasharray="2 34" stroke-linecap="round" opacity=".9"/>
  </g>
  <g class="dl-truck" id="dlTruckB">
    <image href="${import.meta.env.BASE_URL}images/truck-b.png" ${box(b)} preserveAspectRatio="none"/>
    <g class="dl-lamps" style="mix-blend-mode:screen">
      <circle cx="${b[0] + 13}" cy="${b[1] + 122}" r="24" fill="url(#dlLamp)"/>
      <circle cx="${b[0] + 99}" cy="${b[1] + 122}" r="24" fill="url(#dlLamp)"/>
    </g>
  </g>
  <g class="dl-truck" id="dlTruckA">
    <image href="${import.meta.env.BASE_URL}images/truck-a.png" ${box(a)} preserveAspectRatio="none"/>
    <g class="dl-lamps" style="mix-blend-mode:screen">
      <circle cx="${a[0] + 19}" cy="${a[1] + 238}" r="44" fill="url(#dlLamp)"/>
      <circle cx="${a[0] + 189}" cy="${a[1] + 238}" r="44" fill="url(#dlLamp)"/>
    </g>
  </g>
</svg>`;
}

/** An open-ended spanner, drawn with its jaw on the origin and the handle pointing along +x. */
const SPANNER = `
  <g class="in-spanner-shape">
    <path d="M-15 -11 A17 17 0 1 1 -15 11 L-6 6 L-6 -6 Z" fill="#C9D2DE" stroke="#0B2D55" stroke-width="1.6"/>
    <rect x="10" y="-5.5" width="68" height="11" rx="5" fill="#AEB9C8" stroke="#0B2D55" stroke-width="1.6"/>
    <rect x="16" y="-2" width="50" height="3" rx="1.5" fill="#FFFFFF" opacity=".55"/>
    <circle cx="70" cy="0" r="3" fill="#0B2D55"/>
  </g>`;

const ring = (cls, r, sy, width, dash) => `
  <g transform="translate(${IN.ring[0]} ${IN.ring[1]}) scale(1 ${sy})">
    <g class="${cls}">
      <circle r="${r}" fill="none" stroke="#FFC928" stroke-width="${width * 5}" opacity=".18" filter="url(#inGlow)"/>
      <circle r="${r}" fill="none" stroke="#FFD95A" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round"/>
      <path d="M${r} -30 L${r + 26} 0 L${r - 26} 0 Z" transform="rotate(90 ${r} 0)" fill="#FFC928"/>
      <path d="M${-r} 30 L${-r - 26} 0 L${-r + 26} 0 Z" transform="rotate(90 ${-r} 0)" fill="#FFC928"/>
    </g>
  </g>`;

export function installBandSVG() {
  const [W, H] = IN.band;
  const [wx, wy] = IN.wrench;
  return `
<svg class="band-svg in-band" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <filter id="inGlow" x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="5"/></filter>
    <linearGradient id="inSweep" x1="0" x2="1">
      <stop offset="0" stop-color="#FFE7A0" stop-opacity="0"/><stop offset=".5" stop-color="#FFE7A0" stop-opacity=".42"/><stop offset="1" stop-color="#FFE7A0" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="inCanopy"><path d="M218 104 L440 72 L860 84 L968 112 L968 398 L218 398 Z"/></clipPath>
  </defs>
  <!-- light sweep across the generator canopy, tied to scroll -->
  <g clip-path="url(#inCanopy)" style="mix-blend-mode:screen"><rect class="in-sweep" x="-200" y="40" width="200" height="400" fill="url(#inSweep)" transform="skewX(-14)"/></g>
  <g class="in-rings" style="mix-blend-mode:screen">${ring('ring-a', 520, 0.12, 2.6, '40 18')}${ring('ring-b', 600, 0.15, 1.8, '6 14')}</g>
  <!-- the kneeling technician tightens a bolt: the spanner turns with the scroll -->
  <g transform="translate(${wx} ${wy})">
    <g class="in-torque" style="mix-blend-mode:screen" opacity="0">
      <path d="M -26 -14 A 30 30 0 0 1 22 -20" fill="none" stroke="#FFC928" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M22 -20 l-9 -2 l5 8 z" fill="#FFC928"/>
      <circle r="9" fill="#FFC928" opacity=".35" filter="url(#inGlow)"/>
    </g>
    <g class="in-spanner">${SPANNER}</g>
  </g>
</svg>`;
}
