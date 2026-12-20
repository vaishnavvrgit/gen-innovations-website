"""Cuts the Gen Innovations generator out of the client's installation shot so it
can travel through the scroll story as the hero object.

The two technicians are painted out by repeating clean canopy and skid texture
from beside them, so the cut-out lines up pixel for pixel with install-band.webp
(it lands exactly on its own spot in scene 4).

    python3 scripts/build_hero_generator.py
writes public/images/hero-generator.png and its box in src/data/reference.json
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
band = np.asarray(Image.open(os.path.join(ROOT, "public/images/install-band.webp")).convert("RGB")).astype(np.float32)
X0, Y0, X1, Y1 = 180, 40, 1010, 464                     # working crop in band pixels
a = band[Y0:Y1, X0:X1].copy()

# 1. kneeling technician (left): extend clean canopy rows downwards, copy clean skid
row = a[146:150, 35:262].mean(axis=0)                   # clean canopy just above his helmet
grad = np.linspace(1.0, 0.93, 340 - 150)[:, None, None]  # canopy darkens a little towards the base
a[150:340, 35:262] = row[None] * grad
a[340:346, 35:262] = a[340:346, 470:697]                # panel bottom edge
a[346:410, 35:262] = a[346:410, 430:657]                # skid
a[150:410, 245:270] = a[150:410, 245:270] * 0.5 + np.roll(a[150:410], -1, axis=1)[:, 245:270] * 0.5

# 2. standing technician (right): repeat the panel strip left of him
a[20:410, 715:792] = a[20:410, 638:715]
a[112:228, 715:792] = a[240:241, 715:792]               # no logo letters in the copied strip

# alpha: the generator's silhouette
W, H = X1 - X0, Y1 - Y0
m = Image.new("L", (W, H), 0)
ImageDraw.Draw(m).polygon([(35, 50), (235, 38), (395, 41), (690, 43), (702, 62), (790, 82), (792, 405), (35, 407)], fill=255)
# leaves showing above the roof line: drop greenish pixels in the top rows
ma = np.asarray(m).copy()
g = (a[..., 1] - a[..., 0] > 10) & (a[..., 1] > a[..., 2] - 5)
g[70:] = False
ma[g] = 0
m = Image.fromarray(ma).filter(ImageFilter.GaussianBlur(1.2))
out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert("RGBA")
out.putalpha(m)
bb = out.getbbox()
out = out.crop(bb)
out.save(os.path.join(ROOT, "public/images/hero-generator.png"), optimize=True)

ref_p = os.path.join(ROOT, "src/data/reference.json")
ref = json.load(open(ref_p))
ref["install"]["generator"] = [X0 + bb[0], Y0 + bb[1], bb[2] - bb[0], bb[3] - bb[1]]
json.dump(ref, open(ref_p, "w"), indent=2)
print("hero-generator", out.size, ref["install"]["generator"])
