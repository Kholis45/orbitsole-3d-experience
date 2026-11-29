'use client';

import { useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { useMemo } from 'react';
import * as THREE from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { PART_NAMES, type PartName as PartNameType } from './part-spec';

export const PART_NAMES_LIST = [
  'upper',
  'sole',
  'midsole',
  'midsole_rim',
  'laces',
  'eyelets',
  'heel_medial',
  'heel_lateral',
  'accent',
] as const;

export type PartName = (typeof PART_NAMES_LIST)[number];

export const EXPLODE_VECTORS_MAP: Record<PartName, [number, number, number]> = {
  upper: [0, 0.18, 0],
  sole: [0, -0.12, 0],
  midsole: [0, 0.04, -0.06],
  midsole_rim: [0, 0.06, -0.04],
  laces: [0, 0.10, 0.04],
  eyelets: [0, 0.10, 0.04],
  heel_medial: [-0.08, 0.02, 0.06],
  heel_lateral: [0.08, 0.02, 0.06],
  accent: [0, 0.15, 0],
};

interface LoadedGLTF {
  scene: THREE.Group;
  meshes: Map<PartName, THREE.Mesh>;
  materials: Map<string, THREE.Material>;
  animations: THREE.AnimationClip[];
}

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('/draco/');
dracoLoader.preload();

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);
gltfLoader.setMeshoptDecoder(MeshoptDecoder);

export function useGLTFModel(url: string): LoadedGLTF | null {
  const gltf = useLoader(gltfLoader, url) as unknown as GLTF;

  return useMemo(() => {
    if (!gltf) return null;

    const meshes = new Map<PartName, THREE.Mesh>();
    const materials = new Map<string, THREE.Material>();

    gltf.scene.traverse((child: THREE.Object3D) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const name = mesh.name as PartName;
        if (PART_NAMES_LIST.includes(name)) {
          meshes.set(name, mesh);
        }
        const mat = mesh.material;
        if (mat) {
          const matArray = Array.isArray(mat) ? mat : [mat];
          for (const m of matArray) {
            const matName = m.name || name;
            materials.set(matName, m);
          }
        }
      }
    });

    // Handle heel_medial/heel_lateral -> heel material
    if (meshes.has('heel_medial') && meshes.has('heel_lateral')) {
      const heelMat = meshes.get('heel_medial')?.material;
      if (heelMat) {
        const matArray = Array.isArray(heelMat) ? heelMat : [heelMat];
        if (matArray[0]) materials.set('heel', matArray[0]);
      }
    }

    return {
      scene: gltf.scene,
      meshes,
      materials,
      animations: gltf.animations || [],
    };
  }, [gltf]);
}

export function getExplodeVector(part: PartName): THREE.Vector3 {
  const vec = EXPLODE_VECTORS_MAP[part];
  return new THREE.Vector3(vec[0], vec[1], vec[2]);
}

export function getAllPartNames(): PartName[] {
  return [...PART_NAMES_LIST];
}