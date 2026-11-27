# Architecture

## Project layout

| Location | Responsibility |
| --- | --- |
| `src/app/` | Next.js App Router entry point, metadata, and shared Tailwind styles |
| `src/features/experience/` | Entry, in-room interface, animation, and session store |
| `src/features/experience/scene/` | React Three Fiber canvas, camera controls, lighting, living room architecture, furnishings, and landscape |
| `src/lib/assets.ts` | URL resolution for files under `public/assets` |
| `scripts/blender/` | Python source for the original modeled furnishings |
| `public/assets/` | Static assets delivered with the export |
| `docs/` | Scope, architecture, roadmap, and development history |

## Experience lifecycle

The App Router exports the entry route as static HTML and JavaScript. The client-side experience owns the transition into the room. GSAP animates the entry interface with reduced-motion support, and Lucide supplies interface icons. Tailwind and shared styles handle layout and presentation.

The scene loads on the client. React Three Fiber connects React to the Three.js renderer, and Drei provides orbit controls. `ExperienceCanvas.tsx` owns the perspective camera and lighting. Orbit and zoom bounds keep the camera within useful living room viewpoints. A camera reset restores the authored starting view.

The Zustand store in `src/features/experience/store.ts` exposes the active experience screen and a camera reset signal. The interface passes the reset signal to the scene. Continuous camera motion stays in the scene, where it can update without rerendering the interface. Reloading restores the initial entry state.

## Living room

`LivingRoom.tsx` composes `Architecture.tsx` and `Furnishings.tsx`. Architecture defines the room shell, openings, floor and wall materials, and built-in details. Furnishings places Blender models and decor in the room. `Landscape.tsx` wraps the alpine forest and mountain panorama around a 65 m radius surface beyond the glazing. The panorama supports the room's bounded camera with limited depth parallax.

Scene dimensions use metres. The room spans approximately 11.2 × 8.8 m with a 6.2 m double-height ceiling. PBR materials provide local surface maps for key architectural finishes. A local HDR image supplies ambient light and reflections, and the entry image is an original generated exterior concept.

## Assets and deployment

Use paths relative to `public/assets` when calling `assetUrl`. The same build-time base path applies to the exported App Router site and these URLs. Keep the production export and its asset folders together so a static host can serve them without a separate service. [Asset registry](ASSET_REGISTRY.md)

### Regenerate the original furnishings

Run this from the repository root with Blender 4.3.2 available. The script exports the GLB models to `public/assets/models/`.

```sh
blender -b -t 2 --factory-startup --python-exit-code 1 --python scripts/blender/create_furnishings.py
```

The browser loads the exported GLBs in development and production. `npm run build` includes them in the static output.
