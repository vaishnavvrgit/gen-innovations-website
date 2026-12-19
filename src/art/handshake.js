// Scene 2 overlay: golden energy pulse around the dealers' handshake.
// Drawn in the dealer photo's own pixel space (828 x 1740) so it stays on the hands.
import layout from '../data/layout.json';

export const PHOTO = layout.handshake.photo;
export const HAND = layout.handshake.hand;

export function handshakeOverlaySVG() {
  const [x, y] = HAND;
  return `
<svg class="hs-overlay" viewBox="0 0 ${PHOTO[0]} ${PHOTO[1]}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <filter id="hsSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26"/></filter>
    <filter id="hsGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  </defs>
  <g class="hs-pulse" transform="translate(${x} ${y})">
    <circle class="hs-core" r="120" fill="#FFC928" opacity=".18" filter="url(#hsSoft)" style="mix-blend-mode:screen"/>
    <circle class="hs-ring" r="80" fill="none" stroke="#FFC928" stroke-width="5"/>
    <circle class="hs-ring" r="120" fill="none" stroke="#FFC928" stroke-width="4"/>
    <circle class="hs-ring" r="160" fill="none" stroke="#FFC928" stroke-width="3"/>
    <circle r="104" fill="none" stroke="#FFE28A" stroke-width="8" opacity=".35" filter="url(#hsGlow)" stroke-dasharray="54 40"/>
  </g>
</svg>`;
}
