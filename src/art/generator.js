// Scene 4 artwork: commercial standby diesel generator, two technicians and the
// two counter-rotating energy rings (viewBox 0 0 1200 800).

export const GEN = { ringCenter: [650, 640], spark: [896, 468] };

const ring = (cls, r, sy, width, dash) => `
  <g transform="translate(${GEN.ringCenter[0]} ${GEN.ringCenter[1]}) scale(1 ${sy})">
    <g class="${cls}">
      <circle r="${r}" fill="none" stroke="#FFC928" stroke-width="${width * 4}" opacity=".18" filter="url(#gnGlow)"/>
      <circle r="${r}" fill="none" stroke="#FFD95A" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round"/>
      <path d="M${r} -38 L${r + 30} 0 L${r - 30} 0 Z" transform="rotate(90 ${r} 0)" fill="#FFC928"/>
      <path d="M${-r} 38 L${-r - 30} 0 L${-r + 30} 0 Z" transform="rotate(90 ${-r} 0)" fill="#FFC928"/>
    </g>
  </g>`;

export function generatorSVG() {
  const louvers = Array.from({ length: 9 }, (_, i) => `<rect x="360" y="${338 + i * 22}" width="150" height="9" rx="3" fill="#9aa3ad"/>`).join('');
  const sideLouvers = Array.from({ length: 7 }, (_, i) => `<path d="M884 ${330 + i * 30} L976 ${292 + i * 30} L976 ${300 + i * 30} L884 ${338 + i * 30} Z" fill="#8f98a3"/>`).join('');
  return `
<svg class="gn-svg" viewBox="0 0 1200 800" aria-hidden="true">
  <defs>
    <linearGradient id="gnFront" x1="0" x2="1"><stop offset="0" stop-color="#dfe4ea"/><stop offset=".6" stop-color="#f4f6f9"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
    <linearGradient id="gnSide" x1="0" x2="1"><stop offset="0" stop-color="#aeb6c0"/><stop offset="1" stop-color="#c9d0d8"/></linearGradient>
    <linearGradient id="gnTop" y1="0" y2="1" x1="0" x2="0"><stop offset="0" stop-color="#f2f4f7"/><stop offset="1" stop-color="#d4dae1"/></linearGradient>
    <linearGradient id="gnNavy" x1="0" x2="1"><stop offset="0" stop-color="#061A36"/><stop offset="1" stop-color="#0f3a6c"/></linearGradient>
    <filter id="gnGlow" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="gnSoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter>
  </defs>

  <!-- back halves of the rings (behind the generator) -->
  <g class="gn-rings-back">
    <g clip-path="url(#gnBackClip)">${ring('ring-a', 470, 0.24, 4, '60 26')}${ring('ring-b', 545, 0.28, 2.5, '8 18')}</g>
  </g>

  <!-- crane cable -->
  <g class="gn-cable">
    <line x1="662" y1="-400" x2="662" y2="236" stroke="#1a222d" stroke-width="5"/>
    <path d="M662 236 L560 262 M662 236 L770 262" stroke="#1a222d" stroke-width="4"/>
    <path d="M652 222 h20 v16 h-20z" fill="#FFC928"/>
  </g>

  <g class="gn-unit">
    <ellipse class="gn-shadow" cx="660" cy="650" rx="400" ry="46" fill="#000" opacity=".6" filter="url(#gnSoft)"/>
    <!-- skid base -->
    <path d="M318 616 H882 L1000 560 V586 L882 646 H318 Z" fill="#20262e"/>
    <!-- top / side / front -->
    <path d="M330 300 L450 250 H990 L870 300 Z" fill="url(#gnTop)"/>
    <path d="M870 300 L990 250 V560 L870 620 Z" fill="url(#gnSide)"/>
    ${sideLouvers}
    <rect x="330" y="300" width="540" height="320" fill="url(#gnFront)"/>
    <rect x="330" y="300" width="540" height="10" fill="#c5ccd5"/>
    <!-- navy brand band -->
    <rect x="330" y="560" width="540" height="60" fill="url(#gnNavy)"/>
    <rect x="330" y="556" width="540" height="5" fill="#FFC928"/>
    <path d="M870 590 L990 530 V560 L870 620 Z" fill="#061A36"/>
    ${louvers}
    <!-- logo -->
    <g transform="translate(560 410) scale(2.2)">
      <path d="M0 -14 A14 14 0 1 0 6 13" fill="none" stroke="#061A36" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M7 -18 L-4 3 L3 3 L-1 18 L10 -3 L3 -3 Z" fill="#061A36"/>
    </g>
    <text x="608" y="404" font-size="34" font-weight="800" fill="#061A36" letter-spacing="2">GEN</text>
    <text x="608" y="438" font-size="26" font-weight="800" fill="#061A36" letter-spacing="1">INNOVATIONS</text>
    <text x="352" y="598" font-size="16" font-weight="700" fill="#FFC928" letter-spacing="3">STANDBY POWER · 250 kVA</text>
    <!-- control door -->
    <rect x="740" y="470" width="110" height="78" rx="4" fill="#e9edf1" stroke="#b9c1ca" stroke-width="2"/>
    <rect class="gn-display" x="756" y="482" width="52" height="22" rx="3" fill="#0b1a2c"/>
    <rect class="gn-display-on" x="756" y="482" width="52" height="22" rx="3" fill="#FFC928" opacity="0"/>
    <circle cx="828" cy="493" r="7" fill="#2b3644"/>
    <circle class="gn-led" cx="828" cy="493" r="5" fill="#36d27a" opacity="0"/>
    <rect x="756" y="514" width="78" height="6" rx="2" fill="#b9c1ca"/>
    <!-- exhaust -->
    <rect x="780" y="196" width="26" height="74" rx="4" fill="#59616b"/>
    <ellipse cx="793" cy="196" rx="14" ry="5" fill="#2b3036"/>
  </g>

  <!-- technician 1: kneeling at the base with a wrench -->
  <g class="tech tech-1">
    <ellipse cx="290" cy="664" rx="90" ry="14" fill="#000" opacity=".45" filter="url(#gnSoft)"/>
    <path d="M230 660 L250 580 L300 584 L320 640 L360 640 L360 662 Z" fill="#0B2D55"/>
    <path d="M246 590 C238 540 252 492 286 482 C312 476 330 500 330 540 L318 596 Z" fill="#0c2f5e"/>
    <rect x="250" y="540" width="76" height="8" fill="#FFC928" opacity=".9" transform="rotate(-6 288 544)"/>
    <path d="M318 520 L366 560 L380 552" fill="none" stroke="#0c2f5e" stroke-width="24" stroke-linecap="round"/>
    <circle cx="384" cy="552" r="11" fill="#9a6644"/>
    <path d="M388 548 L420 524" stroke="#8b939c" stroke-width="8" stroke-linecap="round"/>
    <circle cx="292" cy="458" r="28" fill="#9a6644"/>
    <path d="M260 454 C258 420 326 418 326 454 Z" fill="#FFC928"/>
    <rect x="254" y="450" width="80" height="8" rx="4" fill="#e6ad12"/>
  </g>

  <!-- technician 2: standing at the control panel -->
  <g class="tech tech-2">
    <ellipse cx="960" cy="676" rx="70" ry="12" fill="#000" opacity=".45" filter="url(#gnSoft)"/>
    <path d="M930 670 L938 560 H990 L998 670 H972 L964 590 L956 670 Z" fill="#0B2D55"/>
    <path d="M926 566 C918 480 934 420 964 410 C990 404 1010 424 1010 470 L1004 566 Z" fill="#0c2f5e"/>
    <rect x="926" y="500" width="80" height="8" fill="#FFC928" opacity=".9"/>
    <path d="M936 450 C910 470 900 470 ${GEN.spark[0] + 4} ${GEN.spark[1] + 6}" fill="none" stroke="#0c2f5e" stroke-width="22" stroke-linecap="round"/>
    <circle cx="${GEN.spark[0]}" cy="${GEN.spark[1]}" r="10" fill="#9a6644"/>
    <circle cx="966" cy="382" r="27" fill="#9a6644"/>
    <path d="M936 378 C934 344 998 342 998 378 Z" fill="#FFC928"/>
    <rect x="930" y="374" width="76" height="8" rx="4" fill="#e6ad12"/>
  </g>

  <!-- front halves of the rings (in front of the generator) -->
  <g class="gn-rings-front">
    <g clip-path="url(#gnFrontClip)">${ring('ring-a', 470, 0.24, 4, '60 26')}${ring('ring-b', 545, 0.28, 2.5, '8 18')}</g>
  </g>
  <defs>
    <clipPath id="gnFrontClip"><rect x="0" y="${GEN.ringCenter[1]}" width="1200" height="400"/></clipPath>
    <clipPath id="gnBackClip"><rect x="0" y="0" width="1200" height="${GEN.ringCenter[1]}"/></clipPath>
  </defs>
</svg>`;
}
