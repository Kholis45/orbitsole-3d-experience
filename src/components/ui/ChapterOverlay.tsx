/**
 * Orbitsole Studio — Chapter Overlay
 * Editorial HTML/Framer Motion text overlays synchronized with scroll chapters.
 * Remains readable and well-composed on desktop and mobile.
 */

'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useMemo } from 'react';

// ─── Chapter Copy (from docs/design/copy.md) ────────────────────────────

interface ChapterCopy {
  id: string;
  headline: string;
  subheadline?: string;
  body: string;
  // Optional: highlight keywords for emphasis
  highlights?: string[];
}

export const CHAPTER_COPY: ChapterCopy[] = [
  {
    id: 'hero',
    headline: 'Orbitsole O-01 "Apsis"',
    subheadline: 'Where orbital mechanics meet biomechanical precision.',
    body: `Every runner has an orbit. A rhythm. A repeatable path through space and time.

The O-01 doesn't just follow yours — it calculates it. Seven discrete components. Zero adhesive. A magnetic heel-lock that engages with the certainty of a satellite docking. This is footwear stripped to its orbital elements: mass, velocity, trajectory.

No foam stacks. No plastic cages. No marketing narratives. Only the physics of forward motion, made visible.`,
    highlights: ['orbital mechanics', 'biomechanical precision', 'seven discrete components', 'zero adhesive'],
  },
  {
    id: 'upper',
    headline: 'Engineered Knit. Zero Waste. Infinite Adaptation.',
    subheadline: 'Upper & Breathable Knit Architecture',
    body: `Traditional uppers are cut from flat patterns — waste built in. The O-01 upper is 3D-knit in a single continuous tube. Zoned density maps to your foot's pressure topology: open mesh at the forefoot for thermoregulation, reinforced midfoot cage for torsional lockdown, elasticized collar that disappears at the ankle.

Technical Specs
• Construction: Seamless 3D-knit, single-piece tubular
• Yarn: 68% recycled polyester / 32% bio-based TPU
• Weight: 42g (M10 / W11.5)
• Breathability: 18,000 g/m²/24h (ASTM E96)
• Stretch: 4-way, calibrated per zone`,
    highlights: ['3D-knit', 'single continuous tube', 'zoned density', 'zero waste'],
  },
  {
    id: 'midsole',
    headline: 'Dual-Density PEBAX Carrier. Nitrogen-Infused TPU Lattice. Visible Propulsion.',
    subheadline: 'Midsole Cushioning & Energy Return',
    body: `Two foams. One carbon-fiber plate. Zero compromise.

The carrier: PEBAX® 63A — lightweight, resilient, temperature-stable. The lattice: nitrogen-infused TPU, 3D-printed into a gyroid geometry that compresses uniformly and returns 87% of stored energy. Between them, a full-length carbon-fiber propulsion plate that snaps the runner forward at toe-off.

You can see through it. The midsole windows aren't aesthetic — they're verification.

Technical Specs
• Carrier: PEBAX® 63A, 52 Shore A, 38mm stack (heel) / 28mm (forefoot)
• Lattice: TPU gyroid, 45% infill, nitrogen-expanded
• Plate: Unidirectional carbon fiber, 1.2mm, full-length
• Energy Return: 87% (ASTM F2977)
• Drop: 10mm
• Weight: 156g (M10 / W11.5, midsole only)`,
    highlights: ['PEBAX® 63A', 'nitrogen-infused TPU', 'gyroid geometry', '87% energy return', 'carbon-fiber propulsion plate'],
  },
  {
    id: 'heel',
    headline: 'Orbital Tread Geometry. Magnetic Heel-Lock. Tool-Free Modularity.',
    subheadline: 'Outsole Traction & Modular Heel Lock',
    body: `The outsole tread isn't a pattern — it's a calculation. Radial lugs arranged by orbital mechanics: each angle optimized for the vector forces of human gait. 70% natural rubber for grip, 30% synthetic for wear. Micro-textured siping on wet surfaces.

The heel lock: a magnetic dial mechanism. Two tensile anchors. One satisfying click. Tool-free replacement in seconds. The exoskeleton wraps from midfoot to collar — visible, structural, honest.

Technical Specs
• Compound: 70% natural rubber / 30% synthetic
• Tread: Radial orbital geometry, 3.2mm lug depth
• Wet Grip: 0.82 coefficient (SATRA TM144)
• Abrasion: 120mm³ loss (DIN 53516)
• Heel Lock: Neodymium magnetic dial, 2 tensile anchors, 150N retention
• Modularity: Heel counter, dial, exoskeleton — all user-replaceable
• Weight: 88g (M10 / W11.5)`,
    highlights: ['orbital tread geometry', 'magnetic heel-lock', 'tool-free modularity', 'radial lugs', 'tensile anchors'],
  },
];

// ─── Chapter Overlay Component ──────────────────────────────────────────

interface ChapterOverlayProps {
  currentChapter: string;
  chapterProgress: number; // 0-1 within current chapter
  isTransitioning?: boolean;
}

