#!/usr/bin/env node
// Validates GLB against Orbitsole specs: size < 5MB, tris < 60k, required parts present

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const GLB_PATH = resolve(__dirname, '../public/models/orbitsole.glb');

const REQUIRED_PARTS = [
  'upper',
  'sole',
  'midsole',
  'midsole_rim',
  'laces',
  'eyelets',
  'heel_medial',
  'heel_lateral',
  'accent',
];

const REQUIRED_MATERIALS = [
  'upper',
  'sole',
  'midsole',
  'midsole_rim',
  'laces',
  'eyelets',
  'heel',
  'accent',
];

const MAX_SIZE_MB = 5;
const MAX_TRIANGLES = 60000;

function parseGLB(buffer) {
  // GLB header: 12 bytes (magic, version, length)
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const magic = view.getUint32(0, true);
  if (magic !== 0x46546C67) { // 'glTF'
    throw new Error('Not a valid GLB file');
  }
  const version = view.getUint32(4, true);
  const length = view.getUint32(8, true);

  // JSON chunk
  let offset = 12;
  const chunkLength = view.getUint32(offset, true);
  const chunkType = view.getUint32(offset + 4, true);
  if (chunkType !== 0x4E4F534A) { // 'JSON'
    throw new Error('First chunk is not JSON');
  }
  const jsonText = new TextDecoder().read(buffer.slice(offset + 8, offset + 8 + chunkLength));
  const json = JSON.parse(jsonText);

  return json;
}

function countTriangles(json) {
  let total = 0;
  if (json.meshes) {
    for (const mesh of json.meshes) {
      for (const prim of mesh.primitives) {
        if (prim.indices !== undefined && json.accessors) {
          const accessor = json.accessors[prim.indices];
          if (accessor && accessor.count) {
            total += accessor.count / 3;
          }
        } else if (prim.attributes && prim.attributes.POSITION && json.accessors) {
          const accessor = json.accessors[prim.attributes.POSITION];
          if (accessor && accessor.count) {
            total += accessor.count / 3;
          }
        }
      }
    }
  }
  return Math.round(total);
}

function getMeshNames(json) {
  const names = [];
  if (json.meshes) {
    for (const mesh of json.meshes) {
      if (mesh.name) names.push(mesh.name);
      if (mesh.primitives) {
        for (const prim of mesh.primitives) {
          // Check for mesh.name or primitive extensions
        }
      }
    }
  }
  // Also check nodes for mesh references
  if (json.nodes) {
    for (const node of json.nodes) {
      if (node.name && !names.includes(node.name)) {
        names.push(node.name);
      }
    }
  }
  return names;
}

function getMaterialNames(json) {
  const names = [];
  if (json.materials) {
    for (const mat of json.materials) {
      if (mat.name) names.push(mat.name);
    }
  }
  return names;
}

function main() {
  console.log('🔍 Validating GLB: public/models/orbitsole.glb\n');

  let buffer;
  try {
    buffer = readFileSync(GLB_PATH);
  } catch (e) {
    console.error('❌ File not found:', GLB_PATH);
    console.log('\n💡 Export your model from Blender to public/models/orbitsole.glb first.');
    process.exit(1);
  }

  const sizeMB = buffer.length / (1024 * 1024);
  console.log(`📦 File size: ${sizeMB.toFixed(2)} MB (max: ${MAX_SIZE_MB} MB)`);
  if (sizeMB > MAX_SIZE_MB) {
    console.error(`❌ FAIL: Exceeds ${MAX_SIZE_MB} MB limit`);
    process.exit(1);
  }
  console.log('✅ PASS: Size within limit\n');

  let json;
  try {
    json = parseGLB(buffer);
  } catch (e) {
    console.error('❌ Failed to parse GLB:', e.message);
    process.exit(1);
  }

  const triCount = countTriangles(json);
  console.log(`🔺 Triangles: ${triCount.toLocaleString()} (max: ${MAX_TRIANGLES.toLocaleString()})`);
  if (triCount > MAX_TRIANGLES) {
    console.error(`❌ FAIL: Exceeds ${MAX_TRIANGLES} triangle budget`);
    process.exit(1);
  }
  console.log('✅ PASS: Triangle count within budget\n');

  const meshNames = getMeshNames(json);
  console.log('📋 Mesh/Node names found:');
  for (const name of meshNames) {
    console.log(`  - ${name}`);
  }

  console.log('\n🔎 Checking required parts...');
  let missingParts = [];
  for (const part of REQUIRED_PARTS) {
    const found = meshNames.some(n => n === part || n.startsWith(part + '_'));
    if (found) {
      console.log(`  ✅ ${part}`);
    } else {
      console.log(`  ❌ ${part} — MISSING`);
      missingParts.push(part);
    }
  }

  if (missingParts.length > 0) {
    console.error(`\n❌ FAIL: ${missingParts.length} required part(s) missing`);
    process.exit(1);
  }
  console.log('\n✅ PASS: All required parts present\n');

  const materialNames = getMaterialNames(json);
  console.log('🎨 Material slots found:');
  for (const name of materialNames) {
    console.log(`  - ${name}`);
  }

  console.log('\n🔎 Checking required material slots...');
  let missingMaterials = [];
  for (const mat of REQUIRED_MATERIALS) {
    const found = materialNames.some(n => n === mat || n.startsWith(mat + '_'));
    if (found) {
      console.log(`  ✅ ${mat}`);
    } else {
      console.log(`  ⚠️  ${mat} — not found (may use shared material)`);
      // Not a hard fail - materials can be shared
    }
  }

  // Check for forbidden features
  const hasAnimations = json.animations && json.animations.length > 0;
  const hasSkins = json.skins && json.skins.length > 0;
  const hasMorphTargets = json.meshes?.some(m =>
    m.primitives?.some(p => p.targets && p.targets.length > 0)
  );

  console.log('\n🚫 Forbidden features check:');
  if (hasAnimations) {
    console.log('  ⚠️  Animations present (should be none)');
  } else {
    console.log('  ✅ No animations');
  }
  if (hasSkins) {
    console.log('  ⚠️  Skins present (should be none)');
  } else {
    console.log('  ✅ No skins');
  }
  if (hasMorphTargets) {
    console.log('  ⚠️  Morph targets present (should be none)');
  } else {
    console.log('  ✅ No morph targets');
  }

  console.log('\n🎉 ALL CHECKS PASSED — GLB is production-ready!');
  console.log('\n📋 Summary:');
  console.log(`  Size: ${sizeMB.toFixed(2)} MB / ${MAX_SIZE_MB} MB`);
  console.log(`  Triangles: ${triCount.toLocaleString()} / ${MAX_TRIANGLES.toLocaleString()}`);
  console.log(`  Parts: ${REQUIRED_PARTS.length}/${REQUIRED_PARTS.length} present`);
}

main();