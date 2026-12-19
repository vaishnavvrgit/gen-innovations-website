// Preloads and decodes every scene image before the story starts (no flicker on first scroll).
export async function preloadImages(imgs, onProgress) {
  let done = 0;
  const total = imgs.length;
  const one = (img) =>
    new Promise((resolve) => {
      const finish = () => { done++; onProgress?.(done / total); resolve(); };
      if (img.complete && img.naturalWidth) return img.decode ? img.decode().then(finish, finish) : finish();
      img.loading = 'eager';
      img.addEventListener('load', () => (img.decode ? img.decode().then(finish, finish) : finish()), { once: true });
      img.addEventListener('error', finish, { once: true });
    });
  const timeout = new Promise((r) => setTimeout(r, 8000));
  await Promise.race([Promise.all(imgs.map(one)), timeout]);
}
