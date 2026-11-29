/**
 * Orbitsole Studio — ModelViewer
 * R3F + Drei canvas with Studio HDRI environment, ContactShadows,
 * damped OrbitControls, loading progress, ErrorBoundary, static image fallback.
 */

'use client';

import * as THREE from 'three';
import { MeshStandardMaterial } from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Environment,
  ContactShadows,
  OrbitControls,
  Html,
} from '@react-three/drei';
import { Suspense, useEffect, useRef, useState, Component, ReactNode } from 'react';

// Simple ErrorBoundary for R3F
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

interface ErrorBoundaryProps {
  fallback: (error: Error, reset: () => void) => ReactNode;
  children: ReactNode;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  reset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return this.props.fallback(this.state.error!, this.reset);
    }
    return this.props.children;
  }
}

import { loadModel, LoadedModel } from '@/lib/3d/loader';
import { Colorway, SIGNATURE_COLORWAYS } from '@/lib/3d/colorways';
import ProceduralShoe from './ProceduralShoe';

// ─── Types ────────────────────────────────────────────────────────────────

interface ModelViewerProps {
  colorway?: Colorway;
  exploded?: number;
  lighting?: 'studioDaylight' | 'cyberNeon' | 'warmGoldenHour';
  onPartClick?: (partId: string) => void;
  onLoad?: (model: LoadedModel) => void;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

// ─── Loading Progress Component ──────────────────────────────────────────

function LoadingProgress() {
  return (
    <Html
      wrapperClass="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
      style={{ transform: 'translate(-50%, -50%)' }}
    >
      <div className="flex flex-col items-center gap-4 text-white/80 font-mono">
        <div className="relative w-48 h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-cyan-400/80 rounded-full transition-all duration-300 ease-out"
            style={{ width: '0%' }}
          />
        </div>
        <p className="text-xs tracking-widest uppercase">
          Loading Orbitsole O-01
        </p>
      </div>
    </Html>
  );
}

// ─── Fallback Static Image ────────────────────────────────────────────────

function StaticFallback({ colorway }: { colorway?: Colorway }) {
  const cw = colorway ?? SIGNATURE_COLORWAYS[0];
  const upperColor = cw.colors.upper;

  return (
    <div
      className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-black"
      style={{ background: `linear-gradient(135deg, ${upperColor}22, #0A0A0F)` }}
      aria-hidden="true"
    >
      <div className="text-center p-8">
        <svg
          width="200"
          height="160"
          viewBox="0 0 200 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mx-auto opacity-60"
        >
          {/* Simplified shoe silhouette */}
          <path
            d="M100 140 Q130 140 140 120 Q155 90 145 50 Q140 20 100 15 Q60 20 55 50 Q45 90 60 120 Q70 140 100 140"
            stroke={upperColor}
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M60 120 Q75 110 90 110 Q110 110 125 120"
            stroke={upperColor}
            strokeWidth="1.5"
            fill="none"
            opacity="0.5"
          />
        </svg>
        <p className="mt-6 text-xs font-mono tracking-widest uppercase text-white/50">
          Orbitsole O-01 "Apsis"
        </p>
        <p className="mt-2 text-[10px] text-white/30">
          WebGL unavailable — showing static preview
        </p>
        <p className="mt-4 text-[10px] text-white/20">
          Concept project, not for sale
        </p>
      </div>
    </div>
  );
}

// ─── Camera Controls ──────────────────────────────────────────────────────

function CameraControls({
  enabled,
  enableDamping = true,
  dampingFactor = 0.05,
  minDistance = 0.5,
  maxDistance = 2.5,
  minPolarAngle = 0.15,
  maxPolarAngle = Math.PI / 2 - 0.05,
}: {
  enabled?: boolean;
  enableDamping?: boolean;
  dampingFactor?: number;
  minDistance?: number;
  maxDistance?: number;
  minPolarAngle?: number;
  maxPolarAngle?: number;
}) {
  return (
    <OrbitControls
      enableDamping={enableDamping}
      dampingFactor={dampingFactor}
      minDistance={minDistance}
      maxDistance={maxDistance}
      minPolarAngle={minPolarAngle}
      maxPolarAngle={maxPolarAngle}
      enablePan={false}
      enableZoom={true}
      autoRotate={!enabled}
      autoRotateSpeed={0.3}
      target={[0, 0.06, 0]}
    />
  );
}

// ─── Scene Content ────────────────────────────────────────────────────────

function SceneContent({
  colorway,
  exploded = 0,
  lighting = 'studioDaylight',
  onPartClick,
  onLoad,
}: ModelViewerProps) {
  const modelRef = useRef<LoadedModel | null>(null);
  const [useProcedural, setUseProcedural] = useState(false);

  // Load GLB model
  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const model = await loadModel('/models/orbitsole.glb');

        if (mounted && model.meshes.size > 0) {
          modelRef.current = model;
          onLoad?.(model);
        } else if (mounted) {
          setUseProcedural(true);
        }
      } catch (error) {
        if (mounted) {
          console.warn('[ModelViewer] GLB load failed, using procedural:', error);
          setUseProcedural(true);
        }
      }
    }

    load();

    return () => {
      mounted = false;
      if (modelRef.current) {
        modelRef.current = null;
      }
    };
  }, [onLoad]);

  // Apply colorway to loaded model
  useEffect(() => {
    if (!modelRef.current || useProcedural) return;

    const { meshes } = modelRef.current;
    meshes.forEach((mesh, partId) => {
      const color = colorway?.colors[partId];
      if (color && mesh.material) {
        const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        if (mat instanceof MeshStandardMaterial) {
          mat.color.set(color);
          mat.needsUpdate = true;
        }
      }
    });
  }, [colorway, useProcedural]);

  // Apply explode transform
  useEffect(() => {
    if (!modelRef.current || useProcedural) return;

    const { meshes } = modelRef.current;
    meshes.forEach((mesh, partId) => {
      // Explode handled by procedural or external control
    });
  }, [exploded, useProcedural]);

  // Render either loaded model or procedural fallback
  if (useProcedural) {
    return (
      <ProceduralShoe
        colorway={colorway}
        exploded={exploded}
        onPartClick={onPartClick}
      />
    );
  }

  if (!modelRef.current) {
    return null; // Loading...
  }

  const { scene } = modelRef.current;

  return (
    <group>
      <primitive object={scene} dispose={null} />
    </group>
  );
}

