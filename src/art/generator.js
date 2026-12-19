// Scene 4 overlay for the generator photo: Gen Innovations branding on the
// canopy door, a golden light sweep and two counter-rotating energy rings.
import layout from '../data/layout.json';

export const GEN = layout.install;

const ring = (cls, r, sy, width, dash) => `
  <g transform="translate(${GEN.ringCenter[0]} ${GEN.ringCenter[1]}) scale(1 ${sy})">
    <g class="${cls}">
      <circle r="${r}" fill="none" stroke="#FFC928" stroke-width="${width * 5}" opacity=".2" filter="url(#gnGlow)"/>
      <circle r="${r}" fill="none" stroke="#FFD95A" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round"/>
      <path d="M${r} -40 L${r + 34} 0 L${r - 34} 0 Z" transform="rotate(90 ${r} 0)" fill="#FFC928"/>
      <path d="M${-r} 40 L${-r - 34} 0 L${-r + 34} 0 Z" transform="rotate(90 ${-r} 0)" fill="#FFC928"/>
    </g>
  </g>`;

export function installOverlaySVG() {
  const [lx, ly] = GEN.logo;
  return `
<svg class="slice-svg gn-overlay" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <filter id="gnGlow" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="8"/></filter>
    <linearGradient id="gnSweep" x1="0" x2="1">
      <stop offset="0" stop-color="#FFE7A0" stop-opacity="0"/><stop offset=".5" stop-color="#FFE7A0" stop-opacity=".55"/><stop offset="1" stop-color="#FFE7A0" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="gnCanopy"><rect x="1126" y="118" width="800" height="842"/></clipPath>
  </defs>
  <!-- branding on the generator skid base -->
  <g class="gn-brand" transform="translate(${lx} ${ly}) scale(.62)">
    <g transform="translate(-118 0) scale(3.1)">
      <path d="M0 -14 A14 14 0 1 0 6 13" fill="none" stroke="#FFC928" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M7 -18 L-4 3 L3 3 L-1 18 L10 -3 L3 -3 Z" fill="#FFC928"/>
    </g>
    <text x="-58" y="-6" font-size="46" font-weight="800" fill="#FFC928" letter-spacing="3">GEN</text>
    <text x="-58" y="34" font-size="31" font-weight="800" fill="#FFC928" letter-spacing="1.5">INNOVATIONS</text>
    <rect x="-160" y="62" width="320" height="10" fill="#FFC928"/>
  </g>
  <!-- light sweep across the canopy, tied to scroll -->
  <g clip-path="url(#gnCanopy)"><rect class="gn-sweep" x="-260" y="80" width="260" height="920" fill="url(#gnSweep)" transform="skewX(-14)" style="mix-blend-mode:screen"/></g>
  <g class="gn-rings">${ring('ring-a', 480, 0.2, 4, '60 26')}${ring('ring-b', 570, 0.25, 2.6, '8 18')}</g>
</svg>`;
}
