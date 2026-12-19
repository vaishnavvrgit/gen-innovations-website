// Glowing golden energy line that travels down the story and links all five scenes.
export function energyLine(root) {
  const svg = root.querySelector('.energy__svg');
  const paths = [...svg.querySelectorAll('path')];
  const head = root.querySelector('.energy__head');
  const nodes = [...root.querySelectorAll('.energy__node')];
  // node positions in the 120 x 1000 viewBox, alternating sides for a flowing S-curve
  const pts = [[60, 0], [34, 90], [86, 300], [34, 510], [86, 720], [40, 930], [60, 1000]];
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const my = (y0 + y1) / 2;
    d += ` C${x0} ${my} ${x1} ${my} ${x1} ${y1}`;
  }
  paths.forEach((p) => p.setAttribute('d', d));
  const line = paths[2], glow = paths[1];
  const L = line.getTotalLength();
  // length at each scene node (pts 1..5)
  const nodeLen = [];
  for (let i = 1; i <= 5; i++) {
    let best = 0, bestD = Infinity;
    for (let s = 0; s <= L; s += 2) {
      const p = line.getPointAtLength(s);
      const dd = Math.hypot(p.x - pts[i][0], p.y - pts[i][1]);
      if (dd < bestD) { bestD = dd; best = s; }
    }
    nodeLen.push(best);
  }
  [line, glow].forEach((p) => { p.style.strokeDasharray = `${L} ${L}`; });

  let last = 0;
  function layoutNodes() {
    const w = root.clientWidth, h = root.clientHeight;
    nodes.forEach((n, i) => {
      const [x, y] = pts[i + 1];
      n.style.left = `${(x / 120) * w}px`; n.style.top = `${(y / 1000) * h}px`;
    });
    update(last);
  }

  /** time: story timeline time (scene i spans [2i, 2i+2]). The head glides
      continuously and reaches node i just after scene i begins. */
  function update(time) {
    last = time;
    const knots = [[0, nodeLen[0]], [2.2, nodeLen[1]], [4.2, nodeLen[2]], [6.2, nodeLen[3]], [8.2, nodeLen[4]], [10.6, L]];
    let len = knots[0][1];
    for (let k = 1; k < knots.length; k++) {
      const [t0, l0] = knots[k - 1], [t1, l1] = knots[k];
      if (time <= t1) { const f = Math.max(0, (time - t0) / (t1 - t0)); len = l0 + (l1 - l0) * f; break; }
      len = l1;
    }
    const off = L - len;
    line.style.strokeDashoffset = off; glow.style.strokeDashoffset = off;
    const p = line.getPointAtLength(len);
    const w = root.clientWidth, h = root.clientHeight;
    head.style.left = `${(p.x / 120) * w}px`; head.style.top = `${(p.y / 1000) * h}px`;
    nodes.forEach((n, k) => n.classList.toggle('is-lit', len >= nodeLen[k] - 1));
  }

  window.addEventListener('resize', layoutNodes);
  layoutNodes();
  return { update };
}
