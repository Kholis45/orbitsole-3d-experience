/**
 * Orbitsole Studio — Performance Monitor
 * Adaptive DPR scaling, frame rate monitoring, memory leak detection.
 */

'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

// ─── Types ────────────────────────────────────────────────────────────────

interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  memory: number; // MB
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
}

// ─── PerformanceMonitor Component ────────────────────────────────────────

interface PerformanceMonitorProps {
  enabled?: boolean;
  targetFPS?: number;
  minDPR?: number;
  maxDPR?: number;
  onMetrics?: (metrics: PerformanceMetrics) => void;
}

export function PerformanceMonitor({
  enabled = true,
  targetFPS = 55,
  minDPR = 1,
  maxDPR = 2,
  onMetrics,
}: PerformanceMonitorProps) {
  const { gl, scene, camera } = useThree();
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    fps: 60,
    frameTime: 16.67,
    memory: 0,
    drawCalls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
  });

  const frameTimes = useRef<number[]>([]);
  const lastTime = useRef(performance.now());
  const frameCount = useRef(0);
  const dprAdjustmentCooldown = useRef(0);

  // Adaptive DPR logic
  useFrame((state, delta) => {
    if (!enabled) return;

    const now = performance.now();
    const frameTime = now - lastTime.current;
    lastTime.current = now;

    frameTimes.current.push(frameTime);
    if (frameTimes.current.length > 60) frameTimes.current.shift();

    frameCount.current++;

    // Calculate FPS every 30 frames
    if (frameCount.current % 30 === 0) {
      const avgFrameTime = frameTimes.current.reduce((a, b) => a + b, 0) / frameTimes.current.length;
      const fps = 1000 / avgFrameTime;

      // Memory info (Chrome only)
      let memory = 0;
      if ('memory' in performance) {
        memory = (performance as any).memory.usedJSHeapSize / 1024 / 1024;
      }

      // Three.js renderer info
      const info = gl.info;
      const drawCalls = info.render.calls;
      const triangles = info.render.triangles;
      const geometries = info.memory.geometries;
      const textures = info.memory.textures;

      const newMetrics: PerformanceMetrics = {
        fps: Math.round(fps),
        frameTime: Math.round(avgFrameTime * 100) / 100,
        memory: Math.round(memory * 100) / 100,
        drawCalls,
        triangles,
        geometries,
        textures,
      };

      setMetrics(newMetrics);
      onMetrics?.(newMetrics);

      // Adaptive DPR: lower if FPS drops below target
      const currentDPR = gl.getPixelRatio();
      if (dprAdjustmentCooldown.current === 0) {
        if (fps < targetFPS - 5 && currentDPR > minDPR) {
          const newDPR = Math.max(minDPR, currentDPR - 0.25);
          gl.setPixelRatio(newDPR);
          dprAdjustmentCooldown.current = 120; // 2 seconds at 60fps
        } else if (fps > targetFPS + 10 && currentDPR < maxDPR) {
          const newDPR = Math.min(maxDPR, currentDPR + 0.25);
          gl.setPixelRatio(newDPR);
          dprAdjustmentCooldown.current = 120;
        }
      }

      if (dprAdjustmentCooldown.current > 0) {
        dprAdjustmentCooldown.current--;
      }
    }
  });

  // Expose metrics for debug overlay
  return null;
}

// ─── Debug Overlay (Development Only) ────────────────────────────────────

interface DebugOverlayProps {
  metrics: PerformanceMetrics;
  visible?: boolean;
}

export function DebugOverlay({ metrics, visible = false }: DebugOverlayProps) {
  if (!visible || process.env.NODE_ENV === 'production') return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 12,
        left: 12,
        zIndex: 9999,
        background: 'rgba(10, 10, 15, 0.9)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 8,
        padding: '12px 16px',
        fontFamily: '"Geist Mono", monospace',
        fontSize: '11px',
        color: '#fff',
        pointerEvents: 'none',
        minWidth: 200,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span>FPS</span>
        <span style={{ color: metrics.fps >= 55 ? '#4ade80' : metrics.fps >= 30 ? '#fbbf24' : '#f87171' }}>
          {metrics.fps}
        </span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span>Frame Time</span>
        <span>{metrics.frameTime}ms</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span>Memory</span>
        <span>{metrics.memory} MB</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span>Draw Calls</span>
        <span>{metrics.drawCalls}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span>Triangles</span>
        <span>{metrics.triangles.toLocaleString()}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>DPR</span>
        <span id="dpr-value">-</span>
      </div>
    </div>
  );
}

// ─── Memory Leak Detection ──────────────────────────────────────────────

export function useMemoryLeakDetection(intervalMs = 30000) {
  const baselineRef = useRef<number>(0);
  const leakDetectedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('memory' in performance)) return;

    const checkMemory = () => {
      const mem = (performance as any).memory;
      const used = mem.usedJSHeapSize / 1024 / 1024;

      if (baselineRef.current === 0) {
        baselineRef.current = used;
        return;
      }

      const increase = used - baselineRef.current;
      const percentIncrease = (increase / baselineRef.current) * 100;

      if (percentIncrease > 50 && !leakDetectedRef.current) {
        leakDetectedRef.current = true;
        console.warn(
          `[Performance] Potential memory leak detected: ${percentIncrease.toFixed(1)}% increase (${increase.toFixed(1)} MB)`
        );
        // Could dispatch event or call callback here
      }

      // Reset baseline periodically
      if (used < baselineRef.current) {
        baselineRef.current = used;
      }
    };

    const interval = setInterval(checkMemory, intervalMs);
    return () => clearInterval(interval);
  }, [intervalMs]);
}

export default PerformanceMonitor;