export function ChapterOverlay({
  currentChapter,
  chapterProgress,
  isTransitioning = false,
}: ChapterOverlayProps) {
  const copy = useMemo(
    () => CHAPTER_COPY.find((c) => c.id === currentChapter) ?? CHAPTER_COPY[0],
    [currentChapter]
  );

  // Only show overlay during first 80% of chapter, fade out at end
  const opacity = chapterProgress < 0.8 ? 1 : Math.max(0, (1 - chapterProgress) / 0.2);

  if (opacity === 0) return null;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentChapter}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        className="fixed top-0 left-0 right-0 bottom-0 pointer-events-none z-20"
        style={{ opacity }}
      >
        <div className="absolute inset-0 flex items-center justify-center px-6 md:px-20">
          <div className="max-w-2xl w-full">
            {/* Chapter Indicator */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="mb-6 flex items-center gap-3"
            >
              <div
                className="w-16 h-px bg-white/20 relative overflow-hidden"
              >
                <motion.div
                  className="h-full bg-cyan-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${chapterProgress * 100}%` }}
                  transition={{ duration: 0.3, ease: 'linear' }}
                />
              </div>
              <span className="font-mono text-xs text-white/50 tracking-widest uppercase">
                Chapter {CHAPTER_COPY.findIndex(c => c.id === currentChapter) + 1} / {CHAPTER_COPY.length}
              </span>
            </motion.div>

            {/* Headline */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
              className="mb-3"
            >
              {copy.subheadline && (
                <p className="font-mono text-xs text-cyan-400/80 tracking-widest uppercase mb-2">
                  {copy.subheadline}
                </p>
              )}
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-light leading-tight tracking-tight text-white">
                {copy.headline.split(' ').map((word, i) => (
                  <span key={i} className="inline-block">
                    {copy.highlights?.some(h => h.toLowerCase().includes(word.toLowerCase().replace(/[.,]/g, '')))
                      ? <span className="text-cyan-400">{word}</span>
                      : word}
                    {' '}
                  </span>
                ))}
              </h1>
            </motion.div>

            {/* Body */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
              className="text-white/70 text-base md:text-lg leading-relaxed font-light"
            >
              {copy.body.split('\n\n').map((paragraph, i) => (
                <p key={i} className="mb-4">
                  {paragraph.split(' ').map((word, j) => (
                    <span key={j} className="inline-block">
                      {copy.highlights?.some(h => h.toLowerCase().includes(word.toLowerCase().replace(/[.,]/g, '')))
                        ? <span className="text-white/90 font-medium">{word}</span>
                        : word}
                      {' '}
                    </span>
                  ))}
                </p>
              ))}
            </motion.div>

            {/* Scroll Hint */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: isTransitioning ? 0 : 1 }}
              className="mt-10 flex items-center gap-2 text-white/40 font-mono text-xs"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="animate-bounce"
              >
                <path d="M12 5v14M19 12l-7 7-7-7" />
              </svg>
              <span>Scroll to continue</span>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Floating Navigation Pill ───────────────────────────────────────────

interface FloatingNavProps {
  currentChapter: string;
  onNavigate: (chapterId: string) => void;
}

export function FloatingNav({ currentChapter, onNavigate }: FloatingNavProps) {
  return (
    <div className="fixed right-6 top-1/2 -translate-y-1/2 z-40 flex flex-col items-end gap-2">
      {CHAPTER_COPY.map((chapter, index) => {
        const isActive = currentChapter === chapter.id;
        return (
          <button
            key={chapter.id}
            onClick={() => onNavigate(chapter.id)}
            className={`group flex items-center gap-3 px-3 py-2 rounded-full transition-all duration-300 ${
              isActive
                ? 'bg-white/10 backdrop-blur-sm border border-white/20'
                : 'bg-black/40 backdrop-blur-sm border border-white/10 opacity-60 hover:opacity-100'
            }`}
            aria-current={isActive ? 'true' : 'false'}
            aria-label={`Go to ${chapter.subheadline || chapter.headline}`}
          >
            <div
              className={`w-2 h-2 rounded-full transition-all ${
                isActive ? 'bg-cyan-400 w-6' : 'bg-white/40 hover:bg-white/60'
              }`}
            />
            {isActive && (
              <span className="font-mono text-xs text-white tracking-widest uppercase whitespace-nowrap">
                {chapter.subheadline || chapter.headline}
              </span>
            )}
          </button>
        );
      })}

      {/* Configurator Link */}
      <motion.button
        onClick={() => onNavigate('configurator')}
        className="group flex items-center gap-3 px-4 py-2.5 rounded-full bg-cyan-500/20 backdrop-blur-sm border border-cyan-400/30 text-white text-sm font-medium transition-all hover:bg-cyan-500/30 hover:border-cyan-400/50"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-cyan-400">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 1v4M12 19v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
        </svg>
        <span className="font-mono tracking-wider">Studio</span>
      </motion.button>
    </div>
  );
}

export default ChapterOverlay;