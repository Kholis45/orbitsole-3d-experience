'use client';

import { Suspense, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, ContactShadows, OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { ProceduralShoe } from './ProceduralShoe';
import { useConfiguratorStore, colorways } from '@/store/useConfiguratorStore';

const DPR: [number, number] = [1, 2];

function ModelCanvas() {
  const { colorway, lighting, explodedFactor } = useConfiguratorStore();
  const { camera, gl } = useThree();
  const targetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.02, 0));

  useFrame(() => {
    const controls = (gl as any).controls;
    if (controls) {
      controls.target.lerp(targetRef.current, 0.1);
      controls.update();
    }
  });

  return (
    <group>
      <Environment
        preset={lighting === 'daylight' ? 'studio' : lighting === 'neon' ? 'city' : 'sunset'}
        background={false}
        ground={false}
      />
      <ContactShadows
        position={[0, -0.07, 0]}
        opacity={0.3}
        scale={1.5}
        blur={2}
        far={0.5}
      />
      <Suspense fallback={<LoadingManager />}>
        <ModelSwitch colorway={colorway} explodedFactor={explodedFactor} />
      </Suspense>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={true}
        minZoom={0.5}
        maxZoom={3}
        minPolarAngle={0.1}
        maxPolarAngle={Math.PI / 2 - 0.05}
        target={targetRef.current}
      />
    </group>
  );
}

import { useRef } from 'react';

function ModelSwitch({ colorway, explodedFactor }: { colorway: any; explodedFactor: number }) {
  return <ProceduralShoe colorway={colorway} explodeFactor={explodedFactor} />;
}

function LoadingManager() {
  return (
    <Html fullscreen>
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        height: '100%', gap: '1rem', color: '#888', fontFamily: 'Inter, system-ui'
      }}>
        <div style={{ width: 48, height: 48, border: '3px solid #e0e0', borderTopColor: '#0066FF', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ margin: 0, fontSize: 14 }}>Loading Orbitsole Aether…</p>
        <style jsx>{`
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    </Html>
  );
}

function FallbackShoe({ colorway }: { colorway: any }) {
  const { setColorway } = useConfiguratorStore.getState();
  return (
    <Html fullscreen>
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        height: '100%', gap: '1rem', padding: '2rem', textAlign: 'center',
        background: 'linear-gradient(180deg, #fafafa 0%, #f0f0f5 100%)',
        color: '#1A1A2E', fontFamily: 'Inter, system-ui'
      }}>
        <svg width="120" height="120" viewBox="0 0 120 120" fill="none" style={{ opacity: 0.3 }}>
          <ellipse cx="60" cy="70" rx="40" ry="15" stroke="#0066FF" strokeWidth="2" fill="none" />
          <path d="M20 70 Q20 30 60 30 Q100 30 100 70" stroke="#0066FF" strokeWidth="2" fill="none" />
          <path d="M35 70 L35 50" stroke="#0066FF" strokeWidth="1.5" strokeDasharray="4 4" />
          <path d="M85 70 L85 50" stroke="#0066FF" strokeWidth="1.5" strokeDasharray="4 4" />
        </svg>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>WebGL Unavailable</h2>
        <p style={{ margin: 0, fontSize: 14, color: '#666', maxWidth: 280 }}>
          Your browser or device doesn't support WebGL. Showing static fallback.
        </p>
        <FallbackColorSwitch colorway={colorway} />
      </div>
    </Html>
  );
}

function FallbackColorSwitch({ colorway }: { colorway: any }) {
  const { setColorway } = useConfiguratorStore.getState();
  return (
    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '1rem' }}>
      {colorways.map((cw: typeof colorways[0]) => (
        <button
          key={cw.name}
          onClick={() => setColorway(cw)}
          style={{
            padding: '0.5rem 1rem', borderRadius: 9999, border: 'none',
            background: cw.name === colorway.name ? '#0066FF' : '#fff',
            color: cw.name === colorway.name ? '#fff' : '#1A1A2E',
            fontSize: 13, fontWeight: 500, cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)', transition: 'all 0.2s'
          }}
        >
          {cw.name}
        </button>
      ))}
    </div>
  );
}

export function ModelViewer() {
  const [mounted, setMounted] = useState(false);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    setMounted(true);
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) setWebglError(true);
  }, []);

  if (!mounted) {
    return (
      <div style={{ width: '100%', height: '100%', minHeight: 500, background: '#fafafa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingManager />
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100%', minHeight: 500, position: 'relative' }}>
      <Canvas
        camera={{ position: [0, 0.1, 0.6], fov: 45 }}
        gl={{ preserveDrawingBuffer: true, antialias: true, alpha: true }}
        dpr={DPR}
        shadows
        onCreated={({ gl }) => {
          gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
      >
        {webglError ? <FallbackShoe colorway={useConfiguratorStore.getState().colorway} /> : <ModelCanvas />}
      </Canvas>
      <ConceptBadge />
    </div>
  );
}

function ConceptBadge() {
  return (
    <Html
      transform
      position={[0, -0.25, 0]}
      style={{ pointerEvents: 'none', userSelect: 'none' }}
    >
      <div style={{
        fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase',
        color: 'rgba(0,0,0,0.3)', fontFamily: 'JetBrains Mono, monospace',
        whiteSpace: 'nowrap', opacity: 0.6
      }}>
        Concept project, not for sale
      </div>
    </Html>
  );
}