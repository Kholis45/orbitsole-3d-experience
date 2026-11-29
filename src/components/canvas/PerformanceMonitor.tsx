'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export function PerformanceMonitor() {
  const { gl, camera, setSize, size } = useThree();
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const fpsRef = useRef(60);
  const lowFpsCountRef = useRef(0);
  const dprRef = useRef(gl.getPixelRatio());

  useFrame(() => {
    const now = performance.now();
    frameCountRef.current++;
    
    if (now - lastTimeRef.current >= 1000) {
      fpsRef.current = Math.round(frameCountRef.current * 1000 / (now - lastTimeRef.current));
      frameCountRef.current = 0;
      lastTimeRef.current = now;

      // Adaptive DPR: reduce if FPS drops below 45
      if (fpsRef.current < 45 && dprRef.current > 1) {
        const newDpr = Math.max(1, dprRef.current - 0.25);
        gl.setPixelRatio(newDpr);
        dprRef.current = newDpr;
        setSize(size.width, size.height);
        console.log(`[Performance] FPS dropped to ${fpsRef.current}, reducing DPR to ${newDpr}`);
      } else if (fpsRef.current > 55 && dprRef.current < 2) {
        // Gradually restore DPR if performance is good
        const newDpr = Math.min(2, dprRef.current + 0.1);
        if (newDpr !== dprRef.current) {
          gl.setPixelRatio(newDpr);
          dprRef.current = newDpr;
          setSize(size.width, size.height);
        }
      }

      // Track consecutive low FPS frames
      if (fpsRef.current < 30) {
        lowFpsCountRef.current++;
      } else {
        lowFpsCountRef.current = 0;
      }
    }
  });

  // Dispose on unmount
  useEffect(() => {
    return () => {
      // Cleanup geometries, materials, textures
      gl.renderLists.dispose();
      gl.info.reset();
    };
  }, []);

  return null;
}