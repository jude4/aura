# Development log

## 2026-11-28 — Phase 4 navigation and physics

- Added React Three Rapier 2.2.0 with a fixed 60 Hz kinematic capsule. Walk mode uses a roughly 1.67 m eye height, gravity and ground snapping, three movement speeds, keyboard or touch movement, and mouse lock or drag-look.
- Added four Guided viewpoints, accessible scene markers, and GSAP travel through the front aisle. Reduced motion applies destinations immediately. Help, Views, and Graphics pause navigation and release mouse capture.
- Passed all 16 `npm test` cases in Rapier 0.19.2. The tests cover grounded height, acceleration and stopping, sliding along a wall, and continuous clearance from glazing, containment boundaries, seating, the table, planters, hearth and bookcase.
- Passed `npm run lint`, `npm run typecheck`, and `npm run build`. Chromium loaded both routes from the production export and passed menu and marker navigation, guided camera travel, keyboard look, WASD and arrow movement, camera reset in both modes, mouse look, Escape and Help release, panel pause, speed selection, Graphics, and return to entry.
- At 390 × 844, checked the touch controls, reduced-motion guided navigation, and help overlay. Verified that disabling WebGL displays the still preview.

## 2026-11-27 — Phase 3 rendering and visual quality

- Compared matched 1440 × 900 Chromium renders from Phase 2 and Phase 3. Replaced the pink dawn reflections with the neutral-warm Lebombo indoor HDRI, tuned exposure and sunlight, and kept the alpine view clear through angle-dependent glass reflections. The ceiling reads brighter, the stone and linen are less pink, and the marble tabletop and leather show more distinct surface detail.
- Added local AO texture data, revised Blender furnishings, and kept the daylight rig independent of the finishes. The lighting uses ACES Filmic with sRGB output, filtered direct shadows, contact shadows, and localized pendant and hearth glow.
- Verified the five original GLBs by reimporting them in Blender 4.3.2 and decoded all twenty WebP PBR maps.
- Verified the Graphics panel on a 960 × 600 Chromium viewport with a device scale of 1.6. Balanced rendered 1296 × 810 and measured 1.3 FPS. High rendered 1536 × 960 and measured 0.3 FPS. The opening view reported 297 draw calls and 81,766 triangles in both profiles. These single samples used headless SwiftShader software rendering. Physical GPU performance remains unmeasured.
- Passed `npm run lint`, `npm run typecheck`, and `npm run build`. The static export includes both routes with byte-equivalent local assets.
- Browser checks passed for entry, direct room load and reload, keyboard and pointer orbit and zoom, camera reset, and return to entry. Checked the Graphics panel and room at 390 × 844 and verified the rendered still with WebGL disabled. Chromium loaded all six GLBs, twenty PBR maps, and the HDRI from the static host.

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
