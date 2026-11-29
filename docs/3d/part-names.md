# Orbitsole Aether — 3D Mesh Naming Convention & Explode Vectors

## Strict Mesh Naming Convention

All meshes in the GLB **must** use these exact names (case-sensitive). The loader, configurator, and exploded view logic depend on this mapping.

| Mesh Name | Description | Parent Group |
|-----------|-------------|--------------|
| `upper` | Engineered knit upper (single mesh) | `shoe` |
| `sole` | Outsole pods (can be single merged mesh or 7 separate: `sole_1`–`sole_7`) | `shoe` |
| `midsole` | Carrier foam (main volume) | `shoe` |
| `midsole_rim` | TPU containment skin | `shoe` |
| `laces` | Lace geometry (can be single or 2: `lace_medial`, `lace_lateral`) | `shoe` |
| `eyelets` | Eyelet rings (instanced or single merged) | `shoe` |
| `heel` | Carbon fiber heel counter (two wings: `heel_medial`, `heel_lateral`) | `shoe` |
| `accent` | TPU structural filaments (6 instances or merged) | `shoe` |

### Hierarchy Example (Blender Outliner)
```
shoe (root empty)
├── upper
├── sole
├── midsole
├── midsole_rim
├── laces
├── eyelets
├── heel_medial
├── heel_lateral
└── accent
```

**Note:** If exporting separate heel wings or lace halves, the loader will auto-group by prefix (`heel_*`, `lace_*`). Keep pivot/origin at world center for each mesh.

---

## Explode Vector Offsets

Each part translates along its vector when `explodeFactor` goes 0 → 1. Vectors are in **local space** (model coordinates, meters). Tuned for clean separation without intersection.

| Part | Explode Vector [x, y, z] | Notes |
|------|--------------------------|-------|
| `upper` | `[0, 0.18, 0]` | Lifts straight up — reveals midsole |
| `sole` | `[0, -0.12, 0]` | Drops down — separates from midsole |
| `midsole` | `[0, 0.04, -0.06]` | Slight up + back — clears heel/sole |
| `midsole_rim` | `[0, 0.06, -0.04]` | Follows midsole with slight offset |
| `laces` | `[0, 0.10, 0.04]` | Lifts and forward — clears upper |
| `eyelets` | `[0, 0.10, 0.04]` | Same as laces (parented in animation) |
| `heel_medial` | `[-0.08, 0.02, 0.06]` | Left wing: out, slight up, back |
| `heel_lateral` | `[0.08, 0.02, 0.06]` | Right wing: out, slight up, back |
| `accent` | `[0, 0.15, 0]` | Filaments lift highest — hero element |

### Vector Tuning Guidelines
- **Y-axis (up)** is primary separation axis — keeps parts readable in exploded state
- **Z-axis (back)** creates depth layering — midsole parts move back to avoid occluding upper
- **X-axis (lateral)** only for bilateral parts (heel wings) — emphasizes symmetry
- Max translation: ~18cm (upper) — fits within camera frustum at default distance
- All vectors validated in Blender with `explodeFactor = 1` — no mesh intersections

---

## Material Slot Naming (Per Mesh)

Each mesh uses **one material slot** named identically to the mesh (or prefix for grouped):

| Mesh | Material Slot Name | PBR Preset |
|------|-------------------|------------|
| `upper` | `upper` | `knit` |
| `sole` / `sole_*` | `sole` | `glossy` |
| `midsole` | `midsole` | `matte` |
| `midsole_rim` | `midsole_rim` | `matte` |
| `laces` / `lace_*` | `laces` | `matte` |
| `eyelets` | `eyelets` | `metallic` |
| `heel_*` | `heel` | `matte` |
| `accent` | `accent` | `translucent` |

---

## Export Checklist (Blender → GLB)

- [ ] Apply scale (Ctrl+A → Scale) — all objects 1.0,1.0,1.0
- [ ] Apply rotation (Ctrl+A → Rotation) — all objects 0,0,0
- [ ] Origin to geometry center (Right-click → Set Origin → Origin to Geometry)
- [ ] All meshes named exactly per table above
- [ ] Material slots named per table above
- [ ] UVs: non-overlapping, 0–1 space, no stretching > 1.5x
- [ ] Triangulate modifier applied (or export with "Triangulate" checked)
- [ ] Vertex colors: none (use textures)
- [ ] No armatures, shape keys, or drivers
- [ ] Export: File → Export → glTF 2.0 (.glb)
  - Format: Binary (.glb)
  - Selected Objects: Yes (select `shoe` hierarchy)
  - Apply Modifiers: Yes
  - UVs: Yes
  - Normals: Yes
  - Tangents: Yes
  - Materials: Yes
  - Compression: None (handled by `gltf-transform` pipeline)
- [ ] Run `pnpm 3d:optimize` and `pnpm 3d:check` after export

---

## Procedural Fallback Specs (for `ProceduralShoe.tsx`)

When no GLB is present, the procedural shoe generates primitives matching the above naming and approximate proportions:

| Part | Primitive | Dimensions (meters) | Segments |
|------|-----------|---------------------|----------|
| `upper` | `LatheGeometry` (knit profile) | Height: 0.12, MaxRadius: 0.045 | 32 radial, 16 vertical |
| `sole` | `BoxGeometry` (7 pods merged) | 0.26 × 0.015 × 0.09 | — |
| `midsole` | `CapsuleGeometry` | Radius: 0.04, Length: 0.22 | 24 radial, 8 caps |
| `midsole_rim` | `CapsuleGeometry` (thin shell) | Radius: 0.043, Length: 0.22 | 24 radial, 8 caps |
| `laces` | `TubeGeometry` (2 paths) | Radius: 0.003, Length: ~0.35 | 8 radial |
| `eyelets` | `RingGeometry` × 10 (instanced) | Inner: 0.004, Outer: 0.007 | 16 |
| `heel_*` | `PlaneGeometry` (bent) | 0.06 × 0.05 | — |
| `accent` | `TubeGeometry` × 6 (paths) | Radius: 0.0015, Length: ~0.18 | 6 |

All procedural meshes receive the same explode vectors and material preset mapping.