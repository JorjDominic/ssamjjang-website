# Project: lightweight 3D website (Three.js + Vite)

## Three.js skill priority

- `threejs-lightweight-3d` overrides every other `threejs-*` skill on conflicts.
- Use the other `threejs-*` skills only as API and technique reference.
- Never add postprocessing, physics, XR, audio, real-time shadows, HDRI, or antialiasing with a 2× pixel ratio unless I explicitly ask.
- Before adding any dependency or asset, state its size cost and ask first.

## Workflow

- After changes, run `npm run build` and report the gzipped JS bundle size.
- Keep the scene in its own module, dynamically imported after first paint.
