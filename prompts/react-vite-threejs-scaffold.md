# React + Vite + Three.js scaffold

Scaffold a React + Vite + Three.js project. STRUCTURE ONLY, not the full website.
Follow the `threejs-lightweight-3d` skill.

## Do

1. Create the Vite React project (JavaScript) in the current folder.
2. Install only: react, react-dom, three, @react-three/fiber.
   Do NOT install drei, postprocessing, physics, GSAP, Tailwind, or anything else.
3. Create exactly this folder structure:

```text
src/
├── main.jsx
├── App.jsx
├── styles/
│   ├── global.css
│   └── layout.css
├── components/
│   ├── Nav.jsx
│   ├── Hero.jsx
│   ├── Section.jsx
│   └── Footer.jsx
├── three/
│   ├── SceneCanvas.jsx
│   ├── Scene.jsx
│   ├── objects/
│   │   ├── HeroBlob.jsx
│   │   └── Particles.jsx
│   ├── shaders/
│   │   ├── blob.vert.glsl
│   │   └── blob.frag.glsl
│   └── rig/
│       └── CameraRig.jsx
├── hooks/
│   ├── useScrollProgress.js
│   ├── usePointer.js
│   ├── useReducedMotion.js
│   └── useInView.js
└── utils/
    ├── damp.js
    └── device.js
public/
└── favicon.svg
```

## Rules

- Every file is a minimal placeholder: a named export or default export plus a
  one-line comment saying what the file will do. No real logic yet.
- Components return simple placeholder markup (e.g. `<div>Nav</div>`).
- `App.jsx` renders the DOM components only. Do NOT mount the 3D canvas yet.
- No shaders, scene objects, animation, or styling beyond a basic CSS reset.
- Make sure `npm run dev` and `npm run build` both succeed.

## Finish by

- Printing the final folder tree.
- Listing installed dependencies.
- Stopping. Do not build features until I give the next prompt.
