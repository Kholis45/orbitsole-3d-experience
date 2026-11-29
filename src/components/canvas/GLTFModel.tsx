'use client';

import { useMemo } from 'react';
import { Mesh, MeshStandardMaterial, Material, Texture } from 'three';
import { useGLTF } from '@react-three/drei';
import { PART_NAMES, type PartName, EXPLODE_VECTORS } from '@/lib/3d/part-spec';
import { PBR_PRESETS, type MaterialPreset } from '@/lib/3d/colorways';

interface GLTFModelProps {
  colorway: {
    parts: Record<PartName, { color: string; material: MaterialPreset }>;
  };
  explodeFactor: number;
  onPartClick?: (part: PartName, event: React.MouseEvent) => void;
}

function getTexture(mat: Material | undefined, prop: keyof MeshStandardMaterial): Texture | null {
  if (!mat) return null;
  const m = mat as MeshStandardMaterial;
  return m[prop] as Texture | null;
}

export function GLTFModel({ colorway, explodeFactor, onPartClick }: GLTFModelProps) {
  const { scene, materials: loadedMaterialsRaw } = useGLTF('/models/orbitsole.glb');
  const loadedMaterials = loadedMaterialsRaw as unknown as Map<string, Material | Material[]>;

  const materials = useMemo(() => {
    const mats: Record<PartName, MeshStandardMaterial> = {} as Record<PartName, MeshStandardMaterial>;
    for (const partName of PART_NAMES) {
      const { color, material: presetName } = colorway.parts[partName];
      const preset = PBR_PRESETS[presetName];
      const baseMatRaw = loadedMaterials.get(partName) || loadedMaterials.get(partName.replace('_medial', '').replace('_lateral', ''));
      const baseMat = baseMatRaw as Material | Material[] | undefined;
      mats[partName] = new MeshStandardMaterial({
        color,
        roughness: preset.roughness,
        metalness: preset.metalness,
        transparent: presetName === 'translucent',
        opacity: presetName === 'translucent' ? 0.85 : 1,
        depthWrite: presetName !== 'translucent',
        side: presetName === 'translucent' ? 2 : 0,
      });
      const baseMatSingle = Array.isArray(baseMat) ? baseMat[0] : baseMat;
      mats[partName].map = getTexture(baseMatSingle, 'map');
      mats[partName].normalMap = getTexture(baseMatSingle, 'normalMap');
      mats[partName].roughnessMap = getTexture(baseMatSingle, 'roughnessMap');
      mats[partName].metalnessMap = getTexture(baseMatSingle, 'metalnessMap');
    }
    return mats;
  }, [colorway, loadedMaterials]);

  const meshes = useMemo(() => {
    const map: Record<PartName, Mesh> = {} as Record<PartName, Mesh>;
    scene.traverse((child) => {
      if (child instanceof Mesh) {
        const name = child.name as PartName;
        if (PART_NAMES.includes(name)) {
          map[name] = child;
          child.material = materials[name];
          child.castShadow = true;
          child.receiveShadow = true;
        }
      }
    });
    return map;
  }, [scene, materials]);

  // Apply explode transforms
  useMemo(() => {
    for (const partName of PART_NAMES) {
      const mesh = meshes[partName];
      if (mesh) {
        const vec = EXPLODE_VECTORS[partName];
        mesh.position.set(vec[0] * explodeFactor, vec[1] * explodeFactor, vec[2] * explodeFactor);
      }
    }
  }, [explodeFactor, meshes]);

  return (
    <group onClick={(e) => {
      const target = e.target as unknown as { userData?: { partName?: PartName } };
      onPartClick?.(target.userData?.partName || 'upper', e as any);
    }}>
      {PART_NAMES.map((name) => {
        const mesh = meshes[name];
        if (!mesh) return null;
        return (
          <mesh
            key={name}
            geometry={mesh.geometry}
            material={mesh.material}
            name={name}
            userData={{ partName: name }}
            castShadow
            receiveShadow
          />
        );
      })}
    </group>
  );
}