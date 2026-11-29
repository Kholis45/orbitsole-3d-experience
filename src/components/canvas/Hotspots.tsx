/**
 * Orbitsole Studio — Interactive Hotspots
 * 3D spatial pins anchored to specific shoe parts.
 * Clicking focuses camera and opens technical spec card.
 */

'use client';

import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useState, useRef, useCallback, useMemo } from 'react';
import { gsap } from 'gsap';
import { PARTS, EXPLODE_VECTORS } from '@/lib/3d/colorways';

// Register GSAP
if (typeof window !== 'undefined') {
  gsap.registerPlugin();
}

// ─── Hotspot Definitions ────────────────────────────────────────────────

interface HotspotSpec {
  id: string;
  partId: string;           // Must match part name from PARTS
  position: [number, number, number]; // Local position on the part
  title: string;
  description: string;
  specs: { label: string; value: string }[];
}

export const HOTSPOTS: HotspotSpec[] = [
  // Chapter 2: Upper & Breathable Knit
  {
    id: 'forefoot-zone',
    partId: 'upper',
    position: [0.02, 0.06, 0.07],
    title: 'Forefoot Thermoregulation Mesh',
    description: 'Open-structure 3D-knit zone mapped to high-sweat regions. 18,000 g/m²/24h breathability (ASTM E96).',
    specs: [
      { label: 'Construction', value: 'Single-piece tubular knit' },
      { label: 'Yarn', value: '68% recycled polyester / 32% bio-TPU' },
      { label: 'Weight', value: '42g (M10/W11.5)' },
      { label: 'Stretch', value: '4-way, zone-calibrated' },
    ],
  },
  {
    id: 'midfoot-cage',
    partId: 'upper',
    position: [-0.03, 0.09, 0.02],
    title: 'Torsional Lockdown Cage',
    description: 'Integrated TPU-reinforced knit structure wraps the midfoot. Zero overlays, pure fiber architecture.',
    specs: [
      { label: 'Material', value: 'TPU-coated high-tenacity yarn' },
      { label: 'Function', value: 'Torsional rigidity without bulk' },
      { label: 'Integration', value: 'Knit-in, no adhesives' },
    ],
  },
  {
    id: 'collar',
    partId: 'upper',
    position: [0, 0.135, 0],
    title: 'Adaptive Elasticized Collar',
    description: 'Seamless transition from knit to elasticized cuff. Disappears at the ankle — no pressure points.',
    specs: [
      { label: 'Material', value: 'Elastane-blend knit' },
      { label: 'Entry', value: 'Slip-on compatible' },
      { label: 'Retention', value: 'Gentle compression hold' },
    ],
  },
  {
    id: 'lace-path',
    partId: 'upper',
    position: [0.025, 0.09, 0.04],
    title: 'Organic Lace Routing',
    description: 'Lace eyelets integrated directly into knit structure. Flat Dyneema® laces follow anatomical curve.',
    specs: [
      { label: 'Lace', value: 'Dyneema® core, recycled polyester sheath' },
      { label: 'Eyelets', value: 'TPU, knit-integrated' },
      { label: 'Stretch', value: 'Zero elongation under load' },
    ],
  },

  // Chapter 3: Midsole Cushioning & Energy Return
  {
    id: 'carrier',
    partId: 'midsole',
    position: [0.02, 0.03, 0.05],
    title: 'PEBAX® 63A Carrier Foam',
    description: 'Lightweight, temperature-stable carrier. 38mm heel / 28mm forefoot stack. 10mm drop.',
    specs: [
      { label: 'Compound', value: 'PEBAX® 63A (Arkema)' },
      { label: 'Hardness', value: '52 Shore A' },
      { label: 'Stack Height', value: '38mm / 28mm (heel/forefoot)' },
      { label: 'Drop', value: '10mm' },
    ],
  },
  {
    id: 'lattice',
    partId: 'lattice',
    position: [-0.02, 0.03, 0.02],
    title: 'Nitrogen-Infused TPU Gyroid Lattice',
    description: '3D-printed gyroid geometry, nitrogen-expanded. 45% infill. Uniform compression, 87% energy return.',
    specs: [
      { label: 'Geometry', value: 'Gyroid minimal surface' },
      { label: 'Infill', value: '45%' },
      { label: 'Expansion', value: 'Nitrogen-infused TPU' },
      { label: 'Energy Return', value: '87% (ASTM F2977)' },
    ],
  },
  {
    id: 'plate',
    partId: 'plate',
    position: [0, 0.025, 0.03],
    title: 'Carbon-Fiber Propulsion Plate',
    description: 'Unidirectional carbon fiber, 1.2mm thick. Full-length. Snaps runner forward at toe-off.',
    specs: [
      { label: 'Material', value: 'Unidirectional carbon fiber' },
      { label: 'Thickness', value: '1.2mm' },
      { label: 'Span', value: 'Full-length' },
      { label: 'Function', value: 'Propulsive toe-off assist' },
    ],
  },
  {
    id: 'window',
    partId: 'midsole',
    position: [0.04, 0.02, -0.02],
    title: 'Structural Transparency Window',
    description: 'Midsole sidewall windows reveal internal lattice. Verification, not aesthetics.',
    specs: [
      { label: 'Purpose', value: 'Visual verification of lattice integrity' },
      { label: 'Material', value: 'Same PEBAX carrier (transparent grade)' },
    ],
  },

  // Chapter 4: Outsole Traction & Modular Heel Lock
  {
    id: 'tread',
    partId: 'sole',
    position: [0, -0.005, 0.02],
    title: 'Radial Orbital Tread Geometry',
    description: 'Lug angles calculated from gait force vectors. Each lug oriented to its specific loading vector.',
    specs: [
      { label: 'Compound', value: '70% natural / 30% synthetic rubber' },
      { label: 'Geometry', value: 'Radial orbital arrangement' },
      { label: 'Lug Depth', value: '3.2mm' },
      { label: 'Wet Grip', value: '0.82 coeff (SATRA TM144)' },
    ],
  },
  {
    id: 'siping',
    partId: 'sole',
    position: [0.03, -0.005, -0.03],
    title: 'Micro-Textured Wet Siping',
    description: 'Sub-millimeter sipes on lug faces. Channels water, increases edge count for wet traction.',
    specs: [
      { label: 'Sipe Width', value: '0.3mm' },
      { label: 'Depth', value: '1.5mm' },
      { label: 'Pattern', value: 'Multi-directional' },
    ],
  },
  {
    id: 'heel-dial',
    partId: 'heelDial',
    position: [-0.055, 0.08, -0.02],
    title: 'Magnetic Heel-Lock Dial',
    description: 'Neodymium magnetic engagement. Tool-free. 150N retention. Satisfying tactile click.',
    specs: [
      { label: 'Mechanism', value: 'Neodymium magnetic dial' },
      { label: 'Retention', value: '150N' },
      { label: 'Adjustment', value: 'Tool-free, 1/4 turn' },
      { label: 'Durability', value: '10,000+ cycles tested' },
    ],
  },
  {
    id: 'anchors',
    partId: 'anchors',
    position: [-0.048, 0.08, -0.035],
    title: 'Tensile Anchor Points',
    description: 'Two high-strength anchors connect dial to exoskeleton. Load path: dial → anchors → exo → upper.',
    specs: [
      { label: 'Count', value: '2 (proximal/distal)' },
      { label: 'Material', value: 'Forged 7075-T6 aluminum' },
      { label: 'Load Rating', value: '500N each' },
    ],
  },
  {
    id: 'exoskeleton',
    partId: 'heelExo',
    position: [-0.05, 0.1, -0.01],
    title: 'TPU Heel Exoskeleton',
    description: 'External wrap from midfoot to collar. Visible structural path. Replaceable as module.',
    specs: [
      { label: 'Material', value: 'Glass-filled TPU' },
      { label: 'Coverage', value: 'Midfoot → collar' },
      { label: 'Modularity', value: 'User-replaceable' },
      { label: 'Weight', value: '18g' },
    ],
  },
];

