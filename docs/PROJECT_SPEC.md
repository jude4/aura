# Project specification

## Product direction

AURA presents a luxury mountain residence in the browser. The residence draws on alpine architecture and interiors, with expansive glazing, natural materials, and warm interior light.

## Phase 1 foundation

- Branded entry, full-screen WebGL, and bounded orbit controls with pointer, touch, and keyboard input.
- In-memory experience state, centralized local asset URLs, and loading and unavailable-rendering feedback.
- Static export and repeatable lint, TypeScript, and production build commands.

## Phase 2 scope

Phase 2 replaces the temporary scene with the original residence's main living room. The room uses plausible residential dimensions and includes a double-height ceiling, floor-to-ceiling panoramic windows, oak flooring and architectural panels, travertine, textured concrete, and a fireplace. A modular sofa, accent chairs, coffee table, rug, bookshelves, indoor plants, pendant lighting, and artwork furnish the space. Mountain and forest scenery is visible through the glazing.

### Acceptance criteria

- The room combines procedural architecture, detailed geometry authored in Blender, and locally served PBR materials.
- Furniture, decor, textures, and other distributed assets have documented provenance and applicable license terms.
- The branded entry leads to the authored room. Users can orbit, zoom, reset the view, and return to the entry screen.
- The scene works in a static export. AURA uses no database, authentication, persistent user preference storage, external asset storage, separate backend, or external AI integration.
- Validate the scene in a WebGL 2 browser and run lint, TypeScript, and production export checks.

## Phase 3 scope

Improve the visual quality of the same living room. The material pipeline uses sRGB albedo maps and linear normal, roughness, and ambient occlusion data. Glass preserves a clear view of the Alps with angle-dependent reflection. The daylight rig combines local HDR image-based lighting, a real-time directional sun, filtered direct shadows, and subtle contact occlusion. ACES Filmic tone mapping and sRGB output establish the photographic response.

- Provide Balanced and High graphics profiles and an on-demand diagnostics view.
- Compare matching browser captures, verify that entry, orbit, zoom, reset, and fallback remain usable, and run lint, types, and production export checks.

## Phase 4 scope

Explore the authored living room from eye height in Walk mode or move between predefined views in Guided mode.

- Walk mode supports WASD and arrow keys, mouse look with pointer lock, Escape to release capture, and touch movement with drag to look.
- Acceleration and deceleration smooth movement at the selected speed. A grounded capsule and simplified static geometry keep the player within the room and outside furniture footprints.
- Guided hotspots and the viewpoint picker share destinations. Camera travel uses GSAP, respects reduced motion, and supports orientation controls at each stop.
- Help describes each mode. Opening a panel clears movement and releases pointer lock.
- Verify movement, collisions, guided transitions, touch controls, and the static build.

Later phases cover additional rooms, interior customization, object interactions, weather, time-of-day controls, and simulated smart-home devices.
