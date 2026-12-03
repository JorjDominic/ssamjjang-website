# SSAMJANG EXPRESS

A Korean BBQ restaurant concept built with React, Vite, Three.js and React Three Fiber. One persistent 3D table connects five stations through native scrolling and accessible HTML overlays.

## Run locally

Use Node.js compatible with the installed Vite version, then run:

```sh
npm ci
npm run dev
```

`npm run build` creates the static production site in `dist/` and prints gzip sizes for each JavaScript chunk. Serve `dist/` through a static web server to preview production output.

## Explore the table

- **Grill:** drag or use rotation buttons; click a slice or use Flip; adjust doneness.
- **Build your ssam:** click a bowl or use its HTML button; wrap, unwrap or reset the combination.
- **Menu:** hover to lift plates, click to select dishes, or use the HTML list and Previous/Next buttons. Add dishes and a grill set to the table plan.
- **Branches:** choose a neighbourhood to update the procedural neon sign; Plan a visit carries that choice into the form.
- **Book a table:** valid form submission flares the hanging lamp and plays a synthesized bell when sound is on.

The form is a local demonstration: it validates details but does **not** send reservations. The menu, prices and branch addresses are illustrative. Connect a booking service separately before accepting real reservations.

Sound is opt-in. Pause motion is available throughout the world. Reduced motion uses camera cuts and static idle effects. Save-data, unavailable WebGL and context loss show the same content as plain sections. Rendering stops while the document is hidden; mobile uses fewer smoke and spark particles.

## Source map

- `src/data/site.js`: brand, copy, dishes, grill sets and branches.
- `src/three/stations.js`: camera positions, targets, field of view and station light colors.
- `src/hooks/useStationTimeline.js`: scroll progress, navigation, hash and resize synchronization.
- `src/components/Hero.jsx`: lazy scene loading after first paint, fallback, grill controls and opt-in audio.
- `src/three/Scene.jsx`: persistent world; objects share procedural geometry and instanced meshes.
- `src/three/objects/BranchSign.jsx`: generated canvas sign; no downloaded texture.
- `src/three/objects/TableLamp.jsx`: lamp sway and validation flare.
- `src/styles/world.css`: world overlays, preloader, responsive layout and fallback presentation.
- `ssamjjang.jpg`: supplied brand artwork, reused by the header, footer and favicon.

No added runtime dependencies, external model files, postprocessing, real-time shadows or HDR image files. The scene stays in a separate lazy JavaScript chunk. Canvas data attributes expose the current station, draw-call and triangle counts for local verification.

## Verification and budget

Production build verified with `npm run build` and the built site served through Vite preview. Browser checks covered the five station links, keyboard menu cycling, native bowl and meat picking, table-plan selection, wrapping, branch/form synchronization, invalid and valid form submissions, opt-in sound and bell synthesis, reduced motion, 390 x 844 layouts, a persistent canvas, the visibility pause handler, save-data / WebGL-unavailable fallbacks, and actual WebGL context loss with branch and ingredient state retained.

Gzipped JavaScript at completion: application **79.30 KB**, lazy scene **253.55 KB**, **332.85 KB total**, below the 450 KB target. The supplied logo is **16.17 KB**. Observed scene counters remained below 80 draw calls and 120,000 triangles (approximately 38 calls / 96,106 triangles in the full-table view). Vite reports a raw scene-chunk size warning; the compressed total meets the project budget.