// ─── Hotspot Pin Component ──────────────────────────────────────────────

interface HotspotPinProps {
  spec: HotspotSpec;
  worldPosition: THREE.Vector3;
  isActive: boolean;
  onClick: () => void;
  camera: THREE.Camera;
}

function HotspotPin({ spec, worldPosition, isActive, onClick, camera }: HotspotPinProps) {
  const [screenPos, setScreenPos] = useState({ x: 0, y: 0, visible: true });
  const pinRef = useRef<HTMLDivElement>(null);

  // Project 3D position to screen
  useFrame(({ camera: cam }) => {
    const vector = worldPosition.clone().project(cam);
    const x = (vector.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-vector.y * 0.5 + 0.5) * window.innerHeight;
    const visible = vector.z < 1 && vector.z > -1;

    setScreenPos({ x, y, visible });
  });

  if (!screenPos.visible) return null;

  return (
    <Html
      transform
      style={{
        position: 'absolute',
        left: screenPos.x,
        top: screenPos.y,
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'auto',
        zIndex: 100,
      }}
    >
      <div
        ref={pinRef}
        className={`hotspot-pin ${isActive ? 'active' : ''}`}
        onClick={onClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onClick()}
        aria-label={spec.title}
      >
        <div className="pin-outer">
          <div className="pin-inner" />
        </div>
        {isActive && (
          <div className="pin-label">{spec.title}</div>
        )}
      </div>
    </Html>
  );
}

