/**
 * Orbitsole Studio — Camera Rig
 * GSAP timeline driven by scroll progress across 4 narrative chapters.
 * Smoothly interpolates camera position, target lookAt, and subtle product rotation.
 */

'use client';

import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useCallback, useMemo } from 'react';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// ─── Chapter Camera Configurations ────────────────────────────────────────

interface CameraKeyframe {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
  rotation?: [number, number, number]; // Euler angles for subtle product rotation
}

interface ChapterConfig {
  id: string;
  name: string;
  start: string; // ScrollTrigger start position
  end: string;   // ScrollTrigger end position
  keyframes: CameraKeyframe[];
}

export const CHAPTERS: ChapterConfig[] = [
  {
    id: 'hero',
    name: 'Hero Introduction',
    start: 'top top',
    end: 'bottom top',
    keyframes: [
      // Start: Wide hero shot
      {
        position: [0, 0.18, 1.1],
        target: [0, 0.06, 0],
        fov: 45,
        rotation: [0, 0, 0],
      },
      // End: Slightly closer, subtle rotation
      {
        position: [0.15, 0.16, 0.95],
        target: [0, 0.05, 0],
        fov: 42,
        rotation: [0, -0.15, 0],
      },
    ],
  },
  {
    id: 'upper',
    name: 'Upper & Breathable Knit',
    start: 'top top',
    end: 'bottom top',
    keyframes: [
      // Macro close-up of upper knit
      {
        position: [0.25, 0.08, 0.45],
        target: [0.05, 0.08, 0.02],
        fov: 28,
        rotation: [0, -0.25, 0],
      },
      {
        position: [0.3, 0.1, 0.4],
        target: [0.08, 0.09, 0],
        fov: 25,
        rotation: [0, -0.3, 0.02],
      },
    ],
  },
  {
    id: 'midsole',
    name: 'Midsole Cushioning & Energy Return',
    start: 'top top',
    end: 'bottom top',
    keyframes: [
      // Profile view showing midsole stack
      {
        position: [0.45, 0.06, 0.35],
        target: [0, 0.04, -0.02],
        fov: 30,
        rotation: [0, -0.4, 0],
      },
      {
        position: [0.5, 0.08, 0.3],
        target: [0.02, 0.05, 0],
        fov: 28,
        rotation: [0, -0.45, 0.03],
      },
    ],
  },
  {
    id: 'heel',
    name: 'Outsole Traction & Modular Heel Lock',
    start: 'top top',
    end: 'bottom top',
    keyframes: [
      // Heel/outsole angle
      {
        position: [-0.35, 0.05, -0.3],
        target: [-0.05, 0.03, -0.02],
        fov: 32,
        rotation: [0, 0.35, 0],
      },
      {
        position: [-0.4, 0.07, -0.35],
        target: [-0.08, 0.04, 0],
        fov: 30,
        rotation: [0, 0.4, -0.02],
      },
    ],
  },
];

// ─── Interpolation Helpers ────────────────────────────────────────────────

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// Module-level ref for hook access
const currentChapterRef = { current: 'hero' };

// ─── CameraRig Component ──────────────────────────────────────────────────

interface CameraRigProps {
  onChapterChange?: (chapterId: string, progress: number) => void;
  enabled?: boolean;
}

