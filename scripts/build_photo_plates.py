"""
Gen Innovations - build the photographic scene plates.

Takes free-to-use photos (Pexels licence, see docs/photo-credits.md), crops them to
16:9 and grades them into the site's navy-and-gold night look:

  village-dark.webp / village-lit.webp   one aerial photo, two gradings (same frame)
  handshake-photo.webp / handshake.webp the client's dealer photo + blurred backdrop
  delivery-road.webp                     aerial road (trucks are animated on top)
  install-bg.webp                        commercial generator (mirrored, gold canopy)

Usage:
  python3 scripts/build_photo_plates.py SOURCE_DIR
SOURCE_DIR must contain the original downloads named by Pexels id:
  19762303.jpg  34295540.jpg  5693845.jpg  dealers.png (client photo)
"""
import os, sys
import numpy as np
from PIL import Image, ImageOps

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from generate_scenes import blur  # noqa: E402  (box-blur helper)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "images")
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "photo-sources")
W, H = 2560, 1440
NAVY = np.array([6, 26, 54], np.float32) / 255


def load(name, rotate=0, mirror=False, crop_y=0.5):
    im = Image.open(os.path.join(SRC, name)).convert("RGB")
    if rotate:
        im = im.rotate(rotate, expand=True)
    if mirror:
        im = ImageOps.mirror(im)
    w, h = im.size
    th = int(w * 9 / 16)
    if th <= h:
        top = int((h - th) * crop_y)
        im = im.crop((0, top, w, top + th))
    else:
        tw = int(h * 16 / 9)
        im = im.crop(((w - tw) // 2, 0, (w - tw) // 2 + tw, h))
    return np.asarray(im.resize((W, H), Image.LANCZOS), np.float32) / 255


def lum(a):
    return a @ np.array([0.299, 0.587, 0.114], np.float32)


def sat(a):
    return a.max(axis=2) - a.min(axis=2)


def vignette(strength=0.6, cx=0.5, cy=0.5):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((x / W - cx) * 1.2) ** 2 + (y / H - cy) ** 2)
    return np.clip(1 - strength * (d / 0.75) ** 2, 0, 1)[..., None]


def desaturate(a, amount):
    l = lum(a)[..., None]
    return a * (1 - amount) + l * amount


def save(a, name):
    img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    img.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=84, method=6)
    img.resize((W // 2, H // 2), Image.LANCZOS).save(os.path.join(OUT, name + "-sm.webp"), "WEBP", quality=82, method=6)
    print("wrote", name, os.path.getsize(os.path.join(OUT, name + ".webp")) // 1024, "KB")


def night(a, darkness=0.3, gamma=1.5, tint=(0.55, 0.72, 1.0), navy=0.55, desat=0.65):
    a = desaturate(a, desat)
    a = np.power(a, gamma) * darkness
    return a * np.array(tint, np.float32) + NAVY * navy


# ---------------------------------------------------------------- village
def village():
    a = load("19762303.jpg")
    l = lum(a)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # houses: red / terracotta roofs and pale concrete roofs; roads are pale too
    roofs = ((r > 0.42) & (r > g * 1.25)) | ((l > 0.62) & (sat(a) < 0.22))
    roofs = blur(roofs.astype(np.float32), 2)
    paths = ((l > 0.5) & (sat(a) < 0.3)).astype(np.float32)

    dark = night(a, darkness=0.5, gamma=1.35) * vignette(0.5)
    # a handful of weak lights (lanterns / inverters) still on
    rng = np.random.default_rng(4)
    ys, xs = np.where(roofs > 0.8)
    pick = rng.choice(len(xs), 9, replace=False)
    dots = np.zeros((H, W), np.float32)
    for i in pick:
        y0, x0 = ys[i], xs[i]
        dots[max(0, y0 - 2):y0 + 3, max(0, x0 - 2):x0 + 3] = 1
    dark += blur(dots, 10)[..., None] * np.array([1.0, 0.66, 0.3]) * 1.6
    dark += blur(dots, 2)[..., None] * np.array([1.0, 0.85, 0.6]) * 0.6
    save(dark, "village-dark")

    # lights on: same frame, warm practical light from every house and road
    core = blur((roofs > 0.75).astype(np.float32), 1)
    base = night(a, darkness=0.4, gamma=1.4, tint=(0.72, 0.72, 0.9), navy=0.42, desat=0.55) * vignette(0.45)
    warm = np.array([1.0, 0.66, 0.26], np.float32)
    # point lights scattered over the houses (windows, porches, street lamps)
    rng2 = np.random.default_rng(9)
    ys, xs = np.where(core > 0.9)
    n = min(len(xs), len(xs) // 900 + 300)
    pick = rng2.choice(len(xs), n, replace=False)
    pts = np.zeros((H, W), np.float32)
    pts[ys[pick], xs[pick]] = 1
    pts = blur(pts, 1.5) * 9
    glow_wide = blur(core, 40)[..., None] * warm * 0.6
    glow_pts = blur(pts, 14)[..., None] * warm * 1.6 + np.clip(pts, 0, 1)[..., None] * np.array([1.0, 0.92, 0.75])
    road_glow = blur(paths, 8)[..., None] * warm * 0.18
    roof_lit = core[..., None] * a * np.array([1.0, 0.75, 0.45]) * 0.55
    lit = base * (1 - core[..., None] * 0.5) + roof_lit + glow_wide + glow_pts + road_glow
    lit = 1 - np.exp(-lit * 1.1)   # soft highlight roll-off
    save(lit, "village-lit")


# ---------------------------------------------------------------- handshake
def handshake():
    a = load("6285086.jpg", crop_y=0.22)
    l, s = lum(a), sat(a)
    # compress the bright office highlights, then split-tone neutrals towards navy
    a = desaturate(a, 0.15)
    a = a / (1 + 0.9 * a) * 1.45
    neutral = np.clip(1 - s * 5, 0, 1)[..., None] * 0.32
    cool = lum(a)[..., None] * np.array([0.5, 0.66, 0.95]) * 0.8 + NAVY
    a = a * (1 - neutral) + cool * neutral
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    a = np.clip((a - 0.1) * 1.35, 0, 1)            # restore contrast
    skin = np.clip((s - 0.08) * 6, 0, 1)[..., None] * (a[..., 0:1] > a[..., 2:3])
    a = a * (1 + skin * np.array([0.12, 0.05, -0.04]))  # keep skin warm
    # golden key light from the handshake
    hx, hy = 0.633 * W, 0.59 * H
    key = np.exp(-(((x - hx) / (W * 0.28)) ** 2 + ((y - hy) / (H * 0.35)) ** 2))[..., None]
    a = a + key * np.array([0.22, 0.14, 0.03]) * (0.4 + lum(a)[..., None])
    a = a * vignette(0.55, 0.6, 0.5)
    save(a, "handshake")


# ---------------------------------------------------------------- delivery road
def delivery():
    a = load("34295540.jpg", rotate=90, crop_y=0.48)
    a = night(a, darkness=0.5, gamma=1.3, tint=(0.6, 0.78, 1.0), navy=0.45, desat=0.55) * vignette(0.5)
    save(a, "delivery-road")


# ---------------------------------------------------------------- installation
def install():
    a = load("5693845.jpg", mirror=True, crop_y=0.17)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    canopy = blur(((r > 0.45) & (r > b * 1.8) & (g > b * 1.2)).astype(np.float32), 3)[..., None]
    # canopy: orange -> brand gold, kept bright
    gold = a * np.array([1.08, 1.18, 0.75])
    gold = np.clip(gold, 0, 1)
    # everything else: night
    env = night(a, darkness=0.42, gamma=1.4, tint=(0.6, 0.75, 1.0), navy=0.5, desat=0.7)
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    flood = np.exp(-(((x - W * 0.82) / (W * 0.45)) ** 2 + ((y - H * 0.25) / (H * 0.7)) ** 2))[..., None]
    gold = gold * (0.45 + 0.6 * flood)
    out = env * (1 - canopy) + gold * canopy
    out = out + flood * np.array([0.1, 0.08, 0.04]) * (1 - canopy)
    out = out * vignette(0.5, 0.65, 0.55)
    save(out, "install-bg")


# ---------------------------------------------------------------- dealers (client photo)
def dealers():
    """Scene 2: the real Gen Innovations dealers (client-supplied photo).
    Writes handshake-photo.webp (portrait, graded) and handshake.webp
    (16:9 blurred backdrop made from the same photo)."""
    from PIL import ImageFilter
    src = Image.open(os.path.join(SRC, "dealers.png")).convert("RGB")
    w, h = src.size
    big = src.resize((w * 2, h * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2))
    a = np.asarray(big, np.float32) / 255
    s_ = sat(a)
    a = np.clip((a - 0.04) * 1.12, 0, 1)
    neutral = np.clip(1 - s_ * 4, 0, 1)[..., None] * 0.22
    a = a * (1 - neutral) + (lum(a)[..., None] * np.array([0.55, 0.7, 1.0]) + NAVY) * neutral
    a = a * np.array([1.02, 1.0, 1.03])
    img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    img.save(os.path.join(OUT, "handshake-photo.webp"), "WEBP", quality=88, method=6)
    print("wrote handshake-photo", img.size)
    # backdrop: the same scene, enlarged, blurred and graded to navy
    bw, bh = 1280, 720
    sc = max(bw / w, bh / h)
    bg = src.resize((int(w * sc), int(h * sc)), Image.LANCZOS)
    top = int((bg.height - bh) * 0.35)
    bg = bg.crop(((bg.width - bw) // 2, top, (bg.width - bw) // 2 + bw, top + bh)).filter(ImageFilter.GaussianBlur(28))
    b = np.asarray(bg, np.float32) / 255
    b = night(b, darkness=0.55, gamma=1.2, tint=(0.6, 0.75, 1.0), navy=0.6, desat=0.4)
    bimg = Image.fromarray((np.clip(b, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
    bimg.save(os.path.join(OUT, "handshake.webp"), "WEBP", quality=80, method=6)
    bimg.resize((W // 2, H // 2)).save(os.path.join(OUT, "handshake-sm.webp"), "WEBP", quality=80, method=6)
    print("wrote handshake backdrop")


if __name__ == "__main__":
    which = sys.argv[2:] or ["village", "dealers", "delivery", "install"]
    for name in which:
        globals()[name]()