// ─── Environment Presets ──────────────────────────────────────────────────

function StudioEnvironment({ preset }: { preset: 'studioDaylight' | 'cyberNeon' | 'warmGoldenHour' }) {
  const environments = {
    studioDaylight: '/hdri/studio_daylight.hdr',
    cyberNeon: '/hdri/cyber_neon.hdr',
    warmGoldenHour: '/hdri/golden_hour.hdr',
  };

  return (
    <Environment
      preset={environments[preset] as any}
      background={false}
      ground={false}
    />
  );
}

// ─── Main ModelViewer Component ──────────────────────────────────────────

export function ModelViewer({
  colorway = SIGNATURE_COLORWAYS[0],
  exploded = 0,
  lighting = 'studioDaylight',
  onPartClick,
  onLoad,
  className = '',
  style,
  children,
}: ModelViewerProps) {
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Check WebGL availability and reduced motion preference
  useEffect(() => {
    const checkWebGL = () => {
      try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        setWebglAvailable(!!gl);
      } catch {
        setWebglAvailable(false);
      }
    };

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    checkWebGL();

    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Show static fallback if WebGL unavailable or reduced motion
  if (!webglAvailable || reducedMotion) {
    return (
      <div
        ref={canvasRef as any}
        className={`relative w-full h-full ${className}`}
        style={{ ...style, minHeight: '500px' }}
        role="img"
        aria-label="Orbitsole O-01 Apsis - static preview"
      >
        <StaticFallback colorway={colorway} />
      </div>
    );
  }

  return (
    <div
      ref={canvasRef as any}
      className={`relative w-full h-full ${className}`}
      style={{ ...style, minHeight: '500px' }}
    >
      <Canvas
        camera={{ position: [0, 0.15, 0.8], fov: 40, near: 0.1, far: 100 }}
        gl={{ preserveDrawingBuffer: true, antialias: true, alpha: true }}
        dpr={[1, 2]}
        shadows
        onCreated={({ gl }) => {
          gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.0;
        }}
      >
        <Suspense fallback={<LoadingProgress />}>
          <ErrorBoundary
            fallback={(err: Error, reset: () => void) => (
              <Html
                wrapperClass="fixed inset-0 flex items-center justify-center z-50"
              >
                <div className="text-center p-8 text-white/80">
                  <p className="font-mono text-sm mb-2">Failed to load 3D model</p>
                  <p className="text-xs text-white/40 mb-4">{err?.message ?? 'Unknown error'}</p>
                  <button
                    onClick={reset}
                    className="px-4 py-2 text-xs font-mono bg-white/10 border border-white/20 rounded hover:bg-white/20 transition"
                  >
                    Retry
                  </button>
                </div>
              </Html>
            )}
          >
            <StudioEnvironment preset={lighting} />
            <SceneContent
              colorway={colorway}
              exploded={exploded}
              lighting={lighting}
              onPartClick={onPartClick}
              onLoad={onLoad}
            />
            {children}
            <ContactShadows
              opacity={0.15}
              scale={1.5}
              blur={2}
              far={0.5}
              resolution={256}
              color="#000000"
            />
            <CameraControls enabled={true} />
          </ErrorBoundary>
        </Suspense>
      </Canvas>

      {/* Reduced motion / WebGL fallback indicator */}
      {reducedMotion && (
        <Html
          wrapperClass="absolute bottom-4 left-4 z-10 pointer-events-none"
        >
          <div className="px-3 py-1.5 bg-black/60 backdrop-blur-sm rounded text-[10px] font-mono text-white/60">
            Reduced motion enabled
          </div>
        </Html>
      )}
    </div>
  );
}

export default ModelViewer;