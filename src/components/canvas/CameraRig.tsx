'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { CHAPTERS, type Chapter } from '@/lib/3d/chapters';

gsap.registerPlugin(ScrollTrigger);

// Camera positions for each chapter
const CHAPTER_CAMERAS: Record<number, { position: [number, number, number]; lookAt: [number, number, number] }> = {
  0: { position: [0, 0.1, 0.6], lookAt: [0, 0.02, 0] },           // Hero wide
  1: { position: [0.15, 0.08, 0.35], lookAt: [0, 0.05, 0] },       // Upper macro
  2: { position: [-0.1, 0.0, 0.4], lookAt: [0, -0.02, 0] },        // Midsole profile
  3: { position: [0.1, -0.02, 0.35], lookAt: [0, -0.04, 0] },      // Heel/Outsole
};

const isAnimatingRef = { current: false };
const currentChapterRef = { current: 0 };

interface CameraRigProps {
  onChapterChange?: (chapter: number) => void;
  isInConfigurator?: boolean;
}

export function CameraRig({ onChapterChange, isInConfigurator }: CameraRigProps) {
  const { camera } = useThree();
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const scrollTriggersRef = useRef<ScrollTrigger[]>([]);

  useEffect(() => {
    if (isInConfigurator) return;

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: '#scrollytelling',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
        onUpdate: (self) => {
          const progress = self.progress;
          const chapterIndex = Math.min(Math.floor(progress * 4), 3);
          
          if (chapterIndex !== currentChapterRef.current) {
            currentChapterRef.current = chapterIndex;
            onChapterChange?.(chapterIndex);
          }
        },
      },
    });

    // Chapter 0 -> 1 (0% - 25%)
    timeline.to(camera.position, {
      x: CHAPTER_CAMERAS[1].position[0],
      y: CHAPTER_CAMERAS[1].position[1],
      z: CHAPTER_CAMERAS[1].position[2],
      ease: 'power2.inOut',
    }, 0);

    timeline.to(camera, {
      lookAt: new THREE.Vector3(...CHAPTER_CAMERAS[1].lookAt),
      ease: 'power2.inOut',
    }, 0);

    // Chapter 1 -> 2 (25% - 50%)
    timeline.to(camera.position, {
      x: CHAPTER_CAMERAS[2].position[0],
      y: CHAPTER_CAMERAS[2].position[1],
      z: CHAPTER_CAMERAS[2].position[2],
      ease: 'power2.inOut',
    }, 0.25);

    timeline.to(camera, {
      lookAt: new THREE.Vector3(...CHAPTER_CAMERAS[2].lookAt),
      ease: 'power2.inOut',
    }, 0.25);

    // Chapter 2 -> 3 (50% - 75%)
    timeline.to(camera.position, {
      x: CHAPTER_CAMERAS[3].position[0],
      y: CHAPTER_CAMERAS[3].position[1],
      z: CHAPTER_CAMERAS[3].position[2],
      ease: 'power2.inOut',
    }, 0.5);

    timeline.to(camera, {
      lookAt: new THREE.Vector3(...CHAPTER_CAMERAS[3].lookAt),
      ease: 'power2.inOut',
    }, 0.5);

    // Subtle product rotation throughout
    timeline.to('.shoe-group', {
      rotationY: '-=0.3',
      ease: 'none',
    }, 0);

    timelineRef.current = timeline;

    // Create individual scroll triggers for chapter markers
    CHAPTERS.forEach((chapter, index) => {
      const trigger = ScrollTrigger.create({
        trigger: `#chapter-${index}`,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => onChapterChange?.(index),
        onEnterBack: () => onChapterChange?.(index),
      });
      scrollTriggersRef.current.push(trigger);
    });

    return () => {
      timeline.kill();
      scrollTriggersRef.current.forEach((t) => t.kill());
    };
  }, [isInConfigurator, onChapterChange]);

  // Smooth camera interpolation each frame
  useFrame(() => {
    if (isInConfigurator || isAnimatingRef.current) return;
    
    const target = CHAPTER_CAMERAS[currentChapterRef.current];
    if (target) {
      camera.position.lerp(new THREE.Vector3(...target.position), 0.05);
      camera.lookAt(new THREE.Vector3(...target.lookAt));
    }
  });

  return null;
}

export function useCameraRig() {
  const { camera } = useThree();

  const animateToChapter = (chapter: number) => {
    const target = CHAPTER_CAMERAS[chapter];
    if (!target) return;

    isAnimatingRef.current = true;
    gsap.to(camera.position, {
      x: target.position[0],
      y: target.position[1],
      z: target.position[2],
      duration: 1.5,
      ease: 'power3.inOut',
      onComplete: () => { isAnimatingRef.current = false; },
    });
    gsap.to(camera, {
      lookAt: new THREE.Vector3(...target.lookAt),
      duration: 1.5,
      ease: 'power3.inOut',
    });
  };

  return { animateToChapter };
}