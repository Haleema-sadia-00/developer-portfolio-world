# 3D Developer Portfolio World

![Hero screenshot of the running app](assets/hero.png)

**Live demo:** https://haleema-sadia-00.github.io/developer-portfolio-world/

![Short demo GIF captured from the running app](assets/demo.gif)

A 3D portfolio home for Haleema Sadia, software engineer. A stylised developer
island floats in a gradient sky, project portals orbit around it, and clicking
a portal opens the project details. Built as Project 13 (first flagship) of a
50-project portfolio playbook.

## Problem

Plain repo lists do not show modern frontend skill. Earlier projects worked
but looked static — no animation, no images, no 3D. This site is the visual
home that links to the best projects as they are built, with honest labels:
live demos, in-progress work, and clearly marked sample slots for planned
flagships. No invented users, metrics, testimonials or client names.

## Features

- **Real-time 3D scene** (Three.js + React Three Fiber + drei): developer
  island and desk built entirely from primitive geometry, floating clickable
  project portals with distinct glyphs, orbiting rings, 800-particle starfield,
  gradient sky dome, fog and soft shadows.
- **GSAP scroll camera**: scrolling toward the projects section dollies and
  pans the camera; sections reveal with ScrollTrigger.
- **Motion UI animation**: staggered hero typography, spring detail panel,
  filterable project grid, cursor glow on desktop.
- **Dark / light mode** with system-preference default and saved choice.
- **Mobile first**: adaptive camera and portal arc on narrow screens, capped
  pixel ratio, shadows off on small screens, touch-friendly portal chips as an
  accessible alternative to tapping 3D objects.
- **Reduced motion**: `prefers-reduced-motion` disables parallax, floating,
  scroll camera and UI animation.
- **WebGL fallback**: if WebGL cannot start, the hero explains and the full 2D
  project grid below still works.
- **Loading screen** with progress while the lazy-loaded 3D chunk downloads —
  hero text paints first.
- **Honesty tests**: the test suite fails if a "coming" project loses its
  sample label or gains a link, or if in-progress work claims to be live.

## Architecture

```mermaid
flowchart TD
    A[index.html] --> B[src/main.tsx]
    B --> C[src/App.tsx<br/>hero, grid, panel, theme]
    C -->|React.lazy after first paint| D[src/components/Scene.tsx<br/>R3F Canvas]
    D --> E[Island + desk<br/>primitive geometry]
    D --> F[Project portals<br/>raycast click / hover]
    D --> G[CameraRig<br/>pointer parallax]
    C -->|GSAP ScrollTrigger scrub| H[CameraState ref]
    H --> G
    C --> I[src/data/projects.ts<br/>single source of truth]
    I --> F
    I --> J[Project grid + filters]
    C --> K[Motion<br/>hero, panel, grid animation]
```

Key decisions:

- **One data file** (`src/data/projects.ts`) drives the 3D portals, the chips,
  the grid and the detail panel, so a project can never show different facts
  in different places.
- **3D chunk is lazy-loaded** after the hero paints, keeping first paint fast;
  the scene is ~249 kB gzip, the rest of the app ~170 kB gzip.
- **No external assets**: no models, textures, fonts or images are downloaded
  for the scene, so there is no licence risk and nothing to break offline.
  See [CREDITS.md](CREDITS.md).
- **WebGPU note**: the playbook asks for WebGPU with WebGL fallback. React
  Three Fiber's WebGPU path is still experimental, so v1 ships the stable
  WebGL renderer (with a 2D fallback if even that is unavailable) rather than
  risking a blank page. This is a deliberate, documented trade-off.

## Setup (5 minutes)

Requires Node.js 20+ (developed on Node 24).

```bash
git clone https://github.com/Haleema-sadia-00/developer-portfolio-world.git
cd developer-portfolio-world
npm install
npm run dev        # http://localhost:5173/developer-portfolio-world/
```

Checks:

```bash
npm run lint       # ESLint
npm test           # Vitest (14 tests)
npm run build      # typecheck + production build into docs/
npm run preview    # serve the production build
```

GitHub Pages deploys the committed `docs/` folder from `main`
(Settings → Pages → Deploy from a branch → `main` / `/docs`), so run
`npm run build` and commit `docs/` when publishing changes.

## Stack

React 19 · Vite 8 · TypeScript 6.0.3 (pinned below 7 because
typescript-eslint does not yet support TypeScript 7 — lint must keep working)
· Three.js 0.188 · @react-three/fiber 9.8 · @react-three/drei 10.7 ·
GSAP 3.15 · Motion 15 · Vitest 5 · ESLint 10 · GitHub Actions CI
(install → lint → test → build on every push).

## What was AI-assisted

This project was built with AI assistance (Muse) under my direction: I set the
playbook, approved the spec in [SPEC.md](SPEC.md), and review the result. The
architecture choices above are documented so I can explain and defend them.
Project data is real: two live demos, one in-progress Flutter app (TapMate,
not live, no users yet), and three labelled sample slots for planned
flagships.

## Contact

- Email: haleemaa.sadiaa.official@gmail.com
- GitHub: https://github.com/Haleema-sadia-00
- LinkedIn: https://www.linkedin.com/in/haleemaa-sadiaa
