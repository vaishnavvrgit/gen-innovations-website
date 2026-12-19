"""Turn the supplied logo (navy mark on white) into transparent PNG variants."""
import sys
import numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
lum = im.mean(axis=2)
alpha = np.clip((235 - lum) / (235 - 60), 0, 1)  # dark pixels -> opaque
ys, xs = np.where(alpha > 0.3)
pad = 20
y0, y1, x0, x1 = ys.min()-pad, ys.max()+pad, xs.min()-pad, xs.max()+pad
alpha = alpha[y0:y1, x0:x1]
for name, rgb in {"logo-mark-white": (255, 255, 255), "logo-mark-navy": (6, 26, 54), "logo-mark-gold": (255, 201, 40)}.items():
    arr = np.zeros(alpha.shape + (4,), np.uint8)
    arr[..., :3] = rgb
    arr[..., 3] = (alpha * 255).astype(np.uint8)
    img = Image.fromarray(arr, "RGBA")
    img.thumbnail((400, 400), Image.LANCZOS)
    img.save(f"{out}/{name}.png", optimize=True)
    print(name, img.size)
# favicon
fav = Image.open(f"{out}/logo-mark-gold.png")
bg = Image.new("RGBA", (256, 256), (6, 26, 54, 255))
fav.thumbnail((200, 200)); bg.alpha_composite(fav, ((256-fav.width)//2, (256-fav.height)//2))
bg.save(f"{out}/favicon.png")
