# Development log

## 2026-11-27 — Phase 2 living room refinement

- Refined the opening camera, fireplace detailing, illuminated oak library, jointed concrete, and mezzanine gallery. Added a paved terrace with railings in the foreground of the alpine view.
- Refined the original Blender seating, rug, and ficus models.
- Added the direct `/living-room/` static route, matched trailing-slash behavior in Vercel, and kept the camera reset signal in Zustand.
- Captured a still from the updated renderer for loading and unavailable-3D states.
- Passed lint, TypeScript, and the production static build. Checked direct entry and reload, keyboard and pointer camera controls, reset, mobile layout, and the WebGL-disabled fallback in Chromium.

## 2026-11-27 — Phase 2 main living room

- Replaced the Phase 1 room with an original double-height contemporary living room and an alpine outlook.
- Added a Blender workflow for original furnishings and recorded sources and licenses for the bundled assets. [Asset registry](ASSET_REGISTRY.md)
- Kept the branded entry and bounded orbit, zoom, reset, and return workflow.
- Regenerated and reimported the five original furnishing GLBs in Blender 4.3.2. Checked that they contain glTF 2.0 meshes and embed their image data.
- Reviewed Chromium screenshots at 1440 × 900 and 390 × 844. Widened the desktop framing, brought the fireplace and shelving into the opening view, and reduced the color cast from the lighting.
- Passed ESLint, TypeScript, and the production build. Verified that all 26 local asset files are copied into the static export.
- Served the root and `/aura/` exports in Chromium. Verified desktop keyboard and pointer camera movement, reset, return and reload, mobile entry and return, the WebGL-disabled fallback, and same-origin loading for all six GLBs and twelve PBR maps.

## 2026-11-27 — Phase 1 foundation

- Initialized the App Router application with TypeScript, Tailwind, and static output.
- Added the AURA entry, session state, and the procedural room with bounded camera navigation.
- Established local asset delivery and centralized URL resolution.
- Created the project specification, architecture notes, roadmap, and contributor instructions.

### Validation commands

- `npm run lint` checks application source with ESLint.
- `npm run typecheck` checks TypeScript types.
- `npm run build` compiles and emits the production export to `out/`.
