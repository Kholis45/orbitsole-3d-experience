# Orbitsole O-01 — 3D Mesh Naming Convention & Explode Vectors

**Strict naming required for Phase 2 loader mapping and Phase 4 Exploded View animation.**

---

## Mesh Naming Convention

All meshes in the GLB **must** use these exact names (case-sensitive). The loader (`src/lib/3d/loader.ts`) maps by these identifiers.

| Part Name | Description | Children Allowed? |
|-----------|-------------|-------------------|
| `upper` | Engineered knit upper (single mesh) | No |
| `sole` | Outsole rubber — full bottom unit | No |
| `midsole` | PEBAX carrier foam (translucent) | No |
| `lattice` | Nitrogen-infused TPU gyroid lattice | No |
| `plate` | Carbon-fiber propulsion plate | No |
| `laces` | Flat braided laces (single mesh) | No |
| `eyelets` | Integrated TPU eyelets | No |
| `heelExo` | TPU heel exoskeleton wrap | No |
| `heelDial` | Magnetic heel-lock dial mechanism | No |
| `anchors` | Two tensile anchor points | No |
| `accents` | Anodized lace tips, reflective piping | No |

**Total: 11 meshes** — each a separate `THREE.Mesh` with its own material slot.

---

## Explode Vector Offsets

Vectors are **local-space offsets** from the assembled position. Applied as `position.lerp(explodeVector, explosionFactor)` where `explosionFactor` ∈ [0, 1].

| Part Name | Explode Vector `[x, y, z]` (meters) | Rationale |
|-----------|-------------------------------------|-----------|
| `upper` | `[0, 0.18, 0]` | Lifts straight up — reveals midsole stack |
| `sole` | `[0, -0.12, 0]` | Drops down — grounds the composition |
| `midsole` | `[0.08, 0.06, 0.08]` | Diagonal up-right — shows carrier profile |
| `lattice` | `[-0.08, 0.06, -0.08]` | Diagonal up-left — reveals gyroid geometry |
| `plate` | `[0, 0.10, 0.12]` | Forward/up — highlights propulsion plate |
| `laces` | `[0, 0.15, -0.10]` | Up/back — floats above upper |
| `eyelets` | `[0.05, 0.15, -0.05]` | Slight spread — shows integration |
| `heelExo` | `[-0.12, 0.04, 0.02]` | Left/rear — exposes exoskeleton wrap |
| `heelDial` | `[-0.15, 0.08, 0.05]` | Further left — isolates dial mechanism |
| `anchors` | `[-0.10, 0.02, 0.10]` | Rear — shows anchor geometry |
| `accents` | `[0.06, 0.12, -0.12]` | Right/back — decorative separation |

### Vector Notes
- **Units**: Meters (Blender default). Model should be ~0.28m long (28cm).
- **Y-up**: Positive Y = upward. All parts lift slightly except `sole` which drops.
- **No collisions**: Vectors designed so no two parts occupy same space at `factor = 1.0`.
- **Symmetry**: `midsole`/`lattice`, `heelExo`/`heelDial`/`anchors` form balanced triads.

---

## Blender Export Checklist (Reference for `/docs/3d/export-guide.md`)

1. **Scene Setup**
   - Unit scale: Metric, 0.01 (centimeters) → model ~28cm length
   - Apply all transforms: `Ctrl+A` → Location, Rotation, Scale
   - Origin at world center (0,0,0) — shoe centered on X/Z, bottom at Y=0

2. **Mesh Separation**
   - Each part = separate object with exact name from table above
   - No parent/child hierarchy (flat list)
   - Verify in Outliner: 11 objects, no collections needed

3. **Geometry Quality**
   - Target: ~55k triangles total (max 60k)
   - `upper`: ~12k (knit detail via normal map, not geo)
   - `midsole` + `lattice` + `plate`: ~18k combined
   - `sole`: ~8k
   - `laces` + `eyelets`: ~5k
   - `heelExo` + `heelDial` + `anchors`: ~7k
   - `accents`: ~2k

4. **UV Maps**
   - One UV channel per mesh
   - No overlapping UVs (required for lightmaps/baking)
   - Pack with 4px padding minimum

5. **Materials**
   - One material slot per mesh (matches part name)
   - PBR nodes: BaseColor, Roughness, Metalness, Normal, (Transmission for `midsole`)
   - Name materials identically to mesh names

6. **Export Settings (GLB)**
   - File → Export → glTF 2.0 (.glb)
   - ✅ Selected Objects only
   - ✅ Apply Modifiers
   - ✅ Include: UVs, Normals, Tangents, Vertex Colors
   - ✅ Materials: Export
   - ✅ Compression: None (handled by `gltf-transform` post-process)
   - ✅ Copyright: "Orbitsole Studio — Concept Project"

7. **Post-Export Optimization**
   ```bash
   pnpm 3d:optimize
   # Runs: gltf-transform dedupe prune weld draco meshopt webp ...
   ```

---

## Validation Script (`pnpm 3d:check`)

The check script validates:
- File size ≤ 5 MB
- Triangle count ≤ 60,000
- All 11 required mesh names present
- No duplicate mesh names
- Each mesh has a material slot
- Textures ≤ 2048×2048 (WebP/KTX2)

---

## Procedural Fallback Mapping

When no GLB is present, `ProceduralShoe.tsx` generates primitives matching these exact part names and explode vectors. Update both files in sync.