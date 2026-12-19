// Scene 2 artwork: customer + two Gen Innovations dealers (inline SVG).
// The clasped hands and both forearms are re-drawn every frame from the
// scroll position, so the handshake moves up and down with the scroll.

export const HANDSHAKE = {
  // design-space anchor points (viewBox 0 0 900 800)
  hand: [432, 470],
  custShoulder: [262, 392],
  dealShoulder: [588, 386],
};

const logo = (x, y, s = 1) => `
  <g transform="translate(${x} ${y}) scale(${s})" class="polo-logo">
    <path d="M0 -14 A14 14 0 1 0 6 13" fill="none" stroke="#FFC928" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M7 -18 L-4 3 L3 3 L-1 18 L10 -3 L3 -3 Z" fill="#FFC928"/>
  </g>`;

export function handshakeSVG() {
  return `
<svg class="hs-svg" viewBox="0 0 900 800" aria-hidden="true">
  <defs>
    <linearGradient id="hsSkinA" x1="0" x2="1"><stop offset="0" stop-color="#8a5a3c"/><stop offset="1" stop-color="#b57d55"/></linearGradient>
    <linearGradient id="hsSkinB" x1="0" x2="1"><stop offset="0" stop-color="#9a6644"/><stop offset="1" stop-color="#c48a5f"/></linearGradient>
    <linearGradient id="hsKurta" x1="0" x2="1"><stop offset="0" stop-color="#cfc6b4"/><stop offset=".6" stop-color="#efe8da"/><stop offset="1" stop-color="#fff8ea"/></linearGradient>
    <linearGradient id="hsShawl" x1="0" x2="1"><stop offset="0" stop-color="#7d5a35"/><stop offset="1" stop-color="#b58a56"/></linearGradient>
    <linearGradient id="hsPolo" x1="0" x2="1"><stop offset="0" stop-color="#071b3a"/><stop offset=".55" stop-color="#0c2f5e"/><stop offset="1" stop-color="#16407a"/></linearGradient>
    <linearGradient id="hsRim" x1="0" x2="1"><stop offset="0" stop-color="#FFC928" stop-opacity="0"/><stop offset="1" stop-color="#FFC928" stop-opacity=".55"/></linearGradient>
    <radialGradient id="hsPulse"><stop offset=".55" stop-color="#FFC928" stop-opacity="0"/><stop offset=".9" stop-color="#FFC928" stop-opacity=".55"/><stop offset="1" stop-color="#FFC928" stop-opacity="0"/></radialGradient>
    <filter id="hsGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="hsSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
  </defs>

  <!-- ground shadow -->
  <ellipse cx="450" cy="805" rx="420" ry="40" fill="#000" opacity=".45" filter="url(#hsSoft)"/>

  <!-- ===== Dealer 2 (standing beside, holding tablet) ===== -->
  <g class="hs-dealer2">
    <path d="M640 800 C640 600 660 470 700 438 C730 414 790 410 822 420 C864 436 884 520 890 800 Z" fill="url(#hsPolo)"/>
    <path d="M700 438 C730 414 790 410 822 420 L800 450 L724 452 Z" fill="#061A36"/>
    ${logo(748, 500, 1.1)}
    <rect x="732" y="350" width="40" height="70" rx="16" fill="url(#hsSkinB)"/>
    <ellipse cx="752" cy="318" rx="46" ry="56" fill="url(#hsSkinB)"/>
    <path d="M706 300 C706 250 800 246 800 300 C796 280 712 282 706 300 Z" fill="#14100e"/>
    <path d="M706 306 C700 262 742 248 770 254 C800 260 806 290 798 304 C790 284 740 272 706 306Z" fill="#1d1612"/>
    <ellipse cx="798" cy="322" rx="7" ry="13" fill="#9a6644"/>
    <path d="M708 312 L696 336 L710 340" fill="#b57d55"/>
    <path d="M718 300 q10 -6 22 -2" stroke="#1d1612" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="728" cy="312" rx="4" ry="3" fill="#1d1612"/>
    <path d="M712 350 q12 6 24 0" stroke="#6e4329" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M760 360 C790 360 800 340 800 320 L798 360 C790 372 770 374 760 360Z" fill="#7d5034" opacity=".35"/>
    <!-- arm + tablet -->
    <path d="M684 470 C660 540 666 600 700 640 L760 640" fill="none" stroke="#0c2f5e" stroke-width="48" stroke-linecap="round"/>
    <path d="M700 636 L770 640" stroke="url(#hsSkinB)" stroke-width="34" stroke-linecap="round"/>
    <rect x="722" y="580" width="118" height="84" rx="8" transform="rotate(-14 780 620)" fill="#9aa3b2"/>
    <rect x="728" y="586" width="106" height="72" rx="5" transform="rotate(-14 780 620)" fill="#1a2433"/>
    <path d="M826 430 C870 470 880 600 876 800" fill="none" stroke="url(#hsRim)" stroke-width="6" opacity=".8"/>
  </g>

  <!-- ===== Customer (elderly man, kurta + shawl) ===== -->
  <g class="hs-customer">
    <path d="M90 800 C80 600 110 470 170 430 C210 402 300 398 336 414 C370 432 400 520 404 800 Z" fill="url(#hsKurta)"/>
    <path d="M160 440 C200 420 250 420 280 432 L300 800 L230 800 C220 640 196 520 160 440 Z" fill="url(#hsShawl)" opacity=".95"/>
    <path d="M300 420 C330 470 340 600 336 800" fill="none" stroke="url(#hsShawl)" stroke-width="30" opacity=".9"/>
    <rect x="216" y="342" width="42" height="72" rx="16" fill="url(#hsSkinA)"/>
    <ellipse cx="238" cy="306" rx="48" ry="58" fill="url(#hsSkinA)"/>
    <path d="M190 300 C186 240 290 236 288 296 C278 266 206 262 190 300 Z" fill="#cfcac4"/>
    <path d="M196 290 C200 252 276 250 282 288 C270 270 210 268 196 290Z" fill="#e8e4de"/>
    <path d="M278 300 L292 324 L278 328" fill="#a06a47"/>
    <path d="M250 290 q10 -6 22 -1" stroke="#e8e4de" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="262" cy="302" rx="4" ry="3" fill="#2a1d14"/>
    <path d="M254 334 C264 328 280 330 288 338 C278 344 262 344 254 334Z" fill="#e8e4de"/>
    <path d="M200 330 C200 360 220 372 238 368 L240 380 C214 382 196 362 196 330Z" fill="#5e3a24" opacity=".35"/>
    <ellipse cx="194" cy="312" rx="7" ry="13" fill="#7d5034"/>
  </g>

  <!-- ===== Dealer 1 (handshake) ===== -->
  <g class="hs-dealer1">
    <path d="M470 800 C462 600 488 470 534 432 C566 404 640 400 672 414 C708 432 730 520 734 800 Z" fill="url(#hsPolo)"/>
    <path d="M534 432 C566 404 640 400 672 414 L650 446 L560 448 Z" fill="#061A36"/>
    ${logo(632, 496, 1.15)}
    <rect x="580" y="340" width="42" height="74" rx="16" fill="url(#hsSkinB)"/>
    <ellipse cx="600" cy="304" rx="48" ry="58" fill="url(#hsSkinB)"/>
    <path d="M552 290 C548 232 652 228 650 288 C640 260 562 262 552 290 Z" fill="#14100e"/>
    <path d="M554 298 C546 250 590 236 622 242 C652 250 656 280 648 294 C636 272 584 262 554 298Z" fill="#1d1612"/>
    <ellipse cx="646" cy="310" rx="7" ry="13" fill="#9a6644"/>
    <path d="M556 296 L542 322 L556 326" fill="#b57d55"/>
    <path d="M564 286 q10 -6 22 -2" stroke="#1d1612" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="574" cy="298" rx="4" ry="3" fill="#1d1612"/>
    <path d="M560 338 q12 6 24 0" stroke="#6e4329" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M676 424 C716 470 730 600 728 800" fill="none" stroke="url(#hsRim)" stroke-width="6" opacity=".8"/>
  </g>

  <!-- energy pulse around the handshake (radii driven by scroll) -->
  <g class="hs-pulse" transform="translate(${HANDSHAKE.hand[0]} ${HANDSHAKE.hand[1]})">
    <circle class="hs-ring" r="60" fill="none" stroke="#FFC928" stroke-width="3"/>
    <circle class="hs-ring" r="90" fill="none" stroke="#FFC928" stroke-width="2"/>
    <circle class="hs-ring" r="120" fill="none" stroke="#FFC928" stroke-width="1.5"/>
    <circle class="hs-core" r="70" fill="#FFC928" opacity=".22" filter="url(#hsSoft)"/>
  </g>

  <!-- arms (paths updated from JS) -->
  <path class="hs-arm-cust" fill="none" stroke="url(#hsKurta)" stroke-width="50" stroke-linecap="round" stroke-linejoin="round"/>
  <path class="hs-fore-cust" fill="none" stroke="url(#hsSkinA)" stroke-width="30" stroke-linecap="round"/>
  <path class="hs-arm-deal" fill="none" stroke="url(#hsPolo)" stroke-width="50" stroke-linecap="round" stroke-linejoin="round"/>
  <path class="hs-fore-deal" fill="none" stroke="url(#hsSkinB)" stroke-width="30" stroke-linecap="round"/>
  <g class="hs-hands">
    <ellipse cx="-14" cy="2" rx="34" ry="24" fill="#a06a47"/>
    <ellipse cx="14" cy="-4" rx="34" ry="22" fill="#b98059"/>
    <path d="M-6 -22 C10 -30 30 -24 40 -12" fill="none" stroke="#8c5a3a" stroke-width="5" stroke-linecap="round"/>
    <path d="M-30 14 C-14 24 6 22 18 14" fill="none" stroke="#7d5034" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="58" ry="42" fill="none" stroke="#FFC928" stroke-width="2" opacity=".35" filter="url(#hsGlow)"/>
  </g>
</svg>`;
}

