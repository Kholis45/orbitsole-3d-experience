# Blender Export Guide — Orbitsole Aether GLB Pipeline

## Prerequisites
- Blender 3.6 LTS or 4.2 LTS
- glTF 2.0 exporter (built-in)
- `@gltf-transform/cli` installed via `pnpm` (project dependency)

---

## 1. Scene Setup

### Units & Scale
- **Scene Units:** Metric → Meters
- **Model Scale:** Real-world (shoe ~28cm long)
- **Apply Scale:** `Ctrl+A` → **Scale** on all objects (must read 1.000)

### Origin & Orientation
- **Forward:** +Y (toe points +Y)
- **Up:** +Z
- **Right:** +X
- **Origin:** World center (0,0,0) at midsole geometric center
- **Apply Rotation:** `Ctrl+A` → **Rotation** on all objects

### Hierarchy
Create empty `shoe` at origin. Parent all parts to it.
```
shoe (empty, at 0,0,0)
├── upper
├── sole (or sole_1...sole_7)
├── midsole
├── midsole_rim
├── laces (or lace_medial, lace_lateral)
├── eyelets
├── heel_medial
├── heel_lateral
└── accent
```

---

## 2. Mesh Preparation

### Naming (Critical)
Rename **every mesh object** to exact names in `part-names.md`:
- `upper`, `sole`, `midsole`, `midsole_rim`, `laces`, `eyelets`, `heel_medial`, `heel_lateral`, `accent`
- Case-sensitive. No spaces. No special characters.

### Geometry
- **Triangulate:** Add *Triangulate* modifier to each mesh (or enable on export)
- **Polygon Budget:** Target **< 60k triangles total**
  - upper: ~18k
  - sole: ~8k
  - midsole: ~12k
  - midsole_rim: ~6k
  - laces: ~4k
  - eyelets: ~2k (instanced)
  - heel: ~6k
  - accent: ~4k
- **Clean Topology:** No ngons, no loose vertices, no duplicate faces
- **UV Unwrapping:**
  - Non-overlapping (except intentional mirroring)
  - 0–1 UV space
  - Max stretch < 1.5x
  - Pack islands with margin ≥ 4px at 2K

### Normals & Tangents
- **Auto-smooth:** Enabled, angle 30°
- **Custom Normals:** Not needed
- **Tangents:** Required for normal maps — export will generate

---

## 3. Materials & PBR Setup

### Material Slots
**One material slot per mesh**, named identically to mesh (or prefix):
| Mesh | Slot Name |
|------|-----------|
| upper | upper |
| sole | sole |
| midsole | midsole |
| midsole_rim | midsole_rim |
| laces | laces |
| eyelets | eyelets |
| heel_medial / heel_lateral | heel |
| accent | accent |

### Shader Nodes (Principled BSDF)
Use **Principled BSDF** only. No node groups, no custom OSL.

| Parameter | `knit` (upper) | `matte` (midsole, rim, laces, heel) | `glossy` (sole) | `metallic` (eyelets) | `translucent` (accent) |
|-----------|----------------|-------------------------------------|-----------------|---------------------|----------------------|
| Base Color | Texture / Solid | Texture / Solid | Texture / Solid | Texture / Solid | `#0066FF` (tint) |
| Roughness | 0.85–0.95 | 0.75–0.85 | 0.25–0.35 | 0.15–0.25 | 0.1 |
| Metalness | 0.0 | 0.0 | 0.0 | 1.0 | 0.0 |
| Transmission | 0.0 | 0.0 | 0.0 | 0.0 | 0.85 |
| IOR | 1.5 | 1.5 | 1.5 | 2.5 | 1.4 |
| Clearcoat | 0.0 | 0.0 | 0.15 | 0.0 | 0.5 |
| Clearcoat Rough | — | — | 0.2 | — | 0.1 |
| Sheen | 0.15 (cloth) | 0.0 | 0.0 | 0.0 | 0.0 |
| Sheen Tint | 0.5 | — | — | — | — |

### Texture Maps (Optional but Recommended)
| Map | Slot | Format | Max Res |
|-----|------|--------|---------|
| Base Color | Base Color | WebP / PNG | 2048×2048 |
| Roughness | Roughness | WebP / PNG | 2048×2048 |
| Normal | Normal (Non-Color) | WebP / PNG | 2048×2048 |
| Metalness | Metalness (Non-Color) | WebP / PNG | 2048×2048 |
| Emission | Emission (accent only) | WebP / PNG | 1024×1024 |

**Naming Convention:** `{part}_{map}.webp` (e.g., `upper_baseColor.webp`, `sole_roughness.webp`)

