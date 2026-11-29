# Orbitsole Studio — Client Customization Guide

**Version 1.0** — For agency/internal handoff. Enables rebranding & model swap in < 1 hour.

---

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Start dev server
pnpm dev

# 3. Production build
pnpm build
```

---

## 1. Swap the 3D Model

### Option A: Drop-in GLB (Recommended)

1. Export your model from Blender following `/docs/3d/export-guide.md`
2. Place optimized GLB at:
   ```
   public/models/orbitsole.glb
   ```
3. Run validation:
   ```bash
   pnpm 3d:check
   ```
4. Model auto-loads — no code changes needed.

### Option B: Procedural Fallback (No GLB)

If no GLB is present, the procedural shoe renders automatically.
Edit `src/components/canvas/ProceduralShoe.tsx` to adjust geometry.

---

## 2. Update Brand Colors & Typography

### Design Tokens
**File:** `src/styles/tokens.ts`

```typescript
// Studio themes (light/dark)
color: {
  studio: {
    light: { bg: { primary: '#FAFAFA' }, text: { primary: '#0A0A0F' }, ... },
    dark:  { bg: { primary: '#0A0A0F' }, text: { primary: '#F0F0F5' }, ... },
  },

  // Colorways — edit hex values
  colorway: {
    orbitalSilver: { upper: '#E8E8EC', midsole: '#1A1A2E', ... },
    solarFlare:    { upper: '#FF6B1A', midsole: '#FFD700', ... },
    lunarVoid:     { upper: '#0A0A0F', midsole: '#FFFFFF', ... },
  },
}
```

### CSS Variables (globals.css)
All tokens map to CSS vars — override in `:root` for instant rebrand:
```css
:root {
  --studio-bg-primary: #YOUR_BRAND_BG;
  --studio-text-primary: #YOUR_BRAND_TEXT;
  --studio-accent-primary: #YOUR_BRAND_ACCENT;
}
```

### Fonts
**File:** `src/app/layout.tsx`
```typescript
const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });
```
Replace with any Google Font or self-hosted font.

---

## 3. Modify Colorways

**File:** `src/lib/3d/colorways.ts`

```typescript
export const SIGNATURE_COLORWAYS: Colorway[] = [
  {
    id: 'yourColorwayId',
    label: 'Your Colorway Name',
    colors: {
      upper: '#HEX',
      midsole: '#HEX',
      lattice: '#HEX',
      plate: '#HEX',
      sole: '#HEX',
      laces: '#HEX',
      eyelets: '#HEX',
      heelExo: '#HEX',
      heelDial: '#HEX',
      anchors: '#HEX',
      accents: '#HEX',
    },
  },
  // Add more...
];
```

Each part ID must match mesh names from `docs/3d/part-names.md`.

---

## 4. Adjust Material Presets

**File:** `src/lib/3d/colorways.ts` → `MATERIAL_PRESETS`

```typescript
matte: { roughness: 0.9, metalness: 0.0, clearcoat: 0, ... },
glossy: { roughness: 0.15, metalness: 0.0, clearcoat: 1.0, ... },
translucent: { transmission: 0.6, thickness: 1.2, ior: 1.33, ... },
// Add custom presets
```

Assign per-part in `PARTS` array:
```typescript
{ id: 'upper', defaultMaterial: 'knit', allowedMaterials: ['knit', 'matte', 'glossy'] },
```

---

## 5. Update Camera Choreography

**File:** `src/components/canvas/CameraRig.tsx` → `CHAPTERS`

```typescript
export const CHAPTERS: ChapterConfig[] = [
  {
    id: 'hero',
    name: 'Your Chapter Name',
    start: 'top top',
    end: 'bottom top',
    keyframes: [
      { position: [x, y, z], target: [tx, ty, tz], fov: 45, rotation: [rx, ry, rz] },
      { position: [x, y, z], target: [tx, ty, tz], fov: 40, rotation: [rx, ry, rz] },
    ],
  },
  // Add/remove chapters...
];
```

- `position`: Camera world position (meters)
- `target`: Look-at point
- `fov`: Field of view (degrees)
- `rotation`: Subtle product rotation (Euler radians)

---

## 6. Edit Hotspots

**File:** `src/components/canvas/Hotspots.tsx` → `HOTSPOTS`

```typescript
{
  id: 'unique-id',
  partId: 'upper',           // Must match mesh name
  position: [0.02, 0.06, 0.07], // Local offset on part
  title: 'Hotspot Title',
  description: 'Markdown-supported description.',
  specs: [
    { label: 'Spec Name', value: 'Spec Value' },
  ],
}
```

---

## 7. Rewrite Narrative Copy

**File:** `src/components/ui/ChapterOverlay.tsx` → `CHAPTER_COPY`

```typescript
export const CHAPTER_COPY: ChapterCopy[] = [
  {
    id: 'hero',
    headline: 'Your Headline',
    subheadline: 'Optional subheadline',
    body: `Paragraph 1.

Paragraph 2 with **bold** and *italic*.`,
    highlights: ['keyword1', 'keyword2'], // Auto-highlighted in headline/body
  },
];
```

---

## 8. Lighting Presets

**File:** `src/lib/3d/colorways.ts` → `STUDIO_LIGHTING_PRESETS`

```typescript
{
  id: 'yourLightingId',
  label: 'Your Lighting Name',
  type: 'procedural',
  lights: [
    { type: 'hemisphere', intensity: 0.8, color: '#FFFFFF', groundColor: '#E8E8EC' },
    { type: 'directional', position: [5, 10, 7], target: [0, 0.05, 0], intensity: 2.5, color: '#FFF8F0', castShadow: true },
    // ...
  ],
}
```

---

## 8. Explode Vectors

**File:** `src/lib/3d/colorways.ts` → `EXPLODE_VECTORS`

```typescript
export const EXPLODE_VECTORS: Record<string, [number, number, number]> = {
  upper: [0, 0.18, 0],
  sole: [0, -0.12, 0],
  // Match your mesh names exactly
};
```

Vectors are **local-space offsets** in meters. Test at `exploded: 1`.

---

## 9. SEO & Metadata

**File:** `src/app/layout.tsx`

```typescript
export const metadata: Metadata = {
  title: { default: 'Your Product | Brand', template: '%s | Brand' },
  description: 'Your description...',
  openGraph: {
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
  },
};
```

Replace `/public/og-image.jpg` with your 1200×630 hero image.

---

## 10. Deployment

### Vercel (Recommended)
```bash
# Connect repo to Vercel, or:
vercel --prod
```

### Cloudflare Pages
```bash
# Build output: .next/static → configure as static site
```

### Environment Variables
None required for core experience. Optional:
```
NEXT_PUBLIC_ANALYTICS_ID=GA_MEASUREMENT_ID
```

---

## File Map for Quick Reference

| Task | File(s) |
|------|---------|
| 3D Model | `public/models/orbitsole.glb` |
| Brand Colors | `src/styles/tokens.ts`, `src/app/globals.css` |
| Colorways | `src/lib/3d/colorways.ts` (SIGNATURE_COLORWAYS) |
| Materials | `src/lib/3d/colorways.ts` (MATERIAL_PRESETS) |
| Camera Chapters | `src/components/canvas/CameraRig.tsx` (CHAPTERS) |
| Hotspots | `src/components/canvas/Hotspots.tsx` (HOTSPOTS) |
| Narrative Copy | `src/components/ui/ChapterOverlay.tsx` (CHAPTER_COPY) |
| Lighting | `src/lib/3d/colorways.ts` (STUDIO_LIGHTING_PRESETS) |
| Explode Vectors | `src/lib/3d/colorways.ts` (EXPLODE_VECTORS) |
| Fonts | `src/app/layout.tsx` |
| SEO/Metadata | `src/app/layout.tsx` |
| Fonts | `src/app/layout.tsx` |
| Part Definitions | `src/lib/3d/colorways.ts` (PARTS) |
| Mesh Names | `docs/3d/part-names.md` |

---

## Performance Checklist (Pre-Delivery)

- [ ] `pnpm 3d:check` passes (GLB ≤ 5 MB, ≤ 60k tris)
- [ ] `pnpm build` succeeds with zero TS/ESLint errors
- [ ] Lighthouse Performance ≥ 90 (desktop)
- [ ] 60 FPS on mid-range GPU (test with PerformanceMonitor)
- [ ] Reduced-motion fallback works
- [ ] WebGL fallback static image displays
- [ ] All 11 parts render in procedural fallback
- [ ] Share URL restores exact configuration
- [ ] PNG export downloads correctly

---

## Support

- **Technical issues**: Check browser console for `[3D Loader]` / `[ModelViewer]` logs
- **Performance**: Enable `PerformanceMonitor` debug overlay (`visible={true}` in dev)
- **Model problems**: Run `pnpm 3d:check` for detailed validation errors

---

*Orbitsole Studio — Built for agencies, by engineers who care about 60 FPS.*