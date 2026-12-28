# Abdul Baseer — Portfolio

Personal portfolio for **Abdul Baseer** — Platform Support Engineer, Full-Stack Developer, and Graphic Designer based in Karachi, PK.

## Highlights

- **Dual Hardware Editions:** Zero-flash **Terracotta Clay & Espresso (Light default)** and **Obsidian Field (Dark)** with native View Transitions radial iris switching and distinct hover physics per theme.
- **Interactive 3D Mechanical Keyboard + CLI Hero:** Code-split Three.js halftone mechanical keyboard with real-time Dark/Light GLSL shader morphing, mechanical click audio, live Telemetry HUD, and interactive `BASEER // CLI`.
- **11 Curated Sections:** Split-curtain Boot Preloader, Hero, Scrubbed Kinetic Ribbon, About Manifesto, Monumental Sticky 3D Stacking Work Deck, Capabilities Patchbay, Scroll-Scrubbed Engineering Playbook Dial, Interactive CLI/OSINT/CIDR/Token Lab, 16-Key Tactile Toolchain Deck, Scroll-Drawn Career Journey, The Bench & Rig Spec Sheet, 52-Week GitHub Heatmap & Starred Repos, Contact Signal Finale, and `ScrambleText` Footer.
- **Global `⌘K` Command Palette & Low-End Device Optimization:** Adaptive 4-tier performance gating, code-split WebGL with Lite fallback, and native scroll on mobile/touch.

## Stack

- React 19 + TypeScript + Vite 8 + Tailwind CSS v4
- Three.js (code-split) + GSAP ScrollTrigger + Framer Motion + Lenis + Lucide React

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Lint

```bash
npm run lint
npm run build
```

## Deploy to Vercel

Pre-configured via `vercel.json` (Vite framework preset, immutable asset/font caching, security headers, and SPA rewrites preserving `/resume.pdf` and static assets). Import this repository directly in Vercel with root directory `.`.
