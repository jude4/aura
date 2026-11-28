# Roadmap

## Phase 1 — Project foundation

- Establish the static Next.js application, TypeScript, styling, dependencies, and shared experience state.
- Create the AURA entry and a lit, navigable temporary room.
- Centralize asset URLs and verify the local and production workflows.

## Phase 2 — Main living room

- Replace the temporary room with the authored double-height living room and panoramic alpine outlook.
- Establish a browser asset pipeline for procedural architecture, Blender models, licensed local textures, and decor.
- Validate the furnished room, bounded camera views, and production static export.

## Phase 3 — Photorealistic rendering and visual quality

- Refine the living room's PBR finishes, glazing, daylight, local reflections, and shadow detail.
- Establish the ACES/sRGB output pipeline and a daylight rig whose lights can be adjusted separately from materials.
- Compare matching browser captures and verify graphics profiles with live render diagnostics.

## Phase 4 — Navigation and physics

- Add first-person walking and Rapier collision geometry to the living room.
- Add guided viewpoints, scene hotspots, and GSAP camera travel.
- Support keyboard, mouse, and touch inputs with help and panel-aware input handling.

## Phase 5 — Atmosphere and simulated home controls

- Introduce weather and time-of-day changes.
- Connect lighting and simulated smart-home devices to the scene.
- Refine performance and accessibility across the complete experience.

## Phase 6 — Interior customization

- Reusable furniture and material configuration system using Zustand state.
- Dynamic material finishes for walls, floors, sofas, chairs, and curtains.
- Six coherent interior design presets: Contemporary, Scandinavian, Japandi, Industrial, Minimalist, Luxury Modern.
- Minimal customization panel for selecting presets, materials, and colors.
- Dynamic furniture rendering and configuration.

## Later work — Additional rooms and interior interactions

- Author additional rooms and connect their navigation.
- Add drag/transform gizmos for direct in-scene object movement and rotation.