**Place textures in:** `/public/textures/` (will be copied to build output)

---

## 4. Eevee Viewport Setup (for Mid-Range GPU Preview)

### Render Settings
- **Engine:** Eevee Next (Blender 4.2) or Eevee (3.6)
- **Samples:** 64 (viewport), 128 (render)
- **Ambient Occlusion:** On, Distance 0.3, Factor 1.0
- **Bloom:** On, Threshold 0.9, Intensity 0.15 (subtle)
- **Screen Space Reflections:** On, Half Res: On
- **Shadow Maps:** 2048, Cube Size 256, Cascade 4

### Lighting (for Lookdev)
- **HDRI:** Use `studio_small_09_1k.hdr` from Poly Haven (CC0)
- **Strength:** 1.0–1.5
- **Rotation:** Adjust for catchlights on eyelets/accent

### Camera
- **Focal Length:** 50mm (full-frame equivalent)
- **Position:** (0, -0.5, 0.15) — slightly back, eye-level
- **Target:** (0, 0, 0.02) — just above ground contact

---

## 5. GLB Export Settings

**File → Export → glTF 2.0 (.glb)**

| Setting | Value |
|---------|-------|
| Format | Binary (.glb) |
| Selected Objects | **Yes** (select `shoe` + children) |
| Apply Modifiers | **Yes** |
| UVs | **Yes** |
| Normals | **Yes** |
| Tangents | **Yes** |
| Vertex Colors | No |
| Materials | **Yes** |
| Images | **Automatic** (embeds textures) |
| Compression | **None** (handled post-export) |
| Animation | No |
| Skinning | No |
| Shape Keys | No |
| Extras | No |

**Output:** `/public/models/orbitsole.glb`

---

## 6. Post-Export Optimization Pipeline

Run these commands in project root:

```bash
# Full optimization: dedupe, prune, weld, compress, resize textures
pnpm 3d:optimize

# Validate: size < 5MB, tris < 60k, required parts present
pnpm 3d:check
```

### What `3d:optimize` Does (via `gltf-transform`)
```bash
gltf-transform dedupe input.glb output.glb
gltf-transform prune output.glb output.glb
gltf-transform weld output.glb output.glb
gltf-transform draco output.glb output.glb --level=7
gltf-transform meshopt output.glb output.glb
gltf-transform resize output.glb output.glb --width=2048 --height=2048
gltf-transform webp output.glb output.glb
```

### What `3d:check` Validates
- File size ≤ 5 MB
- Triangle count ≤ 60,000
- All 9 required mesh names present
- All 9 material slots present
- No animations, skins, morph targets
- Textures ≤ 2048px, WebP format

---

## 7. Eevee Performance Tips (for GTX 750 Ti Class)

- **Limit VRAM:** Keep textures ≤ 2K, use WebP
- **Disable in Viewport:** Bloom, SSR, Volumetrics when modeling
- **Simplify Viewport:** Use "Material Preview" not "Rendered" for modeling
- **Instance Eyelets:** Use *Geometry Nodes* or *Dupliverts* → 1 mesh, 10 instances
- **Merge Static Parts:** `sole_1`–`sole_7` → single `sole` mesh (UV islands separated)
- **Accent Filaments:** 6 curve objects → convert to mesh, join as single `accent` mesh

---

## 8. Troubleshooting

| Issue | Fix |
|-------|-----|
| GLB > 5 MB | Increase Draco level (10), reduce texture res to 1K, merge more meshes |
| Tris > 60k | Decimate modifier (planar faces only), reduce subdivision on organic parts |
| Missing parts in loader | Check exact mesh names (case-sensitive), verify hierarchy |
| Materials wrong in viewer | Check material slot names match mesh names |
| Exploded view intersects | Adjust vectors in `part-names.md`, re-export |
| Normal map inverted | Blender uses OpenGL normals (+Y up) — ensure exporter doesn't flip |
| Viewer shows pink (missing texture) | Texture not embedded — run `3d:optimize` or embed manually |

---

## 9. Client Handoff Notes

When delivering to a client who will swap the model:

1. **Send this guide** + `part-names.md`
2. **Provide procedural fallback** — works instantly without their GLB
3. **New model must:** match part names, use same material slots, fit same bounding box (~0.28 × 0.12 × 0.15 m)
4. **Camera chapters** in `CameraRig.tsx` use normalized progress (0–1) — coordinates are relative to model bounds
5. **Hotspot anchors** in `Hotspots.tsx` use part names + local offsets — update if geometry changes significantly