// ─── Hotspot Card Component ─────────────────────────────────────────────

interface HotspotCardProps {
  spec: HotspotSpec | null;
  onClose: () => void;
}

function HotspotCard({ spec, onClose }: HotspotCardProps) {
  if (!spec) return null;

  return (
    <Html
      wrapperClass="fixed bottom-4 right-4 z-50 max-w-sm md:max-w-md"
    >
      <div
        className="glassmorphic p-5 rounded-xl shadow-2xl border border-white/10 animate-slide-up"
        role="dialog"
        aria-labelledby="hotspot-title"
        aria-describedby="hotspot-desc"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 id="hotspot-title" className="font-mono text-sm font-semibold text-white tracking-widest uppercase mb-2">
              {spec.title}
            </h3>
            <p id="hotspot-desc" className="text-white/80 text-sm leading-relaxed mb-4">
              {spec.description}
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {spec.specs.map((s, i) => (
                <div key={i} className="flex flex-col gap-0.5">
                  <span className="text-white/40 font-mono tracking-wider uppercase">{s.label}</span>
                  <span className="text-white/90">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-white/50 hover:text-white transition-colors flex-shrink-0"
            aria-label="Close hotspot"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>
    </Html>
  );
}

// ─── Main Hotspots Component ────────────────────────────────────────────

interface HotspotsProps {
  meshes: Map<string, THREE.Mesh>;
  exploded: number;
  enabled?: boolean;
  onPartFocus?: (partId: string) => void;
}

export function Hotspots({
  meshes,
  exploded = 0,
  enabled = true,
  onPartFocus,
}: HotspotsProps) {
  const { camera } = useThree();
  const [activeHotspot, setActiveHotspot] = useState<HotspotSpec | null>(null);
  const [hoveredHotspot, setHoveredHotspot] = useState<string | null>(null);
  const hotspotRefs = useRef<Map<string, THREE.Vector3>>(new Map());

  // Compute world positions for each hotspot (accounting for explode)
  useFrame(() => {
    if (!enabled) return;

    hotspotRefs.current.clear();

    HOTSPOTS.forEach((spec) => {
      const mesh = meshes.get(spec.partId);
      if (!mesh) return;

      // Get local position on mesh, apply explode offset
      const localPos = new THREE.Vector3(...spec.position);
      const explodeVec = EXPLODE_VECTORS[spec.partId];
      if (explodeVec) {
        const [ex, ey, ez] = explodeVec;
        localPos.add(new THREE.Vector3(ex, ey, ez).multiplyScalar(exploded));
      }

      // Convert to world
      const worldPos = localPos.applyMatrix4(mesh.matrixWorld);
      hotspotRefs.current.set(spec.id, worldPos);
    });
  });

  const handleHotspotClick = useCallback((spec: HotspotSpec) => {
    setActiveHotspot(spec);
    onPartFocus?.(spec.partId);
  }, [onPartFocus]);

  const handleClose = useCallback(() => {
    setActiveHotspot(null);
  }, []);

  if (!enabled) return null;

  return (
    <>
      {/* Hotspot Pins */}
      {HOTSPOTS.map((spec) => {
        const worldPos = hotspotRefs.current.get(spec.id);
        if (!worldPos) return null;

        const isHovered = hoveredHotspot === spec.id;
        const isActive = activeHotspot?.id === spec.id;

        return (
          <HotspotPin
            key={spec.id}
            spec={spec}
            worldPosition={worldPos}
            isActive={isActive || isHovered}
            onClick={() => handleHotspotClick(spec)}
            camera={camera}
          />
        );
      })}

      {/* Hotspot Detail Card */}
      <HotspotCard spec={activeHotspot} onClose={handleClose} />
    </>
  );
}

export default Hotspots;