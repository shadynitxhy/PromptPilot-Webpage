# PromptPilot

An ultra-premium cinematic AI product website for the PromptPilot browser extension.

## Design Philosophy

- **Matte black environment** with deep luxury minimalism
- **Restrained gold/orange accents** (#c9a96e)
- **Aggressive whitespace** and elegant typography
- **Cinematic pacing** with slow, luxurious motion
- **Soft ambient lighting** and subtle grain texture
- **Editorial composition** throughout

## Architecture

Each scene follows: **ENTER → ACTIVE → EXIT → REMOVE**

Only ONE cinematic focus exists at a time. No overlapping layers, no ghosted typography, no layer collisions.

### Scenes

1. **Hero** — Minimal cinematic intro with large typography
2. **Raw Thought** — Unfinished, messy human input
3. **Refinement Process** — Scroll-controlled transformation (GSAP ScrollTrigger pinned)
4. **Refined Output** — Polished, structured result
5. **Ending** — Quiet cinematic finish with CTA

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Framer Motion (transitions)
- GSAP + ScrollTrigger (scroll-controlled scan line)
- Lenis (smooth scrolling)
- Lucide React (icons)

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Project Structure

```
promptpilot/
├── src/
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── HeroScene.tsx
│   │   ├── RawThoughtScene.tsx
│   │   ├── RefinementScene.tsx      # GSAP ScrollTrigger pinned section
│   │   ├── RefinedOutputScene.tsx
│   │   └── EndingScene.tsx
│   ├── hooks/
│   │   └── useLenis.ts              # Smooth scroll + GSAP sync
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── public/
│   └── favicon.svg
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
└── README.md
```

## Key Features

- **Scroll-controlled refinement**: The scan line and text transformation are tied directly to scroll progress via GSAP ScrollTrigger
- **Smooth scrolling**: Lenis provides buttery-smooth scroll with GSAP ticker integration
- **Subtle grain overlay**: Fixed SVG noise texture at 3% opacity for cinematic film feel
- **Ambient glows**: Soft, breathing radial gradients that shift subtly
- **Responsive**: Typography scales with `clamp()`, layouts remain clean on mobile
- **No over-engineering**: Clean, simple code. No massive GSAP timelines. No stacked pinned scenes.
