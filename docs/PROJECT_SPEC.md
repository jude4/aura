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

Later phases cover additional rooms, advanced navigation, interior customization, object interactions, weather, time-of-day controls, and simulated smart-home devices.
