'use client';

import * as THREE from 'three';
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider';
import { CameraRig } from '@/components/canvas/CameraRig';
import { Hotspots } from '@/components/canvas/Hotspots';
import { ModelViewer } from '@/components/canvas/ModelViewer';
import { ChapterOverlay, FloatingNav, CHAPTER_COPY } from '@/components/ui/ChapterOverlay';
import { StudioConfigurator } from '@/components/ui/StudioConfigurator';
import { useConfiguratorStore, SIGNATURE_COLORWAYS } from '@/store/useConfiguratorStore';
import { Colorway } from '@/lib/3d/colorways';

// ─── Scene Wrapper (R3F Canvas + Camera + Hotspots) ─────────────────────

function SceneWrapper({
  colorway,
  exploded,
  lighting,
  currentChapter,
  chapterProgress,
  onPartFocus,
}: {
  colorway: Colorway;
  exploded: number;
  lighting: 'studioDaylight' | 'cyberNeon' | 'warmGoldenHour';
  currentChapter: string;
  chapterProgress: number;
  onPartFocus: (partId: string) => void;
}) {
  const [modelLoaded, setModelLoaded] = useState(false);
  const meshesRef = useRef<Map<string, THREE.Mesh>>(new Map());

  return (
    <ModelViewer
      colorway={colorway}
      exploded={exploded}
      lighting={lighting}
      onLoad={(model) => {
        setModelLoaded(true);
        // Store meshes for hotspots
        model.meshes.forEach((mesh, name) => {
          meshesRef.current.set(name, mesh);
        });
      }}
      className="canvas-container"
    >
      <CameraRig
        enabled={currentChapter !== 'configurator'}
        onChapterChange={(chapterId, progress) => {
          // This is handled by scroll position in parent
        }}
      />
      <Hotspots
        meshes={meshesRef.current}
        exploded={exploded}
        enabled={currentChapter !== 'configurator' && modelLoaded}
        onPartFocus={onPartFocus}
      />
    </ModelViewer>
  );
}

// ─── Main Page Component ────────────────────────────────────────────────

