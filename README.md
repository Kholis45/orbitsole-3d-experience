# Orbitsole Studio

**Agency-grade Web 3D Full Interactive Experience for footwear & physical product brands.**

[![Next.js](https://img.shields.io/badge/Next.js-16.4-black?logo=next.js)](https://nextjs.org/)
[![React Three Fiber](https://img.shields.io/badge/R3F-9.8-blue?logo=react)](https://docs.pmnd.rs/react-three-fiber)
[![GSAP](https://img.shields.io/badge/GSAP-3.15-green?logo=greensock)](https://gsap.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)](https://typescriptlang.org/)
[![License](https://img.shields.io/badge/License-Dual--License-orange)](LICENSE.md)

---

## 🎯 What Is This?

Orbitsole Studio is a **production-ready boilerplate** for building cinematic, interactive 3D product experiences that sell for **$4,000–$10,000+** per client project.

**Out of the box you get:**

| Feature | Description |
|---------|-------------|
| 🎬 **Scrollytelling** | 4-chapter GSAP + Lenis camera choreography synced to scroll |
| 🔧 **Exploded View** | Smooth 0–100% separation of all 11 product components |
| 🎨 **Real-time Configurator** | Per-part color picker, 6 PBR material presets, lighting studio |
| 📍 **Interactive Hotspots** | 15 spatial pins with technical spec cards |
| 🔗 **Shareable URLs** | Zod-validated config state in query params |
| 📸 **PNG Export** | 2× DPI, watermarked, one-click download |
| ⌨️ **Keyboard Shortcuts** | E (explode), R (reset), 1/2/3 (colorways), arrows (chapters), ⌘Z (undo) |
| 📱 **Mobile Optimized** | 60 FPS target, adaptive DPR, reduced-motion fallback |
| 🖼️ **Static Fallback** | SVG preview when WebGL unavailable |
| 📦 **< 5 MB GLB** | Draco + Meshopt compressed, 60k triangle budget |

---

## 🚀 Quick Start

```bash
# Prerequisites: Node.js 20+, pnpm 9+
pnpm install
pnpm dev
```

Open `http://localhost:3000` — the procedural shoe renders immediately (no GLB required).

---

## 📁 Project Structure

```
orbitsole-studio/
├── public/
│   └── models/orbitsole.glb          # Drop your optimized GLB here
├── src/
│   ├── app/
│   │   ├── globals.css               # Design tokens → CSS vars, glassmorphism
│   │   ├── layout.tsx                # Metadata, fonts, viewport
│   │   └── page.tsx                  # Main experience (chapters + canvas + configurator)
│   ├── components/
│   │   ├── canvas/
│   │   │   ├── ModelViewer.tsx       # R3F canvas, HDRI, shadows, fallback
│   │   │   ├── ProceduralShoe.tsx    # 11-part procedural fallback (Three.js primitives)
│   │   │   ├── CameraRig.tsx         # GSAP scroll-driven camera choreography
│   │   │   ├── Hotspots.tsx          # 3D spatial pins + spec cards
│   │   │   └── PerformanceMonitor.tsx # Adaptive DPR, FPS monitoring
│   │   ├── providers/
│   │   │   └── SmoothScrollProvider.tsx # Lenis + GSAP ScrollTrigger sync
│   │   └── ui/
│   │       ├── ChapterOverlay.tsx    # Editorial text + floating nav
│   │       └── StudioConfigurator.tsx # Glassmorphic dock panel
│   ├── lib/3d/
│   │   ├── colorways.ts              # Zod schemas: colorways, materials, parts, lighting
│   │   └── loader.ts                 # GLTF loader (Draco/Meshopt) + mesh mapping
│   ├── store/
│   │   └── useConfiguratorStore.ts   # Zustand: state, history, URL encode/decode, PNG export
│   └── styles/
│       └── tokens.ts                 # Design tokens (colors, type, spacing, shadows)
├── docs/
│   ├── design/
│   │   ├── brief.md                  # Brand identity, product spec, 3 colorways
│   │   └── copy.md                   # 4-chapter narrative + UI labels
│   ├── 3d/
│   │   ├── part-names.md             # 11 mesh names + explode vectors (Blender export guide)
│   │   └── export-guide.md           # Blender → GLB checklist
│   ├── handoff/
│   │   └── customization-guide.md    # 1-hour rebrand/model-swap guide
│   └── sales/
│       └── packages-and-pitch.md     # $4K–$10K+ tiers, discovery checklist, outreach templates
├── scripts/
│   └── 3d-check.ts                   # Validates GLB: size, tris, mesh names, textures
├── package.json
├── tsconfig.json
├── LICENSE.md                        # Dual-license (Client + Boilerplate)
└── README.md
```

---

## 🛠️ Customization Guide

**Full guide:** [`docs/handoff/customization-guide.md`](docs/handoff/customization-guide.md)

### 1. Swap the 3D Model
```bash
# 1. Export from Blender (see docs/3d/export-guide.md)
# 2. Place at public/models/orbitsole.glb
# 3. Validate
pnpm 3d:check
```

### 2. Update Brand Colors
```typescript
// src/styles/tokens.ts
color: {
  studio: {
    light: { bg: { primary: '#YOUR_BG' }, text: { primary: '#YOUR_TEXT' } },
    dark:  { bg: { primary: '#YOUR_BG' }, text: { primary: '#YOUR_TEXT' } },
  }
}
```

### 3. Define Colorways
```typescript
// src/lib/3d/colorways.ts
export const SIGNATURE_COLORWAYS: Colorway[] = [
  { id: 'myColorway', label: 'My Colorway', colors: { upper: '#HEX', ... } }
]
```

### 4. Edit Camera Chapters
```typescript
// src/components/canvas/CameraRig.tsx
export const CHAPTERS: ChapterConfig[] = [
  { id: 'hero', keyframes: [{ position: [0,0.18,1.1], target: [0,0.06,0], fov: 45 }, ...] }
]
```

### 5. Rewrite Narrative
```typescript
// src/components/ui/ChapterOverlay.tsx
export const CHAPTER_COPY: ChapterCopy[] = [
  { id: 'hero', headline: 'Your Headline', body: 'Your story...' }
]
```

---

## 📦 Build & Deploy

```bash
# Production build
pnpm build

# Preview production build locally
pnpm start

# Deploy to Vercel (recommended)
vercel --prod

# Or Cloudflare Pages / Netlify / any static host
# Output: .next/static + public/
```

---

## ✅ Pre-Delivery Checklist

- [ ] `pnpm 3d:check` passes (GLB ≤ 5 MB, ≤ 60k tris, 11 meshes)
- [ ] `pnpm build` — zero TypeScript/ESLint errors
- [ ] Lighthouse Performance ≥ 90 (desktop)
- [ ] 60 FPS on mid-range GPU (test `PerformanceMonitor` debug overlay)
- [ ] Reduced-motion fallback works (`prefers-reduced-motion: reduce`)
- [ ] WebGL fallback displays static SVG preview
- [ ] Share URL restores exact configuration
- [ ] PNG export downloads correctly (2× DPI, watermarked)
- [ ] All keyboard shortcuts functional
- [ ] Mobile touch scroll + pinch zoom works

---

## 💰 Business Model

| Tier | Price | Deliverables |
|------|-------|--------------|
| **Signature Launch** | $4,000 | Scrollytelling (4 chapters), 3 colorways, studio lighting |
| **Interactive Studio** | $6,500 | + Configurator, exploded view, hotspots, share URLs, PNG export |
| **Flagship Experience** | $10,000+ | + Multi-product, custom lighting, audio, cinematic transitions, white-label |

**Boilerplate License:** $199 (single) / $349 (unlimited) via Polar.sh — MIT with attribution.

See [`docs/sales/packages-and-pitch.md`](docs/sales/packages-and-pitch.md) for discovery checklist, outreach templates, objection handling.

---

## 📄 License

**Dual-license model:**

1. **Client Project License** — Delivered work: client owns customization, perpetual commercial use, no boilerplate redistribution.
2. **Boilerplate License (MIT)** — Source code: $199/$349, attribution required, no reselling raw boilerplate.

See [`LICENSE.md`](LICENSE.md) and [`THIRD-PARTY-LICENSES.md`](THIRD-PARTY-LICENSES.md) for full terms.

---

## 🤝 Contributing

This is a commercial boilerplate — PRs welcome for bug fixes only.

- Bug reports: GitHub Issues
- Security: security@orbitsole.studio
- Feature requests: Not accepted (opinionated stack)

---

## 🙏 Credits

- **Three.js / React Three Fiber / Drei** — pmnd.rs
- **GSAP / ScrollTrigger** — GreenSock
- **Lenis** — Studio Freight
- **Framer Motion** — Framer
- **Zustand** — pmnd.rs
- **Zod** — Colin McDonnell
- **gltf-transform** — Don McCurdy
- **Geist / Geist Mono** — Vercel (SIL OFL)
- **HDRI** — Poly Haven (CC0)

---

## 📞 Contact

**Orbitsole Studio** — High-ticket Web 3D for brands that care about 60 FPS.

- Portfolio: `https://orbitsole.studio`
- Email: `studio@orbitsole.studio`
- Twitter: `@orbitsole`

---

*Concept project, not for sale. Orbitsole is a fictional brand.*