# Orbitsole Studio

**Agency-grade Web 3D Full Interactive Experience** for footwear and physical product brands.

Sold as bespoke high-ticket web experiences ($4,000–$10,000+) and optionally packaged as a premium agency starter kit.

---

## 🎯 What This Is

A production-ready Next.js + React Three Fiber framework for building cinematic, interactive 3D product showcases featuring:

- **Scrollytelling** — 4-chapter camera choreography driven by scroll
- **Exploded View** — Animated component separation with technical hotspots
- **Configurator** — Real-time color, material (PBR), and lighting customization
- **Share & Export** — Shareable URLs + high-res PNG snapshots
- **Performance** — 60 FPS target, adaptive DPR, graceful fallbacks

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ (LTS)
- pnpm 9+

### Install & Run
```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

### Build for Production
```bash
pnpm build
pnpm start
```

### Type Checking
```bash
pnpm typecheck
```

---

## 📦 3D Asset Pipeline

### Add Your Model
1. Export GLB from Blender (see `docs/3d/export-guide.md`)
2. Place at `public/models/orbitsole.glb`
3. Optimize & validate:
```bash
pnpm 3d:optimize  # Draco + Meshopt compression, WebP textures
pnpm 3d:check     # Validates <5MB, <60k tris, required parts
```

### No Model? No Problem.
A procedural fallback shoe renders instantly — perfect for development and client demos before 3D assets arrive.

---

## 🎨 Customization

| What | Where |
|------|-------|
| Design tokens (colors, typography, spacing) | `src/styles/tokens.ts` |
| Colorways & PBR materials | `src/lib/3d/colorways.ts` |
| Narrative copy (4 chapters) | `docs/design/copy.md` |
| Camera positions per chapter | `src/components/canvas/CameraRig.tsx` |
| Explode vectors & hotspot anchors | `src/lib/3d/part-spec.ts` |
| Part technical specs | `src/lib/3d/chapters.ts` |
| SEO metadata | `src/app/layout.tsx` |

Full guide: `docs/handoff/customization-guide.md`

---

## 🏗️ Architecture

```
src/
├── app/                    # Next.js App Router pages
├── components/
│   ├── canvas/             # 3D scene components (R3F)
│   │   ├── ModelViewer.tsx      # Main canvas with fallback
│   │   ├── ProceduralShoe.tsx   # Fallback shoe (Three.js primitives)
│   │   ├── GLTFModel.tsx        # GLB loader with material override
│   │   ├── CameraRig.tsx        # GSAP ScrollTrigger camera choreography
│   │   ├── Hotspots.tsx         # Interactive 3D pins + spec panels
│   │   └── PerformanceMonitor.tsx # Adaptive DPR, FPS tracking
│   ├── providers/
│   │   └── SmoothScrollProvider.tsx # Lenis + ScrollTrigger sync
│   └── ui/
│       ├── ChapterOverlay.tsx   # Framer Motion scroll chapters
│       └── StudioConfigurator.tsx # Full configurator panel
├── lib/3d/
│   ├── loader.ts           # GLTF + Draco + Meshopt loader
│   ├── part-spec.ts        # Part names, explode vectors, hotspots
│   ├── colorways.ts        # Colorway schemas, PBR presets, URL encoding
│   └── chapters.ts         # Chapter data & hotspot specs
├── store/
│   └── useConfiguratorStore.ts # Zustand: colorway, lighting, exploded, history
└── styles/
    └── tokens.ts           # Design tokens (colors, type, spacing)
```

---

## 🛠️ Tech Stack

| Category | Tools |
|----------|-------|
| Framework | Next.js 16 (App Router), React 19, TypeScript strict |
| Styling | Tailwind CSS 4, CSS Variables |
| 3D | Three.js, @react-three/fiber, @react-three/drei |
| Animation | GSAP (ScrollTrigger), Framer Motion, Lenis |
| State | Zustand (persisted) |
| Validation | Zod |
| 3D Pipeline | @gltf-transform/cli (Draco, Meshopt, WebP) |

---

## 📐 Performance Targets

| Metric | Target |
|--------|--------|
| Desktop FPS | 60 |
| Mobile FPS | 30+ |
| GLB Size | < 5 MB |
| Triangle Count | < 60k |
| Texture Max | 2048×2048 WebP |
| Lighthouse Perf | ≥ 90 |
| DPR Cap | [1, 2] (adaptive) |

---

## ♿ Accessibility

- WCAG 2.1 AA contrast (verified in tokens)
- Full keyboard navigation (camera presets, part selection, configurator)
- `aria-live` announcements for material/view changes
- `prefers-reduced-motion` respected (disables scroll animation)
- Non-WebGL fallback with functional color switcher
- Screen reader compatible chapter navigation

---

## 📄 License

Dual license — see [LICENSE.md](LICENSE.md):

1. **Client Project License** — For commissioned work ($4K–$10K+)
2. **Agency Boilerplate License** — Template purchase ($199–$349/seat)

---

## 📚 Documentation

| Guide | Path |
|-------|------|
| Brand & Design Brief | `docs/design/brief.md` |
| Narrative Copy | `docs/design/copy.md` |
| 3D Part Specifications | `docs/3d/part-names.md` |
| Blender Export Guide | `docs/3d/export-guide.md` |
| Client Customization | `docs/handoff/customization-guide.md` |
| Sales Packages & Pitch | `docs/sales/packages-and-pitch.md` |

---

## 🤝 Service Tiers

| Tier | Price | Best For |
|------|-------|----------|
| **Signature Launch** | $4,000 | Single product, cinematic scrollytelling |
| **Interactive Studio** | $6,500 | Configurator, exploded view, 3 colorways |
| **Flagship Experience** | $10,000+ | Multi-product, custom envs, full source handoff |

---

## 🙏 Credits

- **3D Assets**: Fictional Orbitsole brand (concept only)
- **HDRI**: Poly Haven (CC0)
- **Fonts**: Inter, Space Grotesk, JetBrains Mono (SIL OFL)
- **Icons**: Lucide (ISC)

---

## ⚠️ Disclaimer

**Orbitsole is a fictional concept brand.** All product designs, specifications, and technologies shown are conceptual. The `Concept project, not for sale` badge appears on all showcase deployments. Client deliverables are fully rebranded.