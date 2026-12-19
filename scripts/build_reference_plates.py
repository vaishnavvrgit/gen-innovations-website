"""
Gen Innovations - scene 3 and 4 plates from the client's reference images.

  delivery-band.webp     road + background with the two trucks removed
  truck-a.png, truck-b.png   the two trucks as transparent cut-outs (animated in JS)
  delivery-backdrop.webp blurred 16:9 fill behind the cinematic band
  install-band.webp      generator + technicians
  install-backdrop.webp  blurred 16:9 fill

Writes src/data/reference.json with the band sizes and cut-out positions.
Usage: python3 scripts/build_reference_plates.py photo-sources
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "photo-sources")
OUT = os.path.join(ROOT, "public", "images")
NAVY = np.array([6, 26, 54], np.float32) / 255
UP = 2  # upscale factor


def grade(a, warm=1.0):
    """Gentle cinematic grade matching the rest of the site (navy shadows, warm lights)."""
    l = a @ np.array([0.299, 0.587, 0.114], np.float32)
    a = np.clip((a - 0.03) * 1.08, 0, 1)
    shadow = np.clip(1 - l * 1.8, 0, 1)[..., None]
    a = a * (1 - shadow * 0.35) + (NAVY + a * np.array([0.5, 0.65, 0.95])) * shadow * 0.35
    return np.clip(a * np.array([1.0 * warm, 0.98, 0.98]), 0, 1)


def prep(name, box):
    im = Image.open(os.path.join(SRC, name)).convert("RGB").crop(box)
    im = im.resize((im.width * UP, im.height * UP), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 80, 2))
    return grade(np.asarray(im, np.float32) / 255)


def to_img(a, mode="RGB"):
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), mode)


def backdrop(a, name):
    img = to_img(a)
    w, h = 1280, 720
    s = max(w / img.width, h / img.height) * 1.15
    big = img.resize((int(img.width * s), int(img.height * s)), Image.LANCZOS)
    big = big.crop(((big.width - w) // 2, (big.height - h) // 2, (big.width - w) // 2 + w, (big.height - h) // 2 + h))
    big = big.filter(ImageFilter.GaussianBlur(36))
    b = np.asarray(big, np.float32) / 255
    b = b * 0.45 + NAVY * 0.55
    to_img(b).resize((2560, 1440), Image.BICUBIC).save(os.path.join(OUT, name + ".webp"), "WEBP", quality=78, method=6)


def fill_rows(a, hole):
    """Fill a hole row by row by blending the pixels at its left and right edges
    (reads as a soft motion streak behind a moving vehicle)."""
    out = a.copy()
    H, W = hole.shape
    for y in range(H):
        xs = np.where(hole[y])[0]
        if not len(xs):
            continue
        # split into runs
        runs = np.split(xs, np.where(np.diff(xs) > 1)[0] + 1)
        for r in runs:
            x0, x1 = r[0] - 1, r[-1] + 1
            left = a[y, max(0, x0)] if x0 >= 0 else a[y, x1 % W]
            right = a[y, min(W - 1, x1)] if x1 < W else left
            t = np.linspace(0, 1, len(r))[:, None]
            out[y, r] = left * (1 - t) + right * t
    noise = np.random.default_rng(2).normal(0, 0.012, out.shape)
    out = np.where(hole[..., None], out + noise, out)
    # soften the filled area vertically so rows don't band
    sm = np.asarray(to_img(out).filter(ImageFilter.GaussianBlur(2.2)), np.float32) / 255
    return np.where(hole[..., None], sm, out)


def delivery(meta):
    box = (180, 38, 900, 225)
    a = prep("ref-delivery.jpg", box)
    H, W = a.shape[:2]
    polys = {
        "truck-a": [(262, 40), (380, 40), (510, 74), (511, 162), (506, 180), (490, 203), (450, 205), (400, 200),
                    (330, 205), (270, 211), (252, 205), (236, 190), (233, 150), (236, 95), (255, 75), (260, 55)],
        "truck-b": [(557, 102), (610, 102), (655, 112), (656, 162), (650, 183), (620, 182), (565, 185), (548, 178),
                    (547, 130), (550, 112)],
    }
    hole = np.zeros((H, W), bool)
    meta["delivery"] = {"band": [W, H], "trucks": {}}
    for name, pts in polys.items():
        p = [((x - box[0]) * UP, (y - box[1]) * UP) for x, y in pts]
        m = Image.new("L", (W, H), 0)
        ImageDraw.Draw(m).polygon(p, fill=255)
        m_soft = m.filter(ImageFilter.GaussianBlur(1.6))
        hole |= np.asarray(m.filter(ImageFilter.MaxFilter(7))) > 0
        bb = m.getbbox()
        rgba = np.dstack([a, np.asarray(m_soft, np.float32) / 255])
        cut = Image.fromarray((rgba * 255).astype(np.uint8), "RGBA").crop(bb)
        cut.save(os.path.join(OUT, name + ".png"), optimize=True)
        meta["delivery"]["trucks"][name] = [bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]]
        print(name, bb)
    plate = fill_rows(a, hole)
    to_img(plate).save(os.path.join(OUT, "delivery-band.webp"), "WEBP", quality=88, method=6)
    backdrop(a, "delivery-backdrop")
    print("delivery band", W, H)


def install(meta):
    box = (150, 0, 1000, 232)
    a = prep("ref-install.jpg", box)
    H, W = a.shape[:2]
    to_img(a).save(os.path.join(OUT, "install-band.webp"), "WEBP", quality=88, method=6)
    backdrop(a, "install-backdrop")
    f = lambda x, y: [(x - box[0]) * UP, (y - box[1]) * UP]
    meta["install"] = {"band": [W, H], "wrench": f(366, 190), "spark": f(607, 116), "ring": f(500, 208)}
    print("install band", W, H)


if __name__ == "__main__":
    meta = {}
    delivery(meta)
    install(meta)
    json.dump(meta, open(os.path.join(ROOT, "src", "data", "reference.json"), "w"), indent=2)
