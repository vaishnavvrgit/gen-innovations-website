"""
Gen Innovations - procedural scene art generator.

Renders the original illustrated plates into art-painted/ (the site now uses
photographic plates from build_photo_plates.py; these remain as a fallback):
  village-dark.webp   Scene 1 (blackout)   } identical composition and camera,
  village-lit.webp    Scene 5 (lights on)  } only the lighting differs
  delivery-road.webp  Scene 3 aerial road plate (road path shared with JS)
  handshake-bg.webp   Scene 2 dusk dealer-yard backdrop
  install-bg.webp     Scene 4 night installation-site backdrop

Usage:  python3 scripts/generate_scenes.py            (from the project root)
Layout (roads, centre point, truck path) comes from src/data/layout.json so the
JavaScript overlays line up with the painted plates exactly.
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAYOUT = json.load(open(os.path.join(ROOT, "src", "data", "layout.json")))
OUT = os.path.join(ROOT, "art-painted")  # original illustrated plates (not used by the site)
os.makedirs(OUT, exist_ok=True)

DW, DH = LAYOUT["design"]["width"], LAYOUT["design"]["height"]
S = 4 / 3                         # design space -> render space
W, H = int(DW * S), int(DH * S)   # 2560 x 1440


# ----------------------------------------------------------------- helpers
def noise(w, h, scale, rng):
    g = rng.random((max(2, int(h / scale)), max(2, int(w / scale)))).astype(np.float32)
    return np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), np.float32) / 255


def fbm(w, h, rng, scales=(400, 160, 60, 20, 6), weights=(0.4, 0.25, 0.17, 0.11, 0.07)):
    return sum(noise(w, h, s, rng) * wt for s, wt in zip(scales, weights))


def bezier(p0, c1, c2, p1, n=80):
    t = np.linspace(0, 1, n)[:, None]
    p0, c1, c2, p1 = map(np.array, (p0, c1, c2, p1))
    return ((1 - t) ** 3) * p0 + 3 * ((1 - t) ** 2) * t * c1 + 3 * (1 - t) * t * t * c2 + t ** 3 * p1


def road_points(road):
    pts = np.concatenate([bezier(*seg) for seg in road["segments"]])
    return pts * S


def to_img(arr):
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


def arr(img):
    return np.asarray(img, np.float32)


def _box(a, r, axis):
    r = max(1, int(r))
    pad = [(0, 0)] * a.ndim; pad[axis] = (r + 1, r)
    c = np.cumsum(np.pad(a, pad, mode="edge"), axis=axis, dtype=np.float64)
    n = a.shape[axis]
    hi = np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), axis=axis)
    lo = np.take(c, np.arange(0, n), axis=axis)
    return ((hi - lo) / (2 * r + 1)).astype(np.float32)


def blur(a, r):
    """Approximate gaussian blur (3 box passes) for float HxW or HxWxC arrays.
    Large radii are computed at reduced resolution for speed."""
    if r < 1:
        return a
    f = 1
    while r / f > 24 and min(a.shape[0], a.shape[1]) // (f * 2) > 32:
        f *= 2
    src = a
    if f > 1:
        h, w = a.shape[:2]
        src = a[: h - h % f, : w - w % f]
        shp = (src.shape[0] // f, f, src.shape[1] // f, f) + src.shape[2:]
        src = src.reshape(shp).mean(axis=(1, 3))
    br = max(1, int(r / f * 0.58))
    for _ in range(3):
        src = _box(_box(src, br, 0), br, 1)
    if f > 1:
        h, w = a.shape[:2]
        if src.ndim == 2:
            img = Image.fromarray(src.astype(np.float32), "F").resize((w, h), Image.BILINEAR)
            return np.asarray(img, np.float32)
        return np.stack([np.asarray(Image.fromarray(src[..., i].astype(np.float32), "F").resize((w, h), Image.BILINEAR), np.float32) for i in range(src.shape[2])], -1)
    return src


def mask_layer():
    return Image.new("F", (W, H), 0.0)


def rot_rect(cx, cy, w, h, ang):
    c, s = math.cos(ang), math.sin(ang)
    pts = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]
    return [(cx + x * c - y * s, cy + x * s + y * c) for x, y in pts]


def lerp(a, b, t):
    return a + (b - a) * t


# ------------------------------------------------------------ aerial world
class Aerial:
    """Builds a top-down rural plate and records houses / lamps for lighting."""

    def __init__(self, seed):
        self.rng = np.random.default_rng(seed)
        self.occ = np.zeros((H // 4, W // 4), bool)   # coarse occupancy (roads/trees)
        self.occ_img = Image.new("L", (W // 4, H // 4), 0)  # precise polygon occupancy
        self.occ_draw = ImageDraw.Draw(self.occ_img)
        self.houses, self.lamps, self.trees = [], [], []
        self.road_mask = mask_layer()

    # occupancy -------------------------------------------------------------
    def free(self, poly, margin=4):
        xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
        if min(xs) < -80 or min(ys) < -80 or max(xs) > W + 80 or max(ys) > H + 80:
            return False
        cx, cy = sum(xs) / len(xs), sum(ys) / len(ys)
        samples = [(cx, cy)] + list(poly)
        samples += [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(poly, poly[1:] + poly[:1])]
        samples += [((p[0] + cx) / 2, (p[1] + cy) / 2) for p in poly]
        for x, y in samples:
            # push sample outward by margin
            dx, dy = x - cx, y - cy; dl = math.hypot(dx, dy) + 1e-6
            x += dx / dl * margin; y += dy / dl * margin
            gx, gy = int(x / 4), int(y / 4)
            if 0 <= gx < W // 4 and 0 <= gy < H // 4:
                if self.occ[gy, gx] or self.occ_img.getpixel((gx, gy)):
                    return False
        return True

    def mark(self, poly, pad=2):
        self.occ_draw.polygon([(x / 4, y / 4) for x, y in poly], fill=255)
        if pad > 3:
            xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
            self.occ[max(0, int(min(ys) / 4)):int(max(ys) / 4), max(0, int(min(xs) / 4)):int(max(xs) / 4)] = True

    def nearest_road(self, x, y):
        best = None
        for pts, w in self.polylines:
            d2 = ((pts[:, 0] - x) ** 2 + (pts[:, 1] - y) ** 2)
            i = int(d2.argmin())
            if best is None or d2[i] < best[0]:
                j = min(i, len(pts) - 2)
                t = pts[j + 1] - pts[j]
                best = (d2[i], math.atan2(t[1], t[0]))
        return best

    def infill(self, a, cx, cy, radius, tries=900, keep=0.9):
        """Extra houses scattered in the residential core, aligned to the closest road."""
        rng = self.rng
        img = to_img(a).convert("RGBA"); d = ImageDraw.Draw(img)
        shadow = Image.new("L", (W, H), 0); sd = ImageDraw.Draw(shadow)
        for _ in range(tries):
            r = radius * math.sqrt(rng.random()); th = rng.uniform(0, 2 * math.pi)
            x, y = cx + r * math.cos(th) * 1.5, cy + r * math.sin(th)
            if rng.random() > keep:
                continue
            dist2, ang = self.nearest_road(x, y)
            ang += rng.choice([0, math.pi / 2]) + rng.uniform(-0.12, 0.12)
            hw, hd = rng.uniform(52, 96), rng.uniform(44, 70)
            poly = rot_rect(x, y, hw, hd, ang)
            if not self.free(poly, 14):
                continue
            self.mark(poly)
            facing = (math.cos(ang + math.pi / 2), math.sin(ang + math.pi / 2))
            self.draw_house(d, sd, (x, y), hw, hd, ang, facing)
        sh = arr(shadow.filter(ImageFilter.GaussianBlur(9))) / 255
        return arr(img.convert("RGB")), sh

    # ground ----------------------------------------------------------------
    def ground(self, fields=True):
        rng = self.rng
        n = fbm(W, H, rng)
        n2 = fbm(W, H, rng, (900, 300, 90), (0.5, 0.3, 0.2))
        grass = np.array([58, 74, 40], np.float32)
        dry = np.array([104, 92, 62], np.float32)
        dirt = np.array([120, 100, 74], np.float32)
        t = np.clip((n2 - 0.35) * 2.2, 0, 1)[..., None]
        base = grass * (1 - t) + dry * t
        base = base * (0.75 + 0.5 * n[..., None])
        img = to_img(base)
        if fields:
            d = ImageDraw.Draw(img)
            for _ in range(26):
                cx, cy = rng.uniform(-100, W + 100), rng.uniform(-100, H + 100)
                fw, fh = rng.uniform(220, 520), rng.uniform(160, 380)
                ang = rng.uniform(-0.5, 0.5)
                col = [(82, 98, 46), (128, 114, 70), (70, 88, 44), (110, 96, 58), (96, 110, 52)][rng.integers(5)]
                d.polygon(rot_rect(cx, cy, fw, fh, ang), fill=col)
                # crop rows
                c, s = math.cos(ang), math.sin(ang)
                darker = tuple(int(v * 0.82) for v in col)
                for k in np.arange(-fh / 2 + 8, fh / 2, 11):
                    x0, y0 = cx + (-fw / 2) * c - k * s, cy + (-fw / 2) * s + k * c
                    x1, y1 = cx + (fw / 2) * c - k * s, cy + (fw / 2) * s + k * c
                    d.line([(x0, y0), (x1, y1)], fill=darker, width=3)
                # bund (field border)
                d.line(rot_rect(cx, cy, fw, fh, ang) + [rot_rect(cx, cy, fw, fh, ang)[0]], fill=(84, 74, 52), width=5)
        a = arr(img)
        a *= (0.85 + 0.3 * noise(W, H, 8, rng))[..., None]   # fine grain
        return a

    def pond(self, cx, cy, rx, ry, a):
        img = to_img(a); d = ImageDraw.Draw(img)
        cx, cy, rx, ry = cx * S, cy * S, rx * S, ry * S
        d.ellipse([cx - rx - 14, cy - ry - 14, cx + rx + 14, cy + ry + 14], fill=(92, 84, 60))
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(24, 44, 52))
        d.ellipse([cx - rx * .7, cy - ry * .75, cx + rx * .2, cy - ry * .1], fill=(34, 60, 68))
        self.mark([(cx - rx - 20, cy - ry - 20), (cx + rx + 20, cy + ry + 20)], 6)
        self.water = (cx, cy, rx, ry)
        return arr(img)

    # roads -----------------------------------------------------------------
    def roads(self, a, roads, lamp_every=150):
        img = to_img(a); d = ImageDraw.Draw(img)
        md = ImageDraw.Draw(self.road_mask)
        polylines = [(road_points(r), r["width"] * S) for r in roads]
        for pts, w in polylines:   # verge
            d.line([tuple(p) for p in pts], fill=(96, 84, 62), width=int(w + 22), joint="curve")
        for pts, w in polylines:   # surface
            d.line([tuple(p) for p in pts], fill=(138, 120, 92), width=int(w), joint="curve")
            md.line([tuple(p) for p in pts], fill=1.0, width=int(w), joint="curve")
            for p in pts:
                r = w / 2 + 16
                self.occ[max(0, int((p[1] - r) / 4)):int((p[1] + r) / 4), max(0, int((p[0] - r) / 4)):int((p[0] + r) / 4)] = True
        for pts, w in polylines:   # wheel ruts
            seg = np.diff(pts, axis=0); nrm = np.stack([-seg[:, 1], seg[:, 0]], 1)
            nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-6
            for off in (-w * 0.22, w * 0.22):
                q = pts[:-1] + nrm * off
                d.line([tuple(p) for p in q], fill=(124, 106, 80), width=max(3, int(w * 0.12)), joint="curve")
        a = arr(img)
        rm = arr(self.road_mask)
        a = a * (1 - rm[..., None] * 0.15 * noise(W, H, 5, self.rng)[..., None])
        # lamp posts along roads
        for pts, w in polylines:
            L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))])
            side = 1
            for dist in np.arange(lamp_every * 0.5, L[-1], lamp_every):
                i = np.searchsorted(L, dist) - 1
                i = max(0, min(i, len(pts) - 2))
                p, q = pts[i], pts[i + 1]
                tvec = (q - p) / (np.linalg.norm(q - p) + 1e-6)
                n = np.array([-tvec[1], tvec[0]]) * side
                pos = p + n * (w / 2 + 10)
                if -50 < pos[0] < W + 50 and -50 < pos[1] < H + 50:
                    self.lamps.append(pos)
                side *= -1
        self.polylines = polylines
        return a

    # houses ----------------------------------------------------------------
    def houses_along(self, a, density=0.8, spacing=(72, 120), extra_rows=1, cluster=None):
        rng = self.rng
        img = to_img(a).convert("RGBA")
        shadow = Image.new("L", (W, H), 0); sd = ImageDraw.Draw(shadow)
        d = ImageDraw.Draw(img)
        for pts, w in self.polylines:
            L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))])
            for side in (-1, 1):
                dist = rng.uniform(10, 60)
                while dist < L[-1]:
                    i = max(0, min(np.searchsorted(L, dist) - 1, len(pts) - 2))
                    p, q = pts[i], pts[i + 1]
                    tvec = (q - p) / (np.linalg.norm(q - p) + 1e-6)
                    n = np.array([-tvec[1], tvec[0]]) * side
                    for row in range(1 + extra_rows):
                        hw, hd = rng.uniform(56, 104), rng.uniform(46, 76)
                        off = w / 2 + 26 + hd / 2 + row * rng.uniform(95, 140) + rng.uniform(0, 14)
                        c = p + n * off + tvec * rng.uniform(-10, 10)
                        if cluster is not None:
                            cx, cy, cr = cluster
                            if math.hypot(c[0] - cx, c[1] - cy) > cr:
                                continue
                        if rng.random() > density * (0.9 if row == 0 else 0.55):
                            continue
                        ang = math.atan2(tvec[1], tvec[0]) + rng.uniform(-0.08, 0.08)
                        poly = rot_rect(c[0], c[1], hw, hd, ang)
                        if not self.free(poly, 12):
                            continue
                        self.mark(poly)
                        self.draw_house(d, sd, c, hw, hd, ang, n)
                    dist += rng.uniform(*spacing)
        sh = arr(shadow.filter(ImageFilter.GaussianBlur(9))) / 255
        out = arr(img.convert("RGB"))
        # composite shadow underneath (approximation: darken where shadow and not roof)
        return out, sh

    def draw_house(self, d, sd, c, hw, hd, ang, facing):
        rng = self.rng
        cx, cy = c
        poly = rot_rect(cx, cy, hw, hd, ang)
        sd.polygon([(x + 12, y + 14) for x, y in poly], fill=200)
        kind = rng.random()
        if kind < 0.8:   # terracotta hip roof
            base = np.array([[150, 72, 46], [138, 64, 42], [160, 86, 54], [124, 58, 40], [146, 98, 66]][rng.integers(5)], float)
            base *= rng.uniform(0.85, 1.1)
            cs, sn = math.cos(ang), math.sin(ang)
            r = lambda x, y: (cx + x * cs - y * sn, cy + x * sn + y * cs)
            a, b = hw / 2, hd / 2
            ridge = a - b * 0.9
            faces = [
                ([r(-a, -b), r(a, -b), r(ridge, 0), r(-ridge, 0)], (0, -1)),
                ([r(-a, b), r(a, b), r(ridge, 0), r(-ridge, 0)], (0, 1)),
                ([r(-a, -b), r(-a, b), r(-ridge, 0)], (-1, 0)),
                ([r(a, -b), r(a, b), r(ridge, 0)], (1, 0)),
            ]
            light = np.array([-0.6, -0.8])
            for pts, nloc in faces:
                nx = nloc[0] * cs - nloc[1] * sn; ny = nloc[0] * sn + nloc[1] * cs
                k = 0.78 + 0.32 * max(-1, min(1, nx * light[0] + ny * light[1]))
                d.polygon(pts, fill=tuple(int(v) for v in np.clip(base * k, 0, 255)))
            # tile courses
            for t in np.linspace(-b * 0.8, b * 0.8, 6):
                x0 = -a + abs(t) * (a - ridge) / b if False else -a + (a - ridge) * (abs(t) / b) * 0
                d.line([r(-a + (b - abs(t)) * 0.0 + 4, t), r(a - 4, t)], fill=tuple(int(v * 0.72) for v in base), width=1)
            d.line([r(-ridge, 0), r(ridge, 0)], fill=tuple(int(min(255, v * 1.25)) for v in base), width=3)
            self.houses.append((cx, cy, hw, hd, ang, facing))
        else:   # flat concrete roof with parapet + water tank
            g = rng.uniform(105, 150)
            col = (int(g * 1.04), int(g * 0.98), int(g * 0.88))
            d.polygon(poly, fill=tuple(int(v * 0.8) for v in col))
            inner = rot_rect(cx, cy, hw - 8, hd - 8, ang)
            d.polygon(inner, fill=col)
            tx, ty = rot_rect(cx, cy, hw * 0.5, hd * 0.4, ang)[rng.integers(4)]
            tank_c = (30, 30, 34) if rng.random() < 0.6 else (190, 190, 200)
            d.ellipse([tx - 8, ty - 8, tx + 8, ty + 8], fill=tank_c)
            self.houses.append((cx, cy, hw, hd, ang, facing))

    # trees -----------------------------------------------------------------
    def plant_trees(self, a, n=900, groves=()):
        rng = self.rng
        img = to_img(a).convert("RGBA")
        shadow = Image.new("L", (W, H), 0); sd = ImageDraw.Draw(shadow)
        canopy = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(canopy)
        placed = 0; tries = 0
        while placed < n and tries < n * 12:
            tries += 1
            if groves and rng.random() < 0.55:
                gx, gy, gr = groves[rng.integers(len(groves))]
                x, y = gx + rng.normal(0, gr), gy + rng.normal(0, gr)
            else:
                x, y = rng.uniform(-40, W + 40), rng.uniform(-40, H + 40)
            palm = rng.random() < 0.28
            r = rng.uniform(20, 34) if palm else rng.uniform(18, 46)
            box = [(x - r * .55, y - r * .55), (x + r * .55, y + r * .55)]
            if not self.free(box, 2):
                continue
            self.occ[max(0, int((y - r * .5) / 4)):int((y + r * .5) / 4), max(0, int((x - r * .5) / 4)):int((x + r * .5) / 4)] = True
            placed += 1
            self.trees.append((x, y, r))
            sd.ellipse([x - r + 14, y - r + 16, x + r + 14, y + r + 16], fill=210)
            if palm:
                fronds = rng.integers(7, 11)
                g = rng.uniform(0.8, 1.15)
                for k in range(fronds):
                    th = k / fronds * 2 * math.pi + rng.uniform(-.2, .2)
                    ex, ey = x + math.cos(th) * r * 1.2, y + math.sin(th) * r * 1.2
                    mx, my = x + math.cos(th + .25) * r * .6, y + math.sin(th + .25) * r * .6
                    col = (int(60 * g), int(96 * g), int(40 * g), 255)
                    d.polygon([(x, y), (mx, my), (ex, ey), (x + math.cos(th - .2) * r * .5, y + math.sin(th - .2) * r * .5)], fill=col)
                d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(90, 80, 40, 255))
            else:
                g = rng.uniform(0.75, 1.2)
                dark = (int(26 * g), int(48 * g), int(24 * g), 255)
                mid = (int(42 * g), int(72 * g), int(32 * g), 255)
                hi = (int(70 * g), int(104 * g), int(46 * g), 255)
                d.ellipse([x - r, y - r, x + r, y + r], fill=dark)
                for _ in range(5):
                    ox, oy = rng.normal(0, r * .3), rng.normal(0, r * .3)
                    rr = r * rng.uniform(.45, .7)
                    d.ellipse([x + ox - rr, y + oy - rr, x + ox + rr, y + oy + rr], fill=mid)
                for _ in range(3):
                    ox, oy = rng.normal(-r * .25, r * .15), rng.normal(-r * .25, r * .15)
                    rr = r * rng.uniform(.2, .38)
                    d.ellipse([x + ox - rr, y + oy - rr, x + ox + rr, y + oy + rr], fill=hi)
        sh = arr(shadow.filter(ImageFilter.GaussianBlur(10))) / 255
        base = arr(img.convert("RGB")) * (1 - 0.55 * sh[..., None])
        can = arr(canopy)
        alpha = can[..., 3:4] / 255
        # canopy texture
        tex = (0.8 + 0.4 * noise(W, H, 3, rng))[..., None]
        return base * (1 - alpha) + can[..., :3] * tex * alpha


# ------------------------------------------------------------ colour grades
NAVY = np.array([6, 26, 54], np.float32)


def vignette(strength=0.55, cx=0.5, cy=0.5):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((x / W - cx) * 1.25) ** 2 + ((y / H - cy)) ** 2)
    return np.clip(1 - strength * (d / 0.75) ** 2, 0, 1)[..., None]


def grade_night(a, vig=0.6):
    lum = a.mean(axis=2, keepdims=True)
    cool = a * np.array([0.28, 0.36, 0.55]) + lum * np.array([0.02, 0.06, 0.14])
    return (cool * 0.9 + NAVY * 0.55) * vignette(vig)


def add_glow(acc, pts, radius, color, intensity, core=None):
    layer = mask_layer(); d = ImageDraw.Draw(layer)
    for p in pts:
        x, y = p[0], p[1]
        r = p[2] if len(p) > 2 else radius
        d.ellipse([x - r, y - r, x + r, y + r], fill=1.0)
    g = blur(arr(layer), radius * 0.9)
    acc += g[..., None] * np.array(color, np.float32) * intensity
    if core:
        layer2 = mask_layer(); d2 = ImageDraw.Draw(layer2)
        for p in pts:
            d2.ellipse([p[0] - core, p[1] - core, p[0] + core, p[1] + core], fill=1.0)
        acc += blur(arr(layer2), core * .6)[..., None] * np.array([255, 240, 200], np.float32) * 1.2
    return acc


def save(a, name, q=82):
    img = to_img(a)
    img.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=q, method=6)
    small = img.resize((W // 2, H // 2), Image.LANCZOS)
    small.save(os.path.join(OUT, name + "-sm.webp"), "WEBP", quality=80, method=6)
    print("wrote", name, os.path.getsize(os.path.join(OUT, name + ".webp")) // 1024, "KB")


# ----------------------------------------------------------------- scenes
def village():
    cfg = LAYOUT["village"]
    A = Aerial(cfg["seed"])
    a = A.ground()
    a = A.pond(*cfg["pond"], a)
    a = A.roads(a, cfg["roads"], lamp_every=170)
    # open village square around the centre (where the generator will power from)
    cx, cy = cfg["center"][0] * S, cfg["center"][1] * S
    img = to_img(a); d = ImageDraw.Draw(img)
    d.ellipse([cx - 95, cy - 80, cx + 95, cy + 80], fill=(132, 116, 90))
    # Gen Innovations power shed on the square (navy roof, gold stripe)
    d.rectangle([cx + 30, cy - 70, cx + 92, cy - 30], fill=(14, 40, 78))
    d.rectangle([cx + 30, cy - 52, cx + 92, cy - 47], fill=(230, 180, 40))
    A.mark(rot_rect(cx, cy, 230, 200, 0), 6)
    a = arr(img)
    a = a * (0.9 + 0.2 * noise(W, H, 4, A.rng)[..., None])
    a, house_shadow = A.houses_along(a, density=0.95, extra_rows=2)
    a = a * (1 - 0.5 * house_shadow[..., None])
    a, house_shadow = A.infill(a, cx, cy, 620, tries=2600)
    groves = [(300, 300, 160), (2200, 1100, 220), (1700, 1200, 180), (2300, 300, 160), (600, 1300, 160), (1400, 150, 140)]
    a = a * (1 - 0.5 * house_shadow[..., None])
    a = A.plant_trees(a, n=1100, groves=groves)
    day = a.copy()

    # ---- Scene 1: blackout -------------------------------------------------
    dark = grade_night(day, 0.7)
    weak = mask_layer(); acc = np.zeros_like(dark)
    rng = np.random.default_rng(3)
    chosen = [A.houses[i] for i in rng.choice(len(A.houses), 7, replace=False)]
    add_glow(acc, [(h[0] + h[5][0] * (h[3] / 2 + 8), h[1] + h[5][1] * (h[3] / 2 + 8)) for h in chosen], 18, (255, 170, 80), 0.35, core=3)
    # moonlight sheen on pond
    if hasattr(A, "water"):
        wx, wy, rx, ry = A.water
        add_glow(acc, [(wx - rx * .3, wy - ry * .3, rx * .5)], 40, (120, 150, 200), 0.12)
    dark = dark + acc
    save(dark, "village-dark")

    # ---- Scene 5: lights on ------------------------------------------------
    warm = day * np.array([0.5, 0.42, 0.33]) * vignette(0.45) + NAVY * 0.3
    acc = np.zeros_like(warm)
    spill = []
    for (hx, hy, hw, hd, ang, f) in A.houses:
        spill.append((hx, hy, max(hw, hd) * 0.55))
    add_glow(acc, spill, 26, (255, 150, 50), 0.32)
    doors = []
    for (hx, hy, hw, hd, ang, f) in A.houses:
        doors.append((hx + f[0] * (hd / 2 + 6), hy + f[1] * (hd / 2 + 6)))
    add_glow(acc, doors, 12, (255, 190, 90), 0.75, core=3)
    add_glow(acc, [tuple(p) for p in A.lamps], 34, (255, 175, 70), 0.55, core=4)
    rm = blur(arr(A.road_mask), 14)
    acc += rm[..., None] * np.array([255, 160, 60]) * 0.16
    # village square glow
    add_glow(acc, [(cx, cy, 90)], 90, (255, 190, 80), 0.35)
    lit = warm + acc
    # lift roofs slightly (houses catch light)
    lit = np.clip(lit, 0, 255)
    save(lit, "village-lit")


def delivery():
    cfg = LAYOUT["delivery"]
    A = Aerial(cfg["seed"])
    a = A.ground(fields=True)
    a = A.roads(a, [cfg["paintedRoad"]], lamp_every=10_000)
    ex, ey = cfg["villageEdge"][0] * S, cfg["villageEdge"][1] * S
    a, hs = A.houses_along(a, density=0.95, extra_rows=2, cluster=(ex, ey, 420))
    a = a * (1 - 0.5 * hs[..., None])
    a, hs = A.infill(a, ex, ey, 300, tries=900)
    a = a * (1 - 0.5 * hs[..., None])
    # roadside trees in rows + groves
    groves = [(400, 400, 200), (1300, 1150, 200), (2200, 900, 220), (900, 200, 160), (1800, 600, 140)]
    a = A.plant_trees(a, n=850, groves=groves)
    night = grade_night(a, 0.55) * 1.25
    acc = np.zeros_like(night)
    add_glow(acc, [(ex, ey, 380)], 260, (90, 120, 190), 0.10)   # faint dusk sky glow
    save(night + acc, "delivery-road")


def handshake_bg():
    rng = np.random.default_rng(11)
    y = np.linspace(0, 1, H)[:, None, None]
    sky = (np.array([10, 24, 52]) * (1 - y) + np.array([34, 52, 86]) * y)
    horizon = np.exp(-((y - 0.56) / 0.12) ** 2) * np.array([120, 80, 40])
    a = np.broadcast_to(sky + horizon, (H, W, 3)).copy()
    img = to_img(a); d = ImageDraw.Draw(img)
    # far tree line
    xs = np.arange(0, W + 40, 40)
    top = H * 0.48 + fbm(W, 1, rng, (200, 60), (0.7, 0.3))[0][np.clip(xs, 0, W - 1)] * 160 - 80
    d.polygon([(0, H)] + list(zip(xs, top)) + [(W, H)], fill=(14, 28, 40))
    # dealer yard buildings
    d.rectangle([W * 0.04, H * 0.38, W * 0.34, H * 0.68], fill=(22, 36, 60))
    d.rectangle([W * 0.04, H * 0.36, W * 0.34, H * 0.40], fill=(10, 26, 54))
    d.rectangle([W * 0.66, H * 0.42, W * 0.98, H * 0.70], fill=(20, 34, 56))
    for i in range(6):  # windows / bays
        x0 = W * 0.06 + i * W * 0.047
        d.rectangle([x0, H * 0.47, x0 + W * 0.03, H * 0.6], fill=(70, 62, 50))
    # sign band (brand colour)
    d.rectangle([W * 0.07, H * 0.405, W * 0.31, H * 0.44], fill=(255, 201, 40))
    # rows of generator units in the yard
    for k in range(5):
        x0 = W * (0.62 + k * 0.075); w = W * 0.06
        d.rounded_rectangle([x0, H * 0.58, x0 + w, H * 0.72], radius=8, fill=(200, 205, 214))
        d.rectangle([x0, H * 0.58, x0 + w, H * 0.6], fill=(150, 156, 168))
    # paved ground
    d.polygon([(0, H * 0.70), (W, H * 0.70), (W, H), (0, H)], fill=(40, 46, 58))
    a = arr(img)
    gy = np.linspace(0, 1, H)[:, None, None]
    a = a * (0.9 + 0.2 * noise(W, H, 4, rng)[..., None])
    # bokeh lights
    acc = np.zeros_like(a)
    bokeh = [(rng.uniform(0, W), rng.uniform(H * 0.5, H * 0.7), rng.uniform(8, 26)) for _ in range(34)]
    add_glow(acc, bokeh, 14, (255, 190, 90), 0.5)
    a = a + acc
    a = blur(a, 9)                    # shallow depth of field
    a = a * vignette(0.6, 0.5, 0.55) * np.array([0.82, 0.88, 1.0])
    save(a, "handshake-bg")


def install_bg():
    rng = np.random.default_rng(5)
    y = np.linspace(0, 1, H)[:, None, None]
    sky = np.array([6, 18, 40]) * (1 - y) + np.array([22, 40, 70]) * y
    a = np.broadcast_to(sky, (H, W, 3)).copy()
    img = to_img(a); d = ImageDraw.Draw(img)
    hz = H * 0.5
    xs = np.arange(0, W + 30, 30)
    top = hz - 40 + fbm(W, 1, rng, (240, 70, 20), (0.6, 0.3, 0.1))[0][np.clip(xs, 0, W - 1)] * 220 - 110
    d.polygon([(0, H)] + list(zip(xs, top)) + [(W, H)], fill=(10, 22, 32))
    # village houses silhouettes behind
    for k in range(9):
        x0 = rng.uniform(0, W); w = rng.uniform(120, 220); h = rng.uniform(70, 120)
        d.rectangle([x0, hz - h + 30, x0 + w, hz + 30], fill=(16, 26, 40))
        d.polygon([(x0 - 10, hz - h + 30), (x0 + w / 2, hz - h - 30), (x0 + w + 10, hz - h + 30)], fill=(30, 26, 32))
    # ground plane
    d.polygon([(0, hz + 30), (W, hz + 30), (W, H), (0, H)], fill=(44, 42, 40))
    # concrete pad in perspective
    cxp = W * 0.56
    d.polygon([(cxp - 520, H * 0.66), (cxp + 520, H * 0.66), (cxp + 760, H * 0.92), (cxp - 760, H * 0.92)], fill=(96, 94, 90))
    d.polygon([(cxp - 760, H * 0.92), (cxp + 760, H * 0.92), (cxp + 760, H * 0.95), (cxp - 760, H * 0.95)], fill=(84, 82, 78))
    # cable trench + conduit
    d.line([(cxp + 520, H * 0.8), (W, H * 0.86)], fill=(30, 30, 30), width=14)
    # toolbox and cable drum
    d.rectangle([W * 0.14, H * 0.84, W * 0.2, H * 0.9], fill=(180, 36, 30))
    d.rectangle([W * 0.14, H * 0.83, W * 0.2, H * 0.845], fill=(120, 24, 20))
    d.ellipse([W * 0.86, H * 0.76, W * 0.93, H * 0.9], fill=(70, 50, 30))
    d.ellipse([W * 0.875, H * 0.79, W * 0.915, H * 0.87], fill=(30, 22, 16))
    # floodlight pole
    d.rectangle([W * 0.9, H * 0.2, W * 0.905, H * 0.78], fill=(30, 34, 40))
    d.rectangle([W * 0.88, H * 0.18, W * 0.93, H * 0.22], fill=(50, 54, 60))
    a = arr(img)
    a = a * (0.85 + 0.3 * noise(W, H, 3, rng)[..., None])
    acc = np.zeros_like(a)
    add_glow(acc, [(W * 0.905, H * 0.21, 40)], 90, (255, 220, 160), 0.9)
    # light pool on the pad
    pool = mask_layer(); pd = ImageDraw.Draw(pool)
    pd.ellipse([cxp - 700, H * 0.6, cxp + 700, H * 0.98], fill=1.0)
    acc += blur(arr(pool), 120)[..., None] * np.array([255, 210, 150]) * 0.16
    a = (a + acc) * vignette(0.55, 0.55, 0.6) * np.array([0.8, 0.86, 1.0])
    save(a, "install-bg")


if __name__ == "__main__":
    which = sys.argv[1:] or ["village", "delivery", "handshake", "install"]
    if "village" in which: village()
    if "delivery" in which: delivery()
    if "handshake" in which: handshake_bg()
    if "install" in which: install_bg()
