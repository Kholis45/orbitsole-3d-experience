/**
 * Orbitsole Studio — Smooth Scroll Provider
 * Lenis smooth scroll integrated with GSAP ScrollTrigger and R3F render loop.
 */

'use client';

import { useEffect, useRef, useCallback } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface SmoothScrollProviderProps {
  children: React.ReactNode;
  lerp?: number; // 0.05 - 0.15 typical
  wheelMultiplier?: number;
  touchMultiplier?: number;
}

// Global refs for cross-component access
const lenisRef = { current: null as Lenis | null };
const scrollTriggersRef = { current: [] as ScrollTrigger[] };

export function SmoothScrollProvider({
  children,
  lerp = 0.08,
  wheelMultiplier = 1,
  touchMultiplier = 2,
}: SmoothScrollProviderProps) {

  // Initialize Lenis
  useEffect(() => {
    const lenis = new Lenis({
      duration: lerp,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      lerp: lerp * 60, // Convert to frame-based lerp
      wheelMultiplier,
      touchMultiplier,
      infinite: false,
    });

    lenisRef.current = lenis;

    // Sync Lenis scroll with GSAP ScrollTrigger
    lenis.on('scroll', () => {
      ScrollTrigger.update();
    });

    // RAF loop for Lenis
    let rafId: number;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    // Cleanup
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      lenis.destroy();
      scrollTriggersRef.current.forEach((st) => st.kill());
      scrollTriggersRef.current = [];
    };
  }, [lerp, wheelMultiplier, touchMultiplier]);

  // Expose Lenis instance for external control
  const scrollTo = useCallback((target: string | number | HTMLElement, options?: { offset?: number; duration?: number }) => {
    lenisRef.current?.scrollTo(target, options);
  }, []);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  return <>{children}</>;
}

// Helper to get Lenis instance anywhere
export function getLenis(): Lenis | null {
  if (typeof window === 'undefined') return null;
  return lenisRef.current;
}

// Helper to create ScrollTrigger synced with Lenis
export function createScrollTrigger(config: gsap.plugins.ScrollTriggerInstanceVars) {
  const lenis = getLenis();
  if (!lenis) return null;

  const st = ScrollTrigger.create({
    ...config,
    scroller: document.documentElement, // Lenis uses documentElement as scroller
  });

  scrollTriggersRef.current.push(st);
  return st;
}

export default SmoothScrollProvider;