/**
 * Orbitsole Studio — GLTF Loader with Draco/Meshopt Support
 * Caches loaded scene, maps meshes/materials by part name from part-names.md
 */

'use client';

import * as THREE from 'three';
import { GLTF, GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { PARTS, EXPLODE_VECTORS } from './colorways';

// Type guard for Mesh
function isMesh(object: THREE.Object3D): object is THREE.Mesh {
  return object.type === 'Mesh' || (object as any).isMesh === true;
}

// ─── Types ────────────────────────────────────────────────────────────────
export interface LoadedModel {
  scene: THREE.Group;
  meshes: Map<string, THREE.Mesh>;
  materials: Map<string, THREE.Material>;
  animations: THREE.AnimationClip[];
  parseTime: number;
}

export interface LoaderOptions {
  dracoDecoderPath?: string;
  meshoptDecoder?: typeof MeshoptDecoder;
  onProgress?: (progress: number) => void;
}

// ─── Singleton Cache ──────────────────────────────────────────────────────
let modelCache: LoadedModel | null = null;
let loadPromise: Promise<LoadedModel> | null = null;

// ─── Loader Instance ──────────────────────────────────────────────────────
function createLoader(options: LoaderOptions = {}): GLTFLoader {
  const loader = new GLTFLoader();

  // Draco compression support
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath(options.dracoDecoderPath ?? 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  dracoLoader.setDecoderConfig({ type: 'js' });
  loader.setDRACOLoader(dracoLoader);

  // Meshopt compression support
  if (options.meshoptDecoder) {
    loader.setMeshoptDecoder(options.meshoptDecoder);
  }

  // Progress callback
  if (options.onProgress) {
    loader.setPath('');
    loader.setRequestHeader?.({});
  }

  return loader;
}

// ─── Main Load Function ───────────────────────────────────────────────────
export async function loadModel(
  url: string = '/models/orbitsole.glb',
  options: LoaderOptions = {}
): Promise<LoadedModel> {
  // Return cached model if available
  if (modelCache) {
    console.log('[3D Loader] Returning cached model');
    return cloneModel(modelCache);
  }

  // Return existing load promise if already loading
  if (loadPromise) {
    console.log('[3D Loader] Returning existing load promise');
    return loadPromise;
  }

  // Start new load
  loadPromise = (async () => {
    const startTime = performance.now();
    console.log('[3D Loader] Loading model from:', url);

    const loader = createLoader(options);

    try {
      const gltf: GLTF = await loader.loadAsync(url, (xhr) => {
        if (xhr.lengthComputable && options.onProgress) {
          const progress = xhr.loaded / xhr.total;
          options.onProgress(progress);
        }
      });

      const parseTime = performance.now() - startTime;
      console.log(`[3D Loader] Parsed in ${parseTime.toFixed(1)}ms`);

      // Extract and map meshes/materials by part name
      const meshes = new Map<string, THREE.Mesh>();
      const materials = new Map<string, THREE.Material>();

      gltf.scene.traverse((object) => {
        if (isMesh(object)) {
          const mesh = object;
          const partName = mesh.name;

          // Only map known parts (from part-names.md)
          if (PARTS.some(p => p.id === partName)) {
            meshes.set(partName, mesh);
            const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
            materials.set(partName, mat);
            console.log(`[3D Loader] Mapped part: ${partName}`, {
              geometry: mesh.geometry.type,
              triangles: mesh.geometry.index ? mesh.geometry.index.count / 3 : mesh.geometry.attributes.position.count / 3,
              material: mat.type,
            });
          } else {
            console.warn(`[3D Loader] Unknown mesh name (ignored): ${partName}`);
          }
        }
      });

      // Verify all required parts present
      const missingParts = PARTS.filter(p => !meshes.has(p.id)).map(p => p.id);
      if (missingParts.length > 0) {
        console.warn('[3D Loader] Missing required parts:', missingParts);
      }

      const loadedModel: LoadedModel = {
        scene: gltf.scene,
        meshes,
        materials,
        animations: gltf.animations ?? [],
        parseTime,
      };

      modelCache = loadedModel;
      return cloneModel(loadedModel);
    } catch (error) {
      loadPromise = null;
      throw error;
    }
  })();

  return loadPromise;
}

// ─── Clone Model for Multi-Instance Use ───────────────────────────────────
function cloneModel(model: LoadedModel): LoadedModel {
  const clonedScene = model.scene.clone(true);

  const meshes = new Map<string, THREE.Mesh>();
  const materials = new Map<string, THREE.Material>();

  clonedScene.traverse((object) => {
    if (isMesh(object)) {
      const mesh = object;
      const partName = mesh.name;
      if (PARTS.some(p => p.id === partName)) {
        meshes.set(partName, mesh);
        const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        materials.set(partName, mat);
      }
    }
  });

  return {
    scene: clonedScene,
    meshes,
    materials,
    animations: [...model.animations],
    parseTime: model.parseTime,
  };
}

// ─── Clear Cache (for hot reload / model swap) ────────────────────────────
export function clearModelCache(): void {
  if (modelCache) {
    // Dispose geometries and materials
    modelCache.meshes.forEach((mesh) => {
      mesh.geometry.dispose();
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach(m => m.dispose());
      } else {
        mesh.material.dispose();
      }
    });
    modelCache = null;
  }
  loadPromise = null;
  console.log('[3D Loader] Cache cleared');
}

// ─── Apply Explode Transform ──────────────────────────────────────────────
export function applyExplodeTransform(
  meshes: Map<string, THREE.Mesh>,
  factor: number // 0 = assembled, 1 = fully exploded
): void {
  meshes.forEach((mesh, partName) => {
    const vector = EXPLODE_VECTORS[partName];
    if (vector) {
      const [x, y, z] = vector;
      mesh.position.lerp(new THREE.Vector3(x, y, z), factor);
    }
  });
}

// ─── Reset Explode Transform ──────────────────────────────────────────────
export function resetExplodeTransform(meshes: Map<string, THREE.Mesh>): void {
  meshes.forEach((mesh) => {
    mesh.position.set(0, 0, 0);
  });
}

// ─── Dispose Model ────────────────────────────────────────────────────────
export function disposeModel(model: LoadedModel): void {
  model.meshes.forEach((mesh) => {
    mesh.geometry.dispose();
    if (Array.isArray(mesh.material)) {
      mesh.material.forEach(m => m.dispose());
    } else {
      mesh.material.dispose();
    }
  });
  console.log('[3D Loader] Model disposed');
}

// ─── Preload (call early for faster perceived load) ───────────────────────
export function preloadModel(url: string = '/models/orbitsole.glb'): Promise<LoadedModel> {
  return loadModel(url);
}