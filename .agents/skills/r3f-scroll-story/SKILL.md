---
name: r3f-scroll-story
description: Architecture and checklist for the portfolio 3D scroll story (PC to explode to neural net to two streams to three clusters) built with react-three-fiber and GSAP ScrollTrigger. Use when editing anything in the canvas, particle shaders, stage positions, scroll mapping, or 3D fallbacks.
---

# 3D scroll story

Also read the installed skills `r3f-best-practices`, `gsap-react`, `gsap-scrolltrigger` before editing, and verify library versions against package.json.

Architecture (do not drift from this):
- ONE fixed `<Canvas>`, loaded with `next/dynamic` (`ssr: false`), after first paint. HTML content stays real DOM above it with a readable scrim.
- ONE `THREE.Points` + `ShaderMaterial`. Five precomputed position attributes (PC, explode, net, streams, clusters). The vertex shader blends adjacent stages from a single `uProgress` uniform using smoothstep and a per-particle delay.
- Scroll progress comes from ScrollTrigger using SECTION BOUNDARIES (not fixed pixel values), written to a ref/uniform. No React state updates per frame. Recompute on resize and refresh.
- Use `useGSAP` or `gsap.context()` so every trigger is killed on unmount.
- Expose the current stage as `document.documentElement.dataset.stage` so e2e tests can assert state deterministically.
- Position generators are pure and seeded (deterministic) so unit tests can check counts and NaN.

Quality and fallbacks (all required):
- ~20k particles and DPR cap 2 on desktop; ~6k and cap 1.5 on mobile or coarse pointer; step quality down with a performance monitor.
- Pause rendering when the tab is hidden.
- `prefers-reduced-motion`, no WebGL, or context loss: static gradient/SVG fallback with the same content.
- Dispose geometries, materials, textures on unmount. Error boundary around the canvas.
- Raycast hit-targets on the net open project cards, but cards must work fully without 3D (keyboard and touch).

Checklist after every change: no console warnings, no leaks across navigation, stage attribute correct at each section, text readable at 390px and 1440px, fallback renders with reduced motion.
