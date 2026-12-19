// Scene 3 artwork: two branded delivery trucks seen from above, travelling
// along the village road painted into delivery-road.webp. The road path comes
// from src/data/layout.json so the trucks sit exactly on the painted road.
import layout from '../data/layout.json';

export function roadPathD() {
  const P = layout.delivery.road.points;
  let d = `M${P[0][0]} ${P[0][1]}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

const truck = (id) => `
  <g class="truck" id="${id}">
    <!-- headlight beams -->
    <path class="beam" d="M118 -34 L420 -110 L420 110 L118 34 Z" fill="url(#dlBeam)"/>
    <!-- shadow -->
    <rect x="-118" y="-38" width="246" height="92" rx="12" fill="#000" opacity=".45" filter="url(#dlSoft)"/>
    <!-- wheels -->
    ${[-86, -52, 70].map((x) => `
      <g class="wheel" transform="translate(${x} 0)">
        <rect x="-15" y="-49" width="30" height="12" rx="4" fill="#111"/>
        <rect x="-15" y="37" width="30" height="12" rx="4" fill="#111"/>
        <path class="tread" d="M-15 -43 H15 M-15 43 H15" stroke="#555" stroke-width="10" stroke-dasharray="3 5"/>
      </g>`).join('')}
    <!-- container -->
    <rect x="-116" y="-42" width="168" height="84" rx="5" fill="#eef1f5"/>
    <rect x="-116" y="-42" width="168" height="84" rx="5" fill="url(#dlRoof)"/>
    <rect x="-116" y="-42" width="168" height="12" fill="#0B2D55"/>
    <rect x="-116" y="30" width="168" height="12" fill="#0B2D55"/>
    <rect x="-116" y="-30" width="168" height="4" fill="#FFC928"/>
    <rect x="-116" y="26" width="168" height="4" fill="#FFC928"/>
    <g transform="translate(-86 0) scale(.9)">
      <path d="M0 -14 A14 14 0 1 0 6 13" fill="none" stroke="#061A36" stroke-width="4" stroke-linecap="round"/>
      <path d="M7 -18 L-4 3 L3 3 L-1 18 L10 -3 L3 -3 Z" fill="#061A36"/>
    </g>
    <text x="-62" y="-3" class="truck-text" font-size="15" font-weight="800" fill="#061A36" letter-spacing="1">GEN</text>
    <text x="-62" y="14" class="truck-text" font-size="12.5" font-weight="800" fill="#061A36" letter-spacing=".5">INNOVATIONS</text>
    <!-- cab -->
    <path d="M58 -38 H104 Q126 -38 126 -20 V20 Q126 38 104 38 H58 Z" fill="#f7f8fa"/>
    <path d="M98 -32 Q118 -30 118 -16 V16 Q118 30 98 32 Z" fill="#1b2a3f"/>
    <rect x="62" y="-34" width="30" height="68" rx="4" fill="#dfe4ea"/>
    <rect x="70" y="-44" width="10" height="6" rx="2" fill="#222"/>
    <rect x="70" y="38" width="10" height="6" rx="2" fill="#222"/>
    <circle cx="124" cy="-28" r="4.5" fill="#fff6d0"/>
    <circle cx="124" cy="28" r="4.5" fill="#fff6d0"/>
    <!-- tail lights -->
    <rect x="-119" y="-36" width="4" height="10" fill="#ff3b30"/>
    <rect x="-119" y="26" width="4" height="10" fill="#ff3b30"/>
  </g>`;

export function deliverySVG() {
  return `
<svg class="dl-svg slice-svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="dlBeam" x1="0" x2="1">
      <stop offset="0" stop-color="#fff3c4" stop-opacity=".55"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="dlRoof" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".12"/>
    </linearGradient>
    <filter id="dlSoft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="10"/></filter>
    <filter id="dlGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
  </defs>
  <path class="dl-road" d="${roadPathD()}" fill="none" stroke="none"/>
  <!-- golden energy trail along the road -->
  <path class="dl-trail-glow" d="${roadPathD()}" fill="none" stroke="#FFC928" stroke-width="18" stroke-linecap="round" opacity=".5" filter="url(#dlGlow)"/>
  <path class="dl-trail" d="${roadPathD()}" fill="none" stroke="#FFE28A" stroke-width="4" stroke-linecap="round"/>
  <path class="dl-chevrons" d="${roadPathD()}" fill="none" stroke="#FFC928" stroke-width="6" stroke-dasharray="2 34" stroke-linecap="round" opacity=".7"/>
  ${truck('truckB')}
  ${truck('truckA')}
</svg>`;
}
