// Small glowing progress indicators for the current story stage.
export function stages(list) {
  const items = [...list.querySelectorAll('li')];
  let current = -1;
  return {
    update(time) {
      const idx = Math.max(0, Math.min(4, Math.floor((time + 0.35) / 2)));
      if (idx === current) return;
      current = idx;
      items.forEach((li, i) => {
        li.classList.toggle('is-active', i === idx);
        li.classList.toggle('is-done', i < idx);
        li.querySelector('button').setAttribute('aria-current', i === idx ? 'step' : 'false');
      });
    },
  };
}
