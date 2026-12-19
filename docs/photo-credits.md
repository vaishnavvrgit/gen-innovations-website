# Photo credits

Scene 2 uses the client's own photo of the Gen Innovations dealers (`photo-sources/dealers.png`,
kept out of git). The other scene photos are free to use under the [Pexels License](https://www.pexels.com/license/)
(free for commercial use, no attribution required, modification allowed). They were cropped
and colour-graded by `scripts/build_photo_plates.py`; the dark and lit village plates come from
the same photo, so scenes 1 and 5 share the exact frame and camera angle.

| Scene | File | Source |
| --- | --- | --- |
| 1 & 5 Village (dark / lit) | `village-dark.webp`, `village-lit.webp` | https://www.pexels.com/photo/houses-in-village-19762303/ |
| 2 Consult & plan | `handshake-photo.webp` + blurred `handshake.webp` | Client-supplied dealer photo |
| 3 Safe delivery | `delivery-band.webp`, `truck-a.png`, `truck-b.png`, `delivery-backdrop.webp` | Client-supplied reference image (`photo-sources/ref-delivery.jpg`) |
| 4 Expert installation | `install-band.webp`, `install-backdrop.webp` | Client-supplied reference image (`photo-sources/ref-install.jpg`) |

The trucks are cut out of the reference shot and driven by the scroll. The golden trail, the
turning spanner, the rings, the sparks and the light spread are drawn live on top of the photos.
Scenes 3 and 4 are rebuilt with `python3 scripts/build_reference_plates.py photo-sources`
(it also writes the overlay points to `src/data/reference.json`).

To rebuild the plates, download the originals (largest size) into `photo-sources/` named by
their Pexels id (`19762303.jpg`, `34295540.jpg`, `5693845.jpg`) plus the dealer photo as `dealers.png` and run
`npm run build:photos`.
