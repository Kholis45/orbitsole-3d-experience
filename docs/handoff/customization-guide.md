# Orbitsole Studio — Client Customization Guide

This guide shows how to rebrand and customize the Orbitsole Studio experience for a new client project in **under 1 hour**.

---

## Quick Start (5 minutes)

### 1. Replace the 3D Model
```bash
# 1. Export your model from Blender following docs/3d/export-guide.md
# 2. Place GLB at:
cp your-model.glb public/models/orbitsole.glb

# 3. Run optimization & validation
pnpm 3d:optimize
pnpm 3d:check
```
The procedural fallback shoe works instantly — no GLB required for development.

### 2. Update Brand Colors & Typography
Edit `src/styles/tokens.ts`:
```typescript
// Color palette
colors: {
  light: {
    accent: '#YOUR_BRAND_COLOR',
    accentHover: '#YOUR_HOVER_COLOR',
    // ...
  },
  // ...
}

// Typography
typography: {
  fontFamilies: {
    display: '"Your Display Font", sans-serif',
    body: '"Your Body Font", sans-serif',
  },
  // ...
}
```

### 3. Update Colorways
Edit `src/lib/3d/colorways.ts`:
```typescript
export const SIGNATURE_COLORWAYS: Colorway[] = [
  {
    name: 'Your Hero Colorway',
    parts: {
      upper: { color: '#HEX', material: 'knit' },
      sole: { color: '#HEX', material: 'glossy' },
      // ... all 9 parts
    },
  },
  // Add 2 more colorways
];
```

### 4. Update Copy & Narrative
Edit `docs/design/copy.md` — replace all 4 chapter texts with your product story.

### 5. Update Metadata
Edit `src/app/layout.tsx`:
```typescript
export const metadata = {
  title: 'Your Product | Interactive 3D Experience',
  description: 'Your marketing description...',
  openGraph: {
    images: ['/og-image.png'],
  },
};
```

---

## Detailed Customization

### 3D Model Requirements
Your GLB must match the part naming convention from `docs/3d/part-names.md`:

| Required Mesh Names | Material Slot |
|---------------------|---------------|
| `upper` | `upper` |
| `sole` (or `sole_1`–`sole_7`) | `sole` |
| `midsole` | `midsole` |
| `midsole_rim` | `midsole_rim` |
| `laces` (or `lace_medial`, `lace_lateral`) | `laces` |
| `eyelets` | `eyelets` |
| `heel_medial`, `heel_lateral` | `heel` |
| `accent` | `accent` |

**Explode vectors** are defined in `src/lib/3d/part-spec.ts`. Adjust if your model geometry differs:
```typescript
export const EXPLODE_VECTORS_MAP: Record<PartName, [number, number, number]> = {
  upper: [0, 0.18, 0],      // Lift up
  sole: [0, -0.12, 0],      // Drop down
  // ... tune for your model
};
```

### Camera Chapter Positions
Edit `src/components/canvas/CameraRig.tsx`:
```typescript
const CHAPTER_CAMERAS = {
  0: { position: [0, 0.1, 0.6], lookAt: [0, 0.02, 0] },   // Hero
  1: { position: [0.15, 0.08, 0.35], lookAt: [0, 0.05, 0] }, // Detail 1
  2: { position: [-0.1, 0.0, 0.4], lookAt: [0, -0.02, 0] },  // Detail 2
  3: { position: [0.1, -0.02, 0.35], lookAt: [0, -0.04, 0] }, // Detail 3
};
```
Coordinates are in model space (meters). Adjust for your model's bounding box.

### Hotspot Anchors
Edit `src/lib/3d/part-spec.ts`:
```typescript
export const PART_HOTSPOT_OFFSETS: Record<PartName, [number, number, number]> = {
  upper: [0, 0.08, 0.02],
  // ... adjust for your model
};
```

### Lighting Presets
The three environments use HDRI presets from Drei:
- `studio` — Studio Daylight
- `city` — Cyber Neon  
- `sunset` — Golden Hour

To customize, edit `src/components/canvas/ModelViewer.tsx`:
```typescript
<Environment
  preset={lighting === 'daylight' ? 'studio' : lighting === 'neon' ? 'city' : 'sunset'}
  // Or use custom HDRI:
  // files={['/hdri/your-custom.hdr']}
/>
```

### Material Presets
Default PBR presets in `src/lib/3d/colorways.ts`:
```typescript
export const PBR_PRESETS = {
  matte: { roughness: 0.85, metalness: 0.0 },
  knit: { roughness: 0.9, metalness: 0.0, sheen: 0.15 },
  glossy: { roughness: 0.25, metalness: 0.0, clearcoat: 0.15 },
  metallic: { roughness: 0.15, metalness: 1.0 },
  translucent: { roughness: 0.1, metalness: 0.0, transmission: 0.85 },
};
```
Add custom presets by extending this object and `MaterialPreset` type.

### Fonts
Add font files to `public/fonts/` and update `src/app/globals.css`:
```css
@font-face {
  font-family: 'Your Font';
  src: url('/fonts/YourFont.woff2') format('woff2');
  font-display: swap;
}
```
Then reference in `src/styles/tokens.ts`.

---

## Performance Tuning

### Triangle Budget
- Target: **< 60k triangles total**
- Check: `pnpm 3d:check`

### Texture Budget
- Max resolution: **2048×2048**
- Format: **WebP** (auto-converted by `3d:optimize`)
- Compression: **Draco + Meshopt** (auto-applied)

### Adaptive DPR
The `PerformanceMonitor` component automatically reduces pixel ratio if FPS drops below 45. Configure thresholds in `src/components/canvas/PerformanceMonitor.tsx`.

### Fallback Image
Place a high-res product shot at `public/fallback.jpg` for non-WebGL devices.

---

## Deployment

### Vercel (Recommended)
```bash
# 1. Push to GitHub
git push origin main

# 2. Import in Vercel
# 3. Deploy — zero config needed
```

### Environment Variables
```env
# Optional: Analytics, forms, etc.
NEXT_PUBLIC_GA_ID=
RESEND_API_KEY=
```

### Custom Domain
Configure in Vercel dashboard → Domains.

---

## File Checklist for Handoff

| File | Purpose | Client Edits |
|------|---------|--------------|
| `public/models/orbitsole.glb` | 3D model | ✅ Replace |
| `src/styles/tokens.ts` | Design tokens | ✅ Colors, fonts, spacing |
| `src/lib/3d/colorways.ts` | Colorway definitions | ✅ Product colors |
| `docs/design/copy.md` | Narrative copy | ✅ Product story |
| `src/app/layout.tsx` | SEO metadata | ✅ Title, description, OG |
| `src/components/canvas/CameraRig.tsx` | Camera positions | ✅ If model bounds change |
| `src/lib/3d/part-spec.ts` | Explode vectors, hotspots | ✅ If geometry changes |
| `public/fallback.jpg` | Non-WebGL fallback | ✅ Product hero shot |
| `public/fonts/` | Custom fonts | ✅ Brand fonts |
| `src/app/globals.css` | Font faces | ✅ @font-face declarations |

---

## Support

- **Documentation**: This guide + inline code comments
- **Model validation**: `pnpm 3d:check`
- **Type checking**: `pnpm typecheck`
- **Production build**: `pnpm build`

For questions or custom feature requests, refer to the original project agreement.