'use client';

import { useMemo } from 'react';
import { Group, Mesh, MeshStandardMaterial, BufferGeometry, Vector2, Vector3, CurvePath, QuadraticBezierCurve3 } from 'three';
import { LatheGeometry, BoxGeometry, CapsuleGeometry, TubeGeometry, RingGeometry, PlaneGeometry } from 'three';
import { PART_NAMES, type PartName, EXPLODE_VECTORS } from '@/lib/3d/part-spec';
import { PBR_PRESETS, type MaterialPreset } from '@/lib/3d/colorways';

interface ProceduralShoeProps {
  colorway: {
    parts: Record<PartName, { color: string; material: MaterialPreset }>;
  };
  explodeFactor: number;
  onPartClick?: (part: PartName, event: React.MouseEvent) => void;
}

export function ProceduralShoe({ colorway, explodeFactor, onPartClick }: ProceduralShoeProps) {
  const shoeGroup = useMemo(() => {
    const group = new Group();
    group.name = 'shoe';

    const parts = createProceduralParts();
    for (const [name, mesh] of Object.entries(parts)) {
      group.add(mesh);
    }
    return group;
  }, []);

  const materials = useMemo(() => {
    const mats: Record<PartName, MeshStandardMaterial> = {} as Record<PartName, MeshStandardMaterial>;
    for (const partName of PART_NAMES) {
      const { color, material: presetName } = colorway.parts[partName];
      const preset = PBR_PRESETS[presetName];
      mats[partName] = new MeshStandardMaterial({
        color,
        roughness: preset.roughness,
        metalness: preset.metalness,
        transparent: presetName === 'translucent',
        opacity: presetName === 'translucent' ? 0.85 : 1,
        depthWrite: presetName !== 'translucent',
        side: presetName === 'translucent' ? 2 : 0,
      });
    }
    return mats;
  }, [colorway]);

  // Apply explode transform and materials
  shoeGroup.traverse((child) => {
    if (child instanceof Mesh && child.name in EXPLODE_VECTORS) {
      const partName = child.name as PartName;
      const vec = EXPLODE_VECTORS[partName];
      child.position.set(
        vec[0] * explodeFactor,
        vec[1] * explodeFactor,
        vec[2] * explodeFactor
      );
      child.material = materials[partName];
      child.userData.partName = partName;
    }
  });

  return (
    <group ref={shoeGroup} onClick={(e) => {
      const target = e.target as unknown as { userData?: { partName?: PartName } };
      onPartClick?.(target.userData?.partName || 'upper', e as any);
    }}>
      {shoeGroup.children.map((child) => (
        child instanceof Mesh ? (
          <mesh
            key={child.name}
            geometry={child.geometry}
            material={child.material}
            name={child.name}
            userData={{ partName: child.name }}
            castShadow
            receiveShadow
          />
        ) : null
      ))}
    </group>
  );
}

function createProceduralParts(): Record<PartName, Mesh> {
  const parts: Record<string, Mesh> = {};

  // Upper - Lathe geometry (knit profile) using Vector2
  const upperProfile: Vector2[] = [
    new Vector2(0.045, -0.06),
    new Vector2(0.042, -0.02),
    new Vector2(0.038, 0.02),
    new Vector2(0.032, 0.06),
    new Vector2(0.025, 0.09),
    new Vector2(0.015, 0.11),
    new Vector2(0.008, 0.12),
    new Vector2(0, 0.12),
  ];
  const upperGeo = new LatheGeometry(upperProfile, 32);
  parts.upper = new Mesh(upperGeo);
  parts.upper.name = 'upper';

  // Sole - Box (7 pods merged conceptually)
  const soleGeo = new BoxGeometry(0.26, 0.015, 0.09);
  soleGeo.translate(0, -0.065, 0);
  parts.sole = new Mesh(soleGeo);
  parts.sole.name = 'sole';

  // Midsole - Capsule
  const midsoleGeo = new CapsuleGeometry(0.04, 0.22, 24, 8);
  midsoleGeo.translate(0, -0.01, 0);
  parts.midsole = new Mesh(midsoleGeo);
  parts.midsole.name = 'midsole';

  // Midsole Rim - Thin capsule shell
  const rimGeo = new CapsuleGeometry(0.043, 0.22, 24, 8);
  rimGeo.translate(0, -0.01, 0);
  parts.midsole_rim = new Mesh(rimGeo);
  parts.midsole_rim.name = 'midsole_rim';

  // Laces - Two tube paths
  const lacePath = new CurvePath<Vector3>();
  lacePath.add(new QuadraticBezierCurve3(
    new Vector3(-0.02, 0.02, 0.045),
    new Vector3(-0.02, 0.06, 0.05),
    new Vector3(-0.02, 0.1, 0.04)
  ));
  const laceGeo = new TubeGeometry(lacePath, 20, 0.003, 8, false);
  parts.laces = new Mesh(laceGeo);
  parts.laces.name = 'laces';

  // Eyelets - Instanced rings (simplified as single representative)
  const eyeletGeo = new RingGeometry(0.004, 0.007, 16);
  parts.eyelets = new Mesh(eyeletGeo);
  parts.eyelets.name = 'eyelets';

  // Heel Medial
  const heelGeo = new PlaneGeometry(0.06, 0.05);
  const heelMedial = new Mesh(heelGeo);
  heelMedial.position.set(-0.045, 0.01, -0.01);
  heelMedial.rotation.y = Math.PI / 2;
  parts.heel_medial = heelMedial;
  parts.heel_medial.name = 'heel_medial';

  // Heel Lateral
  const heelLateral = new Mesh(heelGeo);
  heelLateral.position.set(0.045, 0.01, -0.01);
  heelLateral.rotation.y = -Math.PI / 2;
  parts.heel_lateral = heelLateral;
  parts.heel_lateral.name = 'heel_lateral';

  // Accent Threads - 6 tubes (first as representative)
  const accentPath = new CurvePath<Vector3>();
  accentPath.add(new QuadraticBezierCurve3(
    new Vector3(0, -0.04, 0.01),
    new Vector3(0, 0.02, 0.03),
    new Vector3(0, 0.08, 0.02)
  ));
  const accentGeo = new TubeGeometry(accentPath, 16, 0.0015, 6, false);
  parts.accent = new Mesh(accentGeo);
  parts.accent.name = 'accent';

  return parts as Record<PartName, Mesh>;
}