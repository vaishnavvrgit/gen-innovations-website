// Scene 2 overlay: golden energy pulse around the handshake in the photo.
// Drawn in the photo's 1920 x 1080 design space (preserveAspectRatio slice
// matches the photo's object-fit: cover), so it stays locked to the hands.
import layout from '../data/layout.json';

export const HAND = layout.handshake.hand;

export function handshakeOverlaySVG() {
  const [x, y] = HAND;
  return `
<svg class="slice-svg hs-overlay" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <filter id="hsSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter>
    <filter id="hsGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
  </defs>
  <g class="hs-pulse" transform="translate(${x} ${y})">
    <circle class="hs-core" r="90" fill="#FFC928" opacity=".18" filter="url(#hsSoft)"/>
    <circle class="hs-ring" r="60" fill="none" stroke="#FFC928" stroke-width="3"/>
    <circle class="hs-ring" r="90" fill="none" stroke="#FFC928" stroke-width="2.4"/>
    <circle class="hs-ring" r="120" fill="none" stroke="#FFC928" stroke-width="1.8"/>
    <circle r="74" fill="none" stroke="#FFE28A" stroke-width="6" opacity=".35" filter="url(#hsGlow)" stroke-dasharray="40 30"/>
  </g>
</svg>`;
}
