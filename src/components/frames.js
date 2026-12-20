// Image-sequence "video" player. A clip is a folder of numbered WebP frames that
// is drawn on a canvas, so the scroll can scrub it forwards and backwards
// frame-perfectly (a <video> element stutters when seeked in reverse).
const BASE = import.meta.env.BASE_URL;

export const POWER = { name: 'power', count: 36 };

const pick = () => (Math.min(window.innerWidth, 1600) * Math.min(window.devicePixelRatio || 1, 2) > 1300 ? 'lg' : 'sm');
const cache = new Map();

/** Image objects for every frame of a clip (created once, shared by every player). */
export function clipFrames(clip) {
  if (!cache.has(clip.name)) {
    const size = pick();
    cache.set(clip.name, Array.from({ length: clip.count }, (_, i) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = `${BASE}frames/${clip.name}/${size}/${String(i).padStart(2, '0')}.webp`;
      return img;
    }));
  }
  return cache.get(clip.name);
}

/** Draws clip frames into a canvas with object-fit: cover. */
export function framePlayer(canvas, clip) {
  const frames = clipFrames(clip);
  const ctx = canvas.getContext('2d');
  let current = -1, p = 0;

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.offsetWidth * dpr), h = Math.round(canvas.offsetHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    current = -1;
    draw(p);
  }
  /** @param {number} progress 0 = first frame, 1 = last frame */
  function draw(progress) {
    p = Math.max(0, Math.min(1, progress));
    const i = Math.round(p * (frames.length - 1));
    const img = frames[i];
    if (i === current || !img.complete || !img.naturalWidth || !canvas.width) return;
    current = i;
    const s = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  }
  window.addEventListener('resize', size);
  requestAnimationFrame(size);
  return { draw, size, get progress() { return p; } };
}
