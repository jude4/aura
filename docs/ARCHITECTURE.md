# Architecture

## Project layout

| Location | Responsibility |
| --- | --- |
| `src/app/` | Static routes for `/` and `/living-room/`, metadata, and shared Tailwind styles |
| `src/features/experience/` | Entry, in-room interface, animation, and camera reset store |
| `src/features/experience/scene/` | React Three Fiber canvas, camera controls, lighting, living room architecture, furnishings, and landscape |
| `src/lib/assets.ts` | URL resolution for files under `public/assets` |
| `scripts/blender/` | Python source for the original modeled furnishings |
| `public/assets/` | Static assets delivered with the export |
| `docs/` | Scope, architecture, roadmap, and development history |

## Experience lifecycle

The App Router exports `/` and `/living-room/` as separate static pages. `Entry.tsx` links to the room, and `Experience.tsx` links back to the entry. Visitors can open or reload the room directly. GSAP animates the entry interface with reduced-motion support, and Lucide supplies interface icons. Tailwind and shared styles handle layout and presentation.

The scene loads on the client. The room page displays a captured render of the opening viewpoint while it loads. If the renderer fails, the still remains visible with a status message and alternate text. React Three Fiber connects React to the Three.js renderer, and Drei provides orbit controls. `ExperienceCanvas.tsx` owns the perspective camera and renderer configuration. Orbit and zoom bounds keep the camera within useful living room viewpoints.

The Zustand store in `src/features/experience/store.ts` supplies the camera reset signal. Reset and room reload both restore the authored starting view. Continuous camera motion stays in the scene, where it can update without rerendering the interface.

## Living room

`LivingRoom.tsx` composes `Architecture.tsx` and `Furnishings.tsx`. Architecture defines the shell, corner glazing, jointed concrete, paneled fireplace, illuminated oak library, and mezzanine gallery. Furnishings places the Blender seating, table, rug, and ficus. `Landscape.tsx` places paving and railings immediately outside the glazing, with the alpine forest and mountain panorama on a 65 m radius surface beyond. The distant panorama has limited depth parallax.

Scene dimensions use metres. The room spans approximately 11.2 × 8.8 m with a 6.2 m double-height ceiling. PBR materials provide local surface maps for key architectural finishes. The entry image is an original generated exterior concept.

## Rendering

`RoomLighting.tsx` sets the exposure, local Lebombo HDR environment and directional sunlight independently of surface materials. The sun casts filtered PCF shadows from a reusable depth map. Contact shadows add low-level grounding around furnishings. If future time-of-day or object movement changes shadow casters, invalidate the direct shadow map at the same time.

The renderer uses ACES Filmic tone mapping with sRGB output and explicit exposure. Standard and physical materials consume sRGB albedo and linear OpenGL normals, roughness and AO. The oak has a satin clearcoat, furnishings include fabric sheen and textured leather and foliage, and the tabletop uses scanned marble with continuous bevel UVs. Thin architectural glass composites the view through the pane with angle-dependent HDR reflections. The hearth and pendant supply localized emissive glow.

| Graphics profile | Device pixel ratio cap | Sun shadow resolution |
| --- | --- | --- |
| Balanced | 1.35 | 1024² |
| High | 1.85 | 2048² |

The canvas renders on demand in both profiles. The Graphics panel samples the completed frame's draw calls, triangles and buffer size and briefly measures consecutive frames when opened or when quality changes. This reports the active browser's rendering conditions. The profile is held in memory while the room is mounted.

## Assets and deployment

Use paths relative to `public/assets` when calling `assetUrl`. The same build-time base path applies to the exported routes and asset URLs. The entry and room export to `out/index.html` and `out/living-room/index.html`. Next.js and Vercel both use trailing slashes so navigation and direct requests use the same nested route. Keep the production export and its asset folders together when deploying. [Asset registry](ASSET_REGISTRY.md)

### Regenerate the original furnishings

Run this from the repository root with Blender 4.3.2 available. The script exports the GLB models to `public/assets/models/`.

```sh
blender -b -t 2 --factory-startup --python-exit-code 1 --python scripts/blender/create_furnishings.py
```

The browser loads the exported GLBs in development and production. `npm run build` includes them in the static output.
