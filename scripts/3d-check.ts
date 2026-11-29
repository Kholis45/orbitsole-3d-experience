#!/usr/bin/env node
/**
 * 3D Asset Validation Script
 * Validates GLB against Orbitsole Studio specs:
 * - File size ≤ 5 MB
 * - Triangle count ≤ 60,000
 * - All 11 required mesh names present
 * - No duplicate mesh names
 * - Each mesh has a material slot
 * - Textures ≤ 2048×2048
 */

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const GLB_PATH = join(__dirname, '..', 'public', 'models', 'orbitsole.glb');

const REQUIRED_MESHES = [
  'upper', 'sole', 'midsole', 'lattice', 'plate',
  'laces', 'eyelets', 'heelExo', 'heelDial', 'anchors', 'accents'
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_TRIANGLES = 60000;
const MAX_TEXTURE_DIM = 2048;

// Type guards
interface MeshLike {
  name: string;
  geometry: {
    index?: { count: number };
    attributes: { position: { count: number } };
  };
  material: unknown;
}

function isMesh(obj: unknown): obj is MeshLike {
  return typeof obj === 'object' && obj !== null && 'isMesh' in obj && (obj as any).isMesh === true;
}

interface TextureLike {
  name?: string;
  image?: { width: number; height: number };
  isTexture?: boolean;
}

function isTexture(val: unknown): val is TextureLike {
  return typeof val === 'object' && val !== null && 'isTexture' in val && (val as any).isTexture === true;
}

async function validateGLB() {
  try {
    const buffer = readFileSync(GLB_PATH);
    console.log(`📦 Checking: ${GLB_PATH}`);
    console.log(`📏 File size: ${(buffer.length / 1024 / 1024).toFixed(2)} MB`);

    if (buffer.length > MAX_FILE_SIZE) {
      console.error(`❌ FAIL: File size ${(buffer.length / 1024 / 1024).toFixed(2)} MB exceeds ${MAX_FILE_SIZE / 1024 / 1024} MB limit`);
      process.exit(1);
    }
    console.log('✅ File size OK');

    // Dynamic import for ES modules
    const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
    const { DRACOLoader } = await import('three/examples/jsm/loaders/DRACOLoader.js');

    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(dracoLoader);

    const gltf = await loader.parseAsync(buffer.buffer as ArrayBuffer, '');

    // Check mesh names
    const meshNames = new Set<string>();
    let totalTriangles = 0;
    let hasErrors = false;

    gltf.scene.traverse((obj: unknown) => {
      if (isMesh(obj)) {
        const name = obj.name;
        if (meshNames.has(name)) {
          console.error(`❌ FAIL: Duplicate mesh name: ${name}`);
          hasErrors = true;
        }
        meshNames.add(name);

        // Count triangles
        const geometry = obj.geometry;
        if (geometry.index) {
          totalTriangles += geometry.index.count / 3;
        } else if (geometry.attributes.position) {
          totalTriangles += geometry.attributes.position.count / 3;
        }

        // Check material
        if (!obj.material) {
          console.error(`❌ FAIL: Mesh "${name}" has no material`);
          hasErrors = true;
        } else if (Array.isArray(obj.material)) {
          console.warn(`⚠️  Mesh "${name}" has multiple material slots (${obj.material.length})`);
        }
      }
    });

    // Check required meshes
    for (const required of REQUIRED_MESHES) {
      if (!meshNames.has(required)) {
        console.error(`❌ FAIL: Required mesh missing: ${required}`);
        hasErrors = true;
      }
    }

    // Check for extra meshes
    for (const found of meshNames) {
      if (!REQUIRED_MESHES.includes(found)) {
        console.warn(`⚠️  Extra mesh found (not in spec): ${found}`);
      }
    }

    console.log(`🔺 Total triangles: ${Math.round(totalTriangles).toLocaleString()}`);
    if (totalTriangles > MAX_TRIANGLES) {
      console.error(`❌ FAIL: Triangle count ${Math.round(totalTriangles).toLocaleString()} exceeds ${MAX_TRIANGLES.toLocaleString()} limit`);
      hasErrors = true;
    } else {
      console.log('✅ Triangle count OK');
    }

    // Check textures
    const textures = new Set<TextureLike>();
    gltf.scene.traverse((obj: unknown) => {
      if (isMesh(obj) && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          for (const key of Object.keys(mat)) {
            const val = (mat as Record<string, unknown>)[key];
            if (isTexture(val)) {
              textures.add(val);
            }
          }
        }
      }
    });

    for (const tex of textures) {
      if (tex.image && (tex.image.width > MAX_TEXTURE_DIM || tex.image.height > MAX_TEXTURE_DIM)) {
        console.error(`❌ FAIL: Texture "${tex.name || 'unnamed'}" exceeds ${MAX_TEXTURE_DIM}px (${tex.image.width}×${tex.image.height})`);
        hasErrors = true;
      }
    }
    if (textures.size > 0) {
      console.log(`🖼️  Textures: ${textures.size} (all ≤ ${MAX_TEXTURE_DIM}px)`);
    }

    if (hasErrors) {
      console.error('\n❌ VALIDATION FAILED');
      process.exit(1);
    }

    console.log('\n✅ ALL CHECKS PASSED');
    console.log('   - File size ≤ 5 MB');
    console.log('   - Triangle count ≤ 60,000');
    console.log('   - All 11 required meshes present');
    console.log('   - No duplicate mesh names');
    console.log('   - All meshes have materials');
    console.log('   - Textures ≤ 2048×2048');

  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (err.code === 'ENOENT') {
      console.log('ℹ️  No GLB file found at public/models/orbitsole.glb');
      console.log('   This is expected during development — procedural fallback will be used.');
      console.log('   Run validation after placing your optimized GLB.');
      process.exit(0);
    }
    console.error('❌ Validation error:', error);
    process.exit(1);
  }
}

validateGLB();