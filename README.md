# SSAMJANG

SSAMJANG brings together its Korean Restaurant, Express, and Express Mart in a React and Vite site. The hero presents a grill, a plated meal, and a snack shelf. Select a model or its link to enter that business, or scroll through the pinned story. Each business panel pairs the scene with its introduction and cover photo.

## Run locally

```sh
npm ci
npm run dev
```

Run `npm run build` to create the static site in `dist/` and see gzip sizes by chunk. Use a static server to preview the built site.

## Explore the site

- **Restaurant:** Sear or flip individual pork belly cuts on the grill. HTML buttons also operate the grill, and sizzling audio is opt-in.
- **Express:** Reveal the meal, explore its illustrated ingredients, and set it back onto the tray.
- **Mart:** Select an illustrated package, rotate it for a closer look, and return it to the shelf.
- **Finale:** Revisit any business or jump to locations and the menu.

The site supports cream and dark themes. Reduced motion simplifies camera transitions and disables decorative title motion. On save-data, WebGL failure, or context loss, the business information remains available in HTML. Site data lives in `src/data/site.js`. Unpublished business details are omitted.

## Code and assets

- `src/components/Hero.jsx` loads the scene after first paint. `src/three/SceneCanvas.jsx` owns the lazy canvas.
- `src/three/HeroModels.jsx` renders the supplied `korean_bbq_v3.glb` grill with a procedural fallback, plus the meal and shelf.
- `src/three/heroStory.js` and `src/hooks/useStationTimeline.js` coordinate model framing, scrolling, and business panels.
- Public cover photos live at `public/photos/cover-{restaurant|express|mart}.webp`. Export WebP in the original aspect ratio, at a maximum of 1600 pixels wide, with a target of 120 KB each. Original JPEGs live in `photos-source/` outside the public directory.
- Photo ball thumbnails use `public/photos/{restaurant|express|mart}-N.webp` (for example, `restaurant-1.webp`). Export thumbnails as 512 × 512 center crops at about 40 KB each. Full images use the same stem with `-full`, such as `restaurant-1-full.webp`. Vite discovers thumbnails by filename and excludes the full-size versions.
