/**
 * Orbitsole Studio — Procedural Fallback Shoe
 * Clean, stylized multi-part sneaker built from Three.js primitives.
 * Matches exact part names and explode vectors from part-names.md.
 * Used automatically when no GLB is placed in /public/models/orbitsole.glb
 */

'use client';

import * as THREE from 'three';
import { Group, Mesh, MeshPhysicalMaterial, BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useRef, useLayoutEffect, useCallback, useMemo } from 'react';
import { PARTS, EXPLODE_VECTORS, MATERIAL_PRESETS, Colorway } from '@/lib/3d/colorways';

// ─── Geometry Builders ────────────────────────────────────────────────────

function createUpperGeometry(): BufferGeometry {
  const shape = new THREE.Shape();
  const width = 0.095;
  const height = 0.14;
  const toeHeight = 0.06;
  const heelHeight = 0.12;

  const points = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(width * 0.5, 0),
    new THREE.Vector2(width * 0.55, toeHeight),
    new THREE.Vector2(width * 0.45, toeHeight + 0.02),
    new THREE.Vector2(width * 0.48, height * 0.6),
    new THREE.Vector2(width * 0.52, height * 0.85),
    new THREE.Vector2(width * 0.48, heelHeight),
    new THREE.Vector2(width * 0.35, heelHeight + 0.015),
    new THREE.Vector2(0, heelHeight + 0.015),
  ];
  shape.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i].x, points[i].y);
  }
  shape.lineTo(0, heelHeight + 0.015);

  const geometry = new THREE.LatheGeometry(shape.getPoints(32), 32);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, 0.015, 0);
  geometry.scale(1, 1, 0.85);
  return geometry;
}

function createMidsoleGeometry(): BufferGeometry {
  const geometry = new THREE.CapsuleGeometry(0.055, 0.22, 8, 16);
  geometry.rotateX(Math.PI / 2);
  geometry.translate(0, 0.018, -0.005);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    if (z > 0.05) pos.setY(i, pos.getY(i) + (z - 0.05) * 0.3);
    if (z < -0.08) pos.setY(i, pos.getY(i) + (-0.08 - z) * 0.15);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function createLatticeGeometry(): BufferGeometry {
  const geometry = new THREE.CapsuleGeometry(0.053, 0.21, 6, 12);
  geometry.rotateX(Math.PI / 2);
  geometry.translate(0, 0.018, -0.005);
  return geometry;
}

function createPlateGeometry(): BufferGeometry {
  const geometry = new THREE.PlaneGeometry(0.085, 0.22, 4, 16);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, 0.022, -0.005);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    if (z > 0.05) pos.setY(i, pos.getY(i) + (z - 0.05) * 0.4);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function createSoleGeometry(): BufferGeometry {
  const geometry = new THREE.CapsuleGeometry(0.058, 0.23, 8, 16);
  geometry.rotateX(Math.PI / 2);
  geometry.translate(0, 0.008, -0.005);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) < 0.012) pos.setY(i, 0.008);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function createLacesGeometry(): BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.025, 0.055, 0.045),
    new THREE.Vector3(-0.025, 0.07, 0.03),
    new THREE.Vector3(-0.025, 0.085, 0.015),
    new THREE.Vector3(-0.025, 0.10, 0),
    new THREE.Vector3(-0.025, 0.115, -0.015),
    new THREE.Vector3(-0.025, 0.13, -0.03),
  ]);
  const geometry = new THREE.TubeGeometry(curve, 20, 0.0025, 4, false);
  const curve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.025, 0.055, 0.045),
    new THREE.Vector3(0.025, 0.07, 0.03),
    new THREE.Vector3(0.025, 0.085, 0.015),
    new THREE.Vector3(0.025, 0.10, 0),
    new THREE.Vector3(0.025, 0.115, -0.015),
    new THREE.Vector3(0.025, 0.13, -0.03),
  ]);
  const geometry2 = new THREE.TubeGeometry(curve2, 20, 0.0025, 4, false);
  return mergeGeometries([geometry, geometry2]) ?? geometry;
}

