# Asset registry

Paths are relative to `public/assets/`. AURA serves these files from its static export. The external links record provenance and license terms.

## Original AURA assets

These assets were created for AURA and have no third-party license requirements.

| Local path | Asset | Source |
| --- | --- | --- |
| `images/alpine-residence.webp` | Exterior concept on the entry screen | Original generated concept image |
| `images/alpine-valley.webp` | Distant mountains and forest visible through the windows | Original generated landscape image |
| `images/living-room-preview.webp` | Living room loading image and unavailable-3D fallback | Capture of AURA's Phase 3 WebGL room render |
| `models/alpine-sectional.glb` | Linen chaise sectional, 4.37 m wide, with embedded weave color and normal maps and fabric sheen | Blender geometry and textures authored in [`scripts/blender/create_furnishings.py`](../scripts/blender/create_furnishings.py) |
| `models/alpine-lounge-chair.glb` | Accent chair with pebbled leather and clearcoated walnut, placed twice | Same Blender script |
| `models/alpine-coffee-table.glb` | Coffee table with a 1.82 × 0.96 m top, books, bowl, and vase. The renderer applies the Marble 014 maps. | Same Blender script |
| `models/alpine-plant.glb` | Indoor ficus with embedded leaf veins, 2.38 m tall | Same Blender script |
| `models/alpine-rug.glb` | 6.28 × 5.03 m wool rug with an embedded weave texture | Same Blender script |

## PBR texture sets

Each local directory contains `color.webp`, `normal.webp`, `roughness.webp`, and `ao.webp`. The source maps were verified against the catalog mirrors' checksums and converted to WebP. Color maps use sRGB. OpenGL normal, roughness, and ambient occlusion maps use linear sampling. The three Poly Haven materials use their source AO. The travertine and marble AO maps were derived from matching displacement data, with the existing striation treatment preserved on the travertine.

| Local directory | Asset | License | Source |
| --- | --- | --- | --- |
| `textures/oak/` | Oak Wood Planks by Dimitrios Savva, used for the floor | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [Poly Haven](https://polyhaven.com/a/oak_wood_planks) via the [CC0 catalog mirror](https://github.com/zuujis-cc0/polyhaven-textures-wood-2/tree/main/oak_wood_planks/1k) |
| `textures/oak-panel/` | Oak Veneer 02 by Jenelle van Heerden, used for architectural woodwork | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [Poly Haven](https://polyhaven.com/a/oak_veneer_02) via the [CC0 catalog mirror](https://github.com/zuujis-cc0/polyhaven-textures-wood-2/tree/main/oak_veneer_02/1k) |
| `textures/concrete/` | Concrete Wall 009 by Charlotte Baglioni, used for the textured wall finish | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [Poly Haven](https://polyhaven.com/a/concrete_wall_009) via the [CC0 catalog mirror](https://github.com/zuujis-cc0/polyhaven-textures-concrete/tree/main/concrete_wall_009/1k) |
| `textures/travertine/` | Marble 026 adapted to evoke honed, vein-cut travertine with procedural striations and modified roughness | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [ambientCG](https://ambientcg.com/view?id=Marble026) via the [CC0 catalog mirror](https://github.com/zuujis-cc0/ambientcg-materials-marble/tree/main/Marble026/1K-JPG) |
| `textures/marble/` | Marble 014, used on the table, with tuned roughness, subtle displacement detail in the normal map, and AO derived from source displacement | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [ambientCG](https://ambientcg.com/a/Marble014) via the [CC0 catalog mirror](https://github.com/zuujis-cc0/ambientcg-materials-marble/tree/main/Marble014/1K-JPG) |

## Third-party model

| Local path | Asset | License | Source |
| --- | --- | --- | --- |
| `models/third-party/glass-vase-flowers.glb` | Glass Vase with Flowers by Eric Chadwick (vase) and Rico Cilliers (flowers). The local GLB keeps the alpha-blended arrangement and reduces embedded textures to at most 512 pixels per side. | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/GlassVaseFlowers) |

## Environment lighting

| Local path | Asset | License | Source |
| --- | --- | --- | --- |
| `environments/lebombo-1k.hdr` | Lebombo, used for ambient and reflection lighting | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [Poly Haven](https://polyhaven.com/a/lebombo) via the [Drei assets mirror](https://github.com/pmndrs/drei-assets/blob/master/hdri/lebombo_1k.hdr) |

## Typography

| Local paths | Asset | Source and license |
| --- | --- | --- |
| `fonts/cormorant-garamond-latin-wght-normal.woff2`, `fonts/cormorant-garamond-latin-wght-italic.woff2` | Cormorant Garamond Latin variable fonts | [The Cormorant Project Authors](https://github.com/CatharsisFonts/Cormorant). [SIL Open Font License 1.1](../public/assets/fonts/OFL-Cormorant-Garamond.txt) |
| `fonts/manrope-latin-wght-normal.woff2` | Manrope Latin variable font | [The Manrope Project Authors](https://github.com/sharanda/manrope). [SIL Open Font License 1.1](../public/assets/fonts/OFL-Manrope.txt) |
