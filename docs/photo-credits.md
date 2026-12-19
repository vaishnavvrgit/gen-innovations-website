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
| 3 Safe delivery (road) | `delivery-road.webp` | https://www.pexels.com/photo/aerial-view-of-a-serpentine-forest-road-34295540/ |
| 4 Expert installation | `install-bg.webp` | https://www.pexels.com/photo/pipes-around-building-wall-5693845/ |

The two trucks, the golden trail, the rings, the sparks, the light spread and the
Gen Innovations branding on the generator are drawn live on top of the photos.

To rebuild the plates, download the originals (largest size) into `photo-sources/` named by
their Pexels id (`19762303.jpg`, `34295540.jpg`, `5693845.jpg`) plus the dealer photo as `dealers.png` and run
`npm run build:photos`.
