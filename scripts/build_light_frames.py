"""Renders the "power" clip for scenes 1 and 5 as an image sequence.

Frame 0 is the village in a power cut, the last frame is every house lit.
Lights switch on house by house, spreading out from the village centre (where
the generator is), with a short flicker as each one catches. The site scrubs
these frames with the scroll (scene 5) and plays them on load (scene 1), so the
lights go out house by house in reverse.

    python3 scripts/build_light_frames.py
writes public/frames/power/{lg,sm}/NN.webp
"""
import json, os, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from generate_scenes import blur  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "public", "images")
OUT = os.path.join(ROOT, "public", "frames", "power")
N = 36
SIZES = {"lg": (1600, 900), "sm": (960, 540)}
CELL = 40          # px in the 2560-wide plate, roughly one house

layout = json.load(open(os.path.join(ROOT, "src", "data", "layout.json")))
cx, cy = layout["village"]["center"]


def h(*a):
    x = np.sin(np.dot(np.array(a, dtype=float), [12.9898, 78.233, 37.719][: len(a)])) * 43758.5453
    return x - np.floor(x)


def main():
    lit = np.asarray(Image.open(os.path.join(IMG, "village-lit.webp")).convert("RGB"), dtype=np.float32)
    dark = np.asarray(Image.open(os.path.join(IMG, "village-dark.webp")).convert("RGB"), dtype=np.float32)
    H, W = lit.shape[:2]
    s = W / layout["design"]["width"]
    ccx, ccy = cx * s, cy * s
    gh, gw = -(-H // CELL), -(-W // CELL)
    yy, xx = np.mgrid[0:gh, 0:gw]
    px, py = (xx + 0.5) * CELL, (yy + 0.5) * CELL
    dist = np.hypot(px - ccx, py - ccy)
    dist = dist / dist.max()
    rnd = np.vectorize(lambda a, b: h(a, b))(xx, yy)
    delay = 0.08 + 0.72 * dist ** 0.9 + 0.16 * rnd            # when each cell's lights catch (0..1)
    seed = np.vectorize(lambda a, b: h(b, a, 3.0))(xx, yy)
    diff = lit - dark
    for d in SIZES:
        os.makedirs(os.path.join(OUT, d), exist_ok=True)
    for k in range(N):
        p = k / (N - 1)
        x = np.clip((p - delay) / 0.07, 0, 1)                  # 0 off -> 1 on
        on = x * x * (3 - 2 * x)
        # a flicker while a light is catching
        band = (x > 0) & (x < 1)
        flick = 0.35 + 0.65 * (np.sin(seed * 40 + k * 2.7) * 0.5 + 0.5)
        on = np.where(band, on * flick, on)
        if k == N - 1:
            on[:] = 1
        m = np.kron(on, np.ones((CELL, CELL), dtype=np.float32))[:H, :W]
        m = blur(m, 26)[..., None]  # soft, so a single house never reads as a square
        frame = np.clip(dark + diff * m, 0, 255).astype(np.uint8)
        im = Image.fromarray(frame)
        for d, size in SIZES.items():
            im.resize(size, Image.LANCZOS).save(os.path.join(OUT, d, f"{k:02d}.webp"), quality=74, method=5)
    print("frames", N, "->", OUT)


if __name__ == "__main__":
    main()
