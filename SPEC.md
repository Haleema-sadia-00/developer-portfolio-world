# SPEC — Project 13: 3D Developer Portfolio World

Status: Awaiting Haleema's OK (per PLAYBOOK.md, no build before approval)
Repo name (proposed, new repo only): `developer-portfolio-world`
Note: This is a brand-new repo. Existing repos (Portfolio, profile README, TapMate, etc.) will not be touched, per Haleema's 21 Dec correction. The playbook's "audit existing 13 repos" line is therefore out of scope unless she reopens it.

## User
- Recruiters and clients opening Haleema's GitHub from a job application (30-second first impression).
- Haleema herself, sharing one live link on LinkedIn/CV instead of a plain repo list.

## Problem
Her current live projects (task-board-react, ecommerce-storefront-react) work but look plain: no animation, no images, no 3D. They do not show modern frontend skill. This flagship is the visual home that links to the best projects as they are built.

## Features (v1)
1. Full-screen 3D scene: a stylised developer desk/island built from primitive geometry + one CC0 model if licence-clean, floating project cards in 3D space, soft shadows, fog, gradient sky.
2. Orbit/pointer parallax with damping; scroll-driven camera move between sections (GSAP ScrollTrigger) with reduced-motion fallback.
3. Clickable 3D project portals (raycasting) opening HTML detail panels: title, stack, live demo + repo links. Real projects only (task board, storefront first; sample entries clearly labelled "sample").
4. Animated hero typography (Motion), staggered section reveals, custom cursor glow on desktop only.
5. Dark/light mode toggle, one colour system, mobile-first layout; 3D quality scales down on small screens / low-power devices, WebGL fallback message + 2D project grid if WebGL unavailable.
6. Loading screen with progress (quality gate for 3D pages).
7. About/skills/contact sections with official email haleemaa.sadiaa.official@gmail.com, GitHub and LinkedIn links. Honest wording: TapMate in progress, no invented users/metrics/testimonials.

## Stack (current stable, checked on npm registry 22 Dec 2026)
- React 19.3.1, Vite 8.4.5, TypeScript 7.1.2
- Three.js 0.188.0, @react-three/fiber 9.8.2, @react-three/drei 10.7.9
- GSAP 3.15.1 (scroll), Motion 15.0.3 (UI animation)
- Vitest 5.1.2 for unit tests, ESLint + Prettier, GitHub Actions CI (install, lint, test, build)
- Deploy: GitHub Pages from docs/ build output (same proven route as previous two repos)
- WebGPU: renderer feature-detect with WebGL fallback per playbook visual standard; if WebGPU path risks stability in R3F, ship WebGL first and note it honestly in README.

## 3D and image plan
- Scene built mostly from code (boxes, spheres, torus, instanced particles/stars) so no licence risk; any external model only from Poly Haven/Kenney CC0, recorded in CREDITS.md with source URL.
- Compressed textures only; total initial payload budget < 3 MB, lazy-load 3D chunk after hero text paints.
- Images: real screenshots of the finished app for README hero; short GIF captured from the real app; generated art only if labelled as generated.
- Animation: GSAP scroll camera + Motion UI, prefers-reduced-motion respected (static camera, no parallax).

## Quality gate (playbook)
- Live demo opens without sign-up, works on phone.
- Lighthouse 70+ performance (3D page) with loading screen, 85+ accessibility.
- Tests pass in CI; lint clean.
- README lets a stranger run it in 5 minutes: hero image, live link, GIF, problem, features, architecture diagram, setup, AI-assisted note, asset credits.
- No secrets/.env committed; sample data labelled; no fake metrics or commit dates.

## Risks
- 3D performance on low-end phones → adaptive pixel ratio, instancing, quality toggle, 2D fallback grid.
- Bundle size hurting Lighthouse → code-splitting, lazy 3D, compressed assets.
- R3F/Three version churn → pin exact versions, verify build before publish.
- Scope creep (full game-like world) → v1 is one scene + portals + sections; extra rooms are later versions.

## Publish flow (needs Haleema's approval)
Build locally in small commits → quality gate results shown → only then create public repo (browser route, since connector cannot create repos), push, enable Pages, share live link.
