# AURA

AURA is a static, immersive web experience set in a contemporary alpine residence. The double-height living room looks out across an alpine landscape through panoramic glazing. Phase 3 refines its real-time materials, lighting, and shadows.

## Run locally

Use Node.js 22.13 or newer within the 22.x line, or Node.js 24 and newer. Use npm 10.5.1 or newer.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000` and select **Explore the living room**, or go directly to `http://localhost:3000/living-room/`. Drag to orbit and use the mouse wheel or a two-finger pinch to zoom. Focus the room with Tab and use the arrow keys to orbit and + or − to zoom. **Reset view** restores the original camera. The page shows a still rendered from the scene during loading or when interactive 3D is unavailable. Interactive viewing requires WebGL 2.

Open **Graphics** to choose Balanced or High and inspect render size, draw calls, and triangles. The panel briefly samples frame rate when opened or when quality changes. Balanced is the default each time the room opens. Both profiles render on demand so the scene can rest while idle.

## Verify and deploy

```sh
npm run lint
npm run typecheck
npm run build
```

The build creates a static site in `out/`. Serve that directory from a static host that supports directory indexes. To check the export locally, run `python3 -m http.server 4173 --directory out` and open `http://localhost:4173`. The room's direct URL at `http://localhost:4173/living-room/` serves `out/living-room/index.html`.

Set `NEXT_PUBLIC_BASE_PATH` at build time for a subdirectory deployment. For example, `NEXT_PUBLIC_BASE_PATH=/aura npm run build` builds for a host that serves the contents of `out/` under `/aura/`.

### Deploy to Vercel

Import `jude4/aura` as a GitHub project in Vercel. Keep the root directory at the repository root and use `main` as the production branch. The configuration uses the Other preset to publish `out/` and preserves the trailing slash for nested routes such as `/living-room/`. Use Node.js 24.x and leave `NEXT_PUBLIC_BASE_PATH` unset for the default Vercel domain. The deployment requires no secrets or Blender installation. [Vercel configuration](vercel.json)

## Work on the scene

The export includes the bundled GLB files. Run the Blender script described in the architecture notes when regenerating the original furnishings. [Architecture](docs/ARCHITECTURE.md)

## Project documentation

- Product scope and current acceptance criteria. [Project specification](docs/PROJECT_SPEC.md)
- Application structure, rendering, and assets. [Architecture](docs/ARCHITECTURE.md)
- Asset provenance, licensing, and local paths. [Asset registry](docs/ASSET_REGISTRY.md)
- Planned phases and feature boundaries. [Roadmap](docs/ROADMAP.md)
- Implementation and validation history. [Development log](docs/DEVELOPMENT_LOG.md)
- Conventions for repository work. [AGENTS.md](AGENTS.md)
