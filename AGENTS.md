# Project: lightweight 3D website (Three.js + Vite)

## Three.js rules

- Keep the site lightweight. Prefer procedural geometry before adding assets.
- Use the other Three.js skills as API and technique references.
- No postprocessing, physics, XR, real-time shadow maps, or HDRI. Add audio only when explicitly requested.
- Use at most three lights and keep device pixel ratio at or below 1.5.
- Avoid allocations in frame loops. Reuse vectors, matrices, and other temporary objects.
- Pause rendering and animation when the page is hidden or the scene is off-screen.
- Before adding a dependency or asset, state its size cost and ask for approval.

## Workflow

- Keep the 3D scene in its own module and dynamically import it after first paint.
- After changes, run `npm run build` and report gzipped JavaScript per chunk.
