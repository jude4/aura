# Working on AURA

AURA is a static, browser-based architectural experience. Phase 4 covers walking and guided navigation in the main living room. Use the phase boundaries to keep work within the requested scope. [Roadmap](docs/ROADMAP.md)

## Development

- Install the locked dependencies with `npm ci`.
- Run the local site with `npm run dev`.
- Run `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build` before handing off changes.
- The production export is written to `out/`.

## Project conventions

- Keep App Router files in `src/app` and experience code in `src/features/experience`.
- Keep WebGL rendering and camera controls in the experience's `scene/` directory. Keep DOM navigation, instructions, loading, and error feedback available as regular HTML.
- Keep Rapier colliders and guided viewpoints aligned with the visible room. Recheck walking clearance and guided camera paths after changing architecture or furniture footprints.
- Put served source assets in `public/assets` and reference them through `src/lib/assets.ts`. Update the registry with exact local paths, sources, and licenses when assets change. [Asset registry](docs/ASSET_REGISTRY.md)
- Use metres for scene geometry. Keep original modeling scripts in `scripts/blender` and export their runtime GLBs to `public/assets/models`.
- Use Zustand for session state shared between the interface and scene. Keep per-frame Three.js state with the scene and its controls.
- Maintain static export compatibility and local asset delivery. AURA uses no database, authentication, persistent preferences, backend services, or external AI integration.
- When changing rendering or controls, check entry, camera movement, reset, and return in a WebGL 2 browser. When changing navigation, also check collisions, pointer-lock release, panel input, guided transitions, reduced motion, and a narrow touch viewport.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