function createEyeletsGeometry(): BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const indices: number[] = [];
  let vertexIndex = 0;

  const eyeletPositions = [
    [-0.022, 0.058, 0.042], [0.022, 0.058, 0.042],
    [-0.022, 0.073, 0.028], [0.022, 0.073, 0.028],
    [-0.022, 0.088, 0.014], [0.022, 0.088, 0.014],
    [-0.022, 0.103, 0],     [0.022, 0.103, 0],
    [-0.022, 0.118, -0.014], [0.022, 0.118, -0.014],
    [-0.022, 0.133, -0.028], [0.022, 0.133, -0.028],
  ];

  eyeletPositions.forEach(([x, y, z]) => {
    const torusGeo = new THREE.TorusGeometry(0.0035, 0.0012, 6, 12);
    torusGeo.rotateX(Math.PI / 2);
    torusGeo.translate(x, y, z);
    const pos = torusGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
    }
    const idx = torusGeo.getIndex();
    if (idx) {
      for (let i = 0; i < idx.count; i++) {
        indices.push(idx.getX(i) + vertexIndex);
      }
      vertexIndex += pos.count;
    }
  });

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createHeelExoGeometry(): BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const indices: number[] = [];
  let vertexIndex = 0;

  const outerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.045, 0.02, -0.065),
    new THREE.Vector3(-0.055, 0.05, -0.065),
    new THREE.Vector3(-0.06, 0.09, -0.055),
    new THREE.Vector3(-0.06, 0.13, -0.03),
    new THREE.Vector3(-0.05, 0.15, 0),
    new THREE.Vector3(-0.04, 0.15, 0.02),
  ]);

  const innerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.03, 0.02, -0.065),
    new THREE.Vector3(-0.038, 0.05, -0.065),
    new THREE.Vector3(-0.042, 0.09, -0.055),
    new THREE.Vector3(-0.042, 0.13, -0.03),
    new THREE.Vector3(-0.035, 0.15, 0),
    new THREE.Vector3(-0.03, 0.15, 0.02),
  ]);

  const outerPoints = outerCurve.getPoints(20);
  const innerPoints = innerCurve.getPoints(20);

  for (let i = 0; i < outerPoints.length; i++) {
    const o = outerPoints[i];
    const inn = innerPoints[i];
    positions.push(o.x, o.y, o.z, inn.x, inn.y, inn.z);
  }

  for (let i = 0; i < outerPoints.length - 1; i++) {
    const base = i * 2;
    indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createHeelDialGeometry(): BufferGeometry {
  const geometry = new THREE.CylinderGeometry(0.012, 0.012, 0.008, 16);
  geometry.rotateX(Math.PI / 2);
  geometry.translate(-0.055, 0.08, -0.02);
  return geometry;
}

function createAnchorsGeometry(): BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const indices: number[] = [];
  let vertexIndex = 0;

  const anchorPositions = [
    [-0.048, 0.035, -0.055],
    [-0.048, 0.125, -0.015],
  ];

  anchorPositions.forEach(([x, y, z]) => {
    const sphereGeo = new THREE.SphereGeometry(0.006, 10, 10);
    sphereGeo.translate(x, y, z);
    const pos = sphereGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
    }
    const idx = sphereGeo.getIndex();
    if (idx) {
      for (let i = 0; i < idx.count; i++) {
        indices.push(idx.getX(i) + vertexIndex);
      }
      vertexIndex += pos.count;
    }
  });

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createAccentsGeometry(): BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const indices: number[] = [];
  let vertexIndex = 0;

  const tipPositions = [
    [-0.025, 0.055, 0.047], [0.025, 0.055, 0.047],
    [-0.025, 0.133, -0.03], [0.025, 0.133, -0.03],
  ];

  tipPositions.forEach(([x, y, z]) => {
    const coneGeo = new THREE.ConeGeometry(0.002, 0.005, 6);
    coneGeo.rotateX(-Math.PI / 2);
    coneGeo.translate(x, y, z);
    const pos = coneGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
    }
    const idx = coneGeo.getIndex();
    if (idx) {
      for (let i = 0; i < idx.count; i++) {
        indices.push(idx.getX(i) + vertexIndex);
      }
      vertexIndex += pos.count;
    }
  });

  const pipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.015, 0.08),
    new THREE.Vector3(0, 0.04, 0.06),
    new THREE.Vector3(0, 0.07, 0.03),
    new THREE.Vector3(0, 0.10, 0),
    new THREE.Vector3(0, 0.13, -0.02),
  ]);
  const pipeGeo = new THREE.TubeGeometry(pipeCurve, 30, 0.0008, 4, false);
  const pos = pipeGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
  }
  const idx = pipeGeo.getIndex();
  if (idx) {
    for (let i = 0; i < idx.count; i++) {
      indices.push(idx.getX(i) + vertexIndex);
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// ─── Part Geometry Factory ────────────────────────────────────────────────

const GEOMETRY_BUILDERS: Record<string, () => BufferGeometry> = {
  upper: createUpperGeometry,
  midsole: createMidsoleGeometry,
  lattice: createLatticeGeometry,
  plate: createPlateGeometry,
  sole: createSoleGeometry,
  laces: createLacesGeometry,
  eyelets: createEyeletsGeometry,
  heelExo: createHeelExoGeometry,
  heelDial: createHeelDialGeometry,
  anchors: createAnchorsGeometry,
  accents: createAccentsGeometry,
};

// ─── ProceduralShoe Component ────────────────────────────────────────────

interface ProceduralShoeProps {
  colorway?: Colorway;
  exploded?: number;
  onPartClick?: (partId: string) => void;
}

export function ProceduralShoe({
  colorway,
  exploded = 0,
  onPartClick,
}: ProceduralShoeProps) {
  const groupRef = useRef<Group>(new Group());
  const meshesRef = useRef<Map<string, Mesh>>(new Map());

  // Build geometries and materials once per colorway
  const { geometries, materials } = useMemo(() => {
    const geos = new Map<string, BufferGeometry>();
    const mats = new Map<string, MeshPhysicalMaterial>();

    PARTS.forEach((part) => {
      const builder = GEOMETRY_BUILDERS[part.id];
      if (!builder) return;

      const geometry = builder();
      geos.set(part.id, geometry);

      const preset = MATERIAL_PRESETS[part.defaultMaterial];
      const material = new MeshPhysicalMaterial({
        color: new THREE.Color(colorway?.colors[part.id] ?? '#FFFFFF'),
        name: part.id,
        roughness: preset.roughness,
        metalness: preset.metalness,
        clearcoat: preset.clearcoat,
        clearcoatRoughness: preset.clearcoatRoughness,
        sheen: preset.sheen,
        sheenRoughness: preset.sheenRoughness,
        transmission: preset.transmission,
        thickness: preset.thickness,
        ior: preset.ior,
      });
      mats.set(part.id, material);
    });

    return { geometries: geos, materials: mats };
  }, [colorway?.id]);

  // Initialize meshes
  useLayoutEffect(() => {
    const group = groupRef.current;
    group.clear();
    meshesRef.current.clear();

    PARTS.forEach((part) => {
      const geometry = geometries.get(part.id);
      const material = materials.get(part.id);
      if (!geometry || !material) return;

      const mesh = new Mesh(geometry, material);
      mesh.name = part.id;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.partId = part.id;

      meshesRef.current.set(part.id, mesh);
      group.add(mesh);
    });
  }, [geometries, materials]);

  // Handle explode animation
  useLayoutEffect(() => {
    meshesRef.current.forEach((mesh, partId) => {
      const vector = EXPLODE_VECTORS[partId];
      if (vector) {
        const [x, y, z] = vector;
        const target = new THREE.Vector3(x, y, z);
        mesh.position.lerp(target, exploded);
      }
    });
  }, [exploded]);

  // Raycast for part selection (handled by parent)
  const handleClick = useCallback((_event: React.MouseEvent<HTMLCanvasElement>) => {
    // Raycasting handled by parent ModelViewer
  }, []);

  // Render meshes from refs
  const meshElements = useMemo(() => {
    return PARTS.map((part) => {
      const mesh = meshesRef.current.get(part.id);
      if (!mesh) return null;
      return (
        <mesh
          key={part.id}
          ref={mesh}
          name={part.id}
          castShadow
          receiveShadow
          userData={{ partId: part.id }}
        />
      );
    });
  }, [meshesRef.current.size]);

  return (
    <group ref={groupRef} onClick={handleClick}>
      {meshElements}
    </group>
  );
}

export default ProceduralShoe;