export function CameraRig({ onChapterChange, enabled = true }: CameraRigProps) {
  const { camera, gl } = useThree();
  const scrollTriggersRef = useRef<ScrollTrigger[]>([]);

  // Camera state for smooth interpolation
  const cameraState = useRef({
    position: new THREE.Vector3(0, 0.18, 1.1),
    target: new THREE.Vector3(0, 0.06, 0),
    fov: 45,
    rotation: new THREE.Euler(0, 0, 0),
  });

  // Target state (set by ScrollTrigger)
  const targetState = useRef({
    position: new THREE.Vector3(0, 0.18, 1.1),
    target: new THREE.Vector3(0, 0.06, 0),
    fov: 45,
    rotation: new THREE.Euler(0, 0, 0),
  });

  // Smoothing factor (lower = smoother, higher = snappier)
  const SMOOTHING = 0.08;

  // ScrollTo chapter method
  const scrollToChapter = useCallback((chapterId: string) => {
    const element = document.getElementById(`chapter-${chapterId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const setCameraDirect = useCallback((position: [number, number, number], target: [number, number, number], fov?: number) => {
    targetState.current.position.set(...position);
    targetState.current.target.set(...target);
    if (fov) targetState.current.fov = fov;
  }, []);

  // Initialize GSAP ScrollTriggers
  useEffect(() => {
    if (!enabled) return;

    // Create ScrollTrigger for each chapter
    CHAPTERS.forEach((chapter) => {
      const st = ScrollTrigger.create({
        trigger: `#chapter-${chapter.id}`,
        start: chapter.start,
        end: chapter.end,
        scrub: 1, // Smooth scrub
        onEnter: () => handleChapterEnter(chapter.id),
        onLeave: () => handleChapterLeave(chapter.id),
        onEnterBack: () => handleChapterEnter(chapter.id),
        onLeaveBack: () => handleChapterLeave(chapter.id),
        onUpdate: (self) => handleChapterUpdate(chapter, self.progress),
      });
      scrollTriggersRef.current.push(st);
    });

    // Cleanup
    return () => {
      scrollTriggersRef.current.forEach((st) => st.kill());
      scrollTriggersRef.current = [];
    };
  }, [enabled]);

  // Chapter event handlers
  const handleChapterEnter = (chapterId: string) => {
    if (currentChapterRef.current !== chapterId) {
      currentChapterRef.current = chapterId;
      onChapterChange?.(chapterId, 0);
    }
  };

  const handleChapterLeave = (_chapterId: string) => {
    // Chapter leaving - could trigger transition
  };

  const handleChapterUpdate = (chapter: ChapterConfig, progress: number) => {
    if (currentChapterRef.current !== chapter.id) return;

    // Interpolate between chapter keyframes
    const keyframes = chapter.keyframes;
    if (keyframes.length < 2) return;

    const segment = progress * (keyframes.length - 1);
    const index = Math.floor(segment);
    const localProgress = segment - index;

    if (index >= keyframes.length - 1) return;

    const kfA = keyframes[index];
    const kfB = keyframes[index + 1];

    // Smoothstep for easing
    const eased = localProgress * localProgress * (3 - 2 * localProgress);

    targetState.current.position.set(...kfA.position).lerp(new THREE.Vector3(...kfB.position), eased);
    targetState.current.target.set(...kfA.target).lerp(new THREE.Vector3(...kfB.target), eased);
    targetState.current.fov = lerp(kfA.fov ?? 45, kfB.fov ?? 45, eased);

    if (kfA.rotation && kfB.rotation) {
      const rotA = new THREE.Euler(...kfA.rotation);
      const rotB = new THREE.Euler(...kfB.rotation);
      targetState.current.rotation.set(
        lerp(rotA.x, rotB.x, eased),
        lerp(rotA.y, rotB.y, eased),
        lerp(rotA.z, rotB.z, eased)
      );
    }

    onChapterChange?.(chapter.id, progress);
  };

  // Smooth camera interpolation per frame
  useFrame(() => {
    if (!enabled) return;

    // Smoothly interpolate camera to target
    cameraState.current.position.lerp(targetState.current.position, SMOOTHING);
    cameraState.current.target.lerp(targetState.current.target, SMOOTHING);
    cameraState.current.fov = lerp(cameraState.current.fov, targetState.current.fov, SMOOTHING);
    cameraState.current.rotation.x = lerp(cameraState.current.rotation.x, targetState.current.rotation.x, SMOOTHING);
    cameraState.current.rotation.y = lerp(cameraState.current.rotation.y, targetState.current.rotation.y, SMOOTHING);
    cameraState.current.rotation.z = lerp(cameraState.current.rotation.z, targetState.current.rotation.z, SMOOTHING);

    // Apply to Three.js camera (PerspectiveCamera has fov)
    camera.position.copy(cameraState.current.position);
    camera.lookAt(cameraState.current.target);
    if ('fov' in camera) {
      camera.fov = cameraState.current.fov;
      camera.updateProjectionMatrix();
    }
  });

  // This component doesn't render anything visible - it controls the camera
  return null;
}

// ─── Camera Controller Hook (for external access) ────────────────────────

export function useCameraRig() {
  return {
    scrollToChapter: (chapterId: string) => {
      const element = document.getElementById(`chapter-${chapterId}`);
      if (element) element.scrollIntoView({ behavior: 'smooth' });
    },
    getCurrentChapter: () => currentChapterRef.current,
    CHAPTERS,
  };
}

export default CameraRig;