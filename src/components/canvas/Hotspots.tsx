'use client';

import { useState, useRef, useEffect } from 'react';
import { Html } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { PART_NAMES, type PartName, PART_HOTSPOT_OFFSETS, PART_DISPLAY_NAMES } from '@/lib/3d/part-spec';
import { HOTSPOT_SPECS } from '@/lib/3d/chapters';
import { useConfiguratorStore } from '@/store/useConfiguratorStore';

interface HotspotsProps {
  activeChapter: number;
  explodedFactor: number;
}

export function Hotspots({ activeChapter, explodedFactor }: HotspotsProps) {
  const { camera } = useThree();
  const { selectedPart, setSelectedPart } = useConfiguratorStore();
  const [visibleHotspots, setVisibleHotspots] = useState<PartName[]>([]);

  // Chapter hotspot mapping
  const CHAPTER_HOTSPOTS: Record<number, PartName[]> = {
    0: ['upper', 'accent', 'midsole'],
    1: ['upper', 'eyelets', 'laces', 'accent'],
    2: ['midsole', 'midsole_rim', 'accent'],
    3: ['sole', 'heel_medial', 'heel_lateral', 'accent'],
  };

  const activeHotspotParts = (CHAPTER_HOTSPOTS[activeChapter] || []) as PartName[];

  // Update visible hotspots based on chapter
  useEffect(() => {
    setVisibleHotspots(activeHotspotParts);
  }, [activeChapter]);

  return (
    <>
      {visibleHotspots.map((partName) => (
        <HotspotPin
          key={partName}
          partName={partName}
          explodedFactor={explodedFactor}
          isSelected={selectedPart === partName}
          onSelect={setSelectedPart}
        />
      ))}
      {selectedPart && (
        <HotspotPanel partName={selectedPart} onClose={() => setSelectedPart(null)} />
      )}
    </>
  );
}

interface HotspotPinProps {
  partName: PartName;
  explodedFactor: number;
  isSelected: boolean;
  onSelect: (part: PartName | null) => void;
}

function HotspotPin({ partName, explodedFactor, isSelected, onSelect }: HotspotPinProps) {
  const offset = PART_HOTSPOT_OFFSETS[partName];
  const vec = new THREE.Vector3(offset[0], offset[1], offset[2]);
  
  // Apply explode factor to position
  const explodeVec = new THREE.Vector3(
    offset[0] * explodedFactor,
    offset[1] * explodedFactor,
    offset[2] * explodedFactor
  );
  
  const finalPosition = vec.clone().add(explodeVec);

  return (
    <Html
      transform
      position={finalPosition.toArray()}
      style={{ pointerEvents: 'auto' }}
    >
      <button
        onClick={() => onSelect(partName)}
        className={`hotspot-pin ${isSelected ? 'selected' : ''}`}
        aria-label={`View ${PART_DISPLAY_NAMES[partName]} details`}
        style={{
          width: 16,
          height: 16,
          borderRadius: '50%',
          background: isSelected ? '#0066FF' : 'rgba(255,255,255,0.9)',
          border: '2px solid #0066FF',
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
          cursor: 'pointer',
          transition: 'transform 0.2s, background 0.2s',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: isSelected ? 1 : 0.8,
          transform: isSelected ? 'scale(1.2)' : 'scale(1)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.3)';
          e.currentTarget.style.background = '#0066FF';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = isSelected ? 'scale(1.2)' : 'scale(1)';
          e.currentTarget.style.background = isSelected ? '#0066FF' : 'rgba(255,255,255,0.9)';
        }}
      >
        <span style={{
          width: 6, height: 6, borderRadius: '50%',
          background: isSelected ? '#fff' : '#0066FF',
        }} />
      </button>
    </Html>
  );
}

interface HotspotPanelProps {
  partName: PartName;
  onClose: () => void;
}

function HotspotPanel({ partName, onClose }: HotspotPanelProps) {
  const specs = HOTSPOT_SPECS[partName] || [];
  const displayName = PART_DISPLAY_NAMES[partName];

  return (
    <Html
      fullscreen
      position={[0, 0, 0]}
      style={{ pointerEvents: 'auto', zIndex: 100 }}
    >
      <div
        className="hotspot-panel-overlay"
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 100,
          animation: 'fadeIn 0.2s ease-out',
        }}
      >
        <div
          className="hotspot-panel"
          onClick={(e) => e.stopPropagation()}
          style={{
            background: '#fff',
            borderRadius: 16,
            padding: 24,
            maxWidth: 320,
            width: '90%',
            boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            transform: 'scale(1)',
            animation: 'slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: '#1A1A2E' }}>{displayName}</h3>
            <button
              onClick={onClose}
              style={{
                width: 32, height: 32, borderRadius: '50%',
                border: 'none', background: 'rgba(0,0,0,0.05)',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18, lineHeight: 1, color: '#666',
              }}
              aria-label="Close panel"
            >
              ×
            </button>
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            {specs.map((spec, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between',
                paddingBottom: 12, borderBottom: '1px solid #f0f0f0',
              }}>
                <span style={{ color: '#888', fontSize: 13, fontWeight: 500 }}>{spec.label}</span>
                <span style={{ color: '#1A1A2E', fontSize: 13, fontWeight: 600, textAlign: 'right' }}>{spec.value}</span>
              </div>
            ))}
          </div>
        </div>
        <style jsx>{`
          @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
          @keyframes slideUp { from { opacity: 0; transform: scale(0.95) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        `}</style>
      </div>
    </Html>
  );
}