export default function Home() {
  // Configurator State (from Zustand store)
  const colorway = useConfiguratorStore((s) => s.colorway);
  const exploded = useConfiguratorStore((s) => s.exploded);
  const lighting = useConfiguratorStore((s) => s.lighting);
  const currentChapter = useConfiguratorStore((s) => s.currentChapter ?? 'hero');
  const setColorway = useConfiguratorStore((s) => s.setColorway);
  const setExploded = useConfiguratorStore((s) => s.setExploded);
  const setLighting = useConfiguratorStore((s) => s.setLighting);
  const setSelectedPart = useConfiguratorStore((s) => s.setSelectedPart);
  const decodeFromURL = useConfiguratorStore((s) => s.decodeFromURL);
  const encodeToURL = useConfiguratorStore((s) => s.encodeToURL);

  const [chapterProgress, setChapterProgress] = useState(0);
  const [showConfigurator, setShowConfigurator] = useState(false);
  const [focusedPart, setFocusedPart] = useState<string | null>(null);

  // Scroll tracking for chapter detection
  const scrollYRef = useRef(0);
  const chapterRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // Sync chapter from scroll position
  useEffect(() => {
    const handleScroll = () => {
      scrollYRef.current = window.scrollY;
      const viewportHeight = window.innerHeight;

      // Find which chapter is most visible
      let maxVisibility = 0;
      let activeChapter = 'hero';

      CHAPTER_COPY.forEach((chapter) => {
        const el = chapterRefs.current.get(chapter.id);
        if (!el) return;

        const rect = el.getBoundingClientRect();
        const visibleHeight = Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0);
        const visibility = visibleHeight / rect.height;

        if (visibility > maxVisibility) {
          maxVisibility = visibility;
          activeChapter = chapter.id;
        }
      });

      // Also check progress within chapter
      const el = chapterRefs.current.get(activeChapter);
      if (el) {
        const rect = el.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, 1 - rect.top / viewportHeight));
        setChapterProgress(progress);
      }

      // Update store if chapter changed
      if (activeChapter !== currentChapter) {
        // Store doesn't track currentChapter directly, we use local state for scroll sync
        // But we could add it to store if needed
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial

    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentChapter]);

  // Decode URL params on mount
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    decodeFromURL(searchParams);
  }, [decodeFromURL]);

  // Update URL when config changes (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const params = encodeToURL();
      const url = `${window.location.pathname}${params ? '?' + params : ''}`;
      window.history.replaceState({}, '', url);
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [colorway, exploded, lighting, encodeToURL]);

  // Navigation handlers
  const navigateToChapter = useCallback((chapterId: string) => {
    if (chapterId === 'configurator') {
      setShowConfigurator(true);
      return;
    }

    setShowConfigurator(false);
    const el = chapterRefs.current.get(chapterId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handlePartFocus = useCallback((partId: string) => {
    setFocusedPart(partId);
    setSelectedPart(partId);
  }, [setSelectedPart]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      switch (e.key) {
        case 'e':
        case 'E':
          e.preventDefault();
          setExploded(exploded > 0.5 ? 0 : 1);
          break;
        case 'r':
        case 'R':
          e.preventDefault();
          setExploded(0);
          setColorway(SIGNATURE_COLORWAYS[0].id);
          setLighting('studioDaylight' as const);
          break;
        case '1':
          e.preventDefault();
          setColorway(SIGNATURE_COLORWAYS[0].id);
          break;
        case '2':
          e.preventDefault();
          setColorway(SIGNATURE_COLORWAYS[1].id);
          break;
        case '3':
          e.preventDefault();
          setColorway(SIGNATURE_COLORWAYS[2].id);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          const idx = CHAPTER_COPY.findIndex((c) => c.id === currentChapter);
          if (idx > 0) navigateToChapter(CHAPTER_COPY[idx - 1].id);
          break;
        case 'ArrowRight':
          e.preventDefault();
          const idx2 = CHAPTER_COPY.findIndex((c) => c.id === currentChapter);
          if (idx2 < CHAPTER_COPY.length - 1) navigateToChapter(CHAPTER_COPY[idx2 + 1].id);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentChapter, navigateToChapter, setColorway, setExploded, setLighting, exploded]);

  return (
    <SmoothScrollProvider lerp={0.08}>
      <div className="relative min-h-screen bg-[var(--studio-bg-primary)]">
        {/* ─── Chapter Sections (for scroll detection) ──────────────────── */}
        <div className="relative z-10">
          {CHAPTER_COPY.map((chapter) => (
            <section
              key={chapter.id}
              id={`chapter-${chapter.id}`}
              ref={(el: HTMLDivElement | null) => {
                if (el) chapterRefs.current.set(chapter.id, el);
              }}
              className="chapter-section"
              aria-labelledby={`chapter-${chapter.id}-title`}
            >
              {/* Invisible anchor for scroll detection */}
              <div className="absolute inset-0" aria-hidden="true" />
            </section>
          ))}

          {/* Configurator Section */}
          <section
            id="chapter-configurator"
            ref={(el: HTMLDivElement | null) => {
              if (el) chapterRefs.current.set('configurator', el);
            }}
            className="chapter-section min-h-[120vh]"
            aria-hidden={!showConfigurator}
          >
            <div className="absolute inset-0" aria-hidden="true" />
          </section>
        </div>

        {/* ─── 3D Canvas (fixed, behind chapters) ───────────────────────── */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <SceneWrapper
            colorway={SIGNATURE_COLORWAYS.find((c) => c.id === colorway) ?? SIGNATURE_COLORWAYS[0]}
            exploded={exploded}
            lighting={lighting as 'studioDaylight' | 'cyberNeon' | 'warmGoldenHour'}
            currentChapter={currentChapter}
            chapterProgress={chapterProgress}
            onPartFocus={handlePartFocus}
          />
        </div>

        {/* ─── Chapter Overlay (editorial text) ─────────────────────────── */}
        <ChapterOverlay
          currentChapter={currentChapter}
          chapterProgress={chapterProgress}
          isTransitioning={showConfigurator}
        />

        {/* ─── Floating Navigation ──────────────────────────────────────── */}
        <FloatingNav
          currentChapter={currentChapter}
          onNavigate={navigateToChapter}
        />

        {/* ─── Studio Configurator Dock ─────────────────────────────────── */}
        <StudioConfigurator />

        {/* ─── Keyboard Shortcuts Hint ──────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2, duration: 0.6 }}
          className="fixed bottom-6 left-6 z-30 glassmorphic px-4 py-3 rounded-lg text-white/60 font-mono text-[10px] hidden md:block"
        >
          <div className="flex flex-col gap-1">
            <span className="text-white/40 tracking-widest uppercase">Shortcuts</span>
            <div className="flex flex-wrap gap-4 text-white/70">
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-xs">E</kbd> Exploded View
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-xs">R</kbd> Reset
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-xs">1/2/3</kbd> Colorways
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-xs">←/→</kbd> Chapters
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-xs">⌘Z</kbd> Undo
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-xs">⌘⇧Z</kbd> Redo
            </div>
          </div>
        </motion.div>

        {/* ─── Footer Disclaimer ───────────────────────────────────────── */}
        <footer className="relative z-20 py-6 px-6 text-center">
          <p className="font-mono text-[10px] text-white/30 tracking-widest uppercase">
            Concept project, not for sale.
          </p>
        </footer>
      </div>
    </SmoothScrollProvider>
  );
}