/** Re-draws arms + hands for a vertical offset `dy` (design px). */
export function poseHandshake(svg, dy) {
  const [hx, hy0] = HANDSHAKE.hand;
  const hy = hy0 + dy;
  const [cx, cy] = HANDSHAKE.custShoulder;
  const [dx, dyS] = HANDSHAKE.dealShoulder;
  const ceX = 300, ceY = 560 + dy * 0.45; // customer elbow
  const deX = 560, deY = 556 + dy * 0.45; // dealer elbow
  svg.querySelector('.hs-arm-cust').setAttribute('d', `M${cx} ${cy} Q${cx + 6} ${ceY - 60} ${ceX} ${ceY}`);
  svg.querySelector('.hs-fore-cust').setAttribute('d', `M${ceX} ${ceY} Q${(ceX + hx) / 2} ${ceY - 10} ${hx - 28} ${hy + 4}`);
  svg.querySelector('.hs-arm-deal').setAttribute('d', `M${dx} ${dyS} Q${dx - 4} ${deY - 60} ${deX} ${deY}`);
  svg.querySelector('.hs-fore-deal').setAttribute('d', `M${deX} ${deY} Q${(deX + hx) / 2} ${deY - 14} ${hx + 26} ${hy - 2}`);
  svg.querySelector('.hs-hands').setAttribute('transform', `translate(${hx} ${hy}) rotate(${dy * 0.25})`);
}
