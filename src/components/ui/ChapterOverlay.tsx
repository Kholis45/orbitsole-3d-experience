'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CHAPTERS, type Chapter } from '@/lib/3d/chapters';

interface ChapterOverlayProps {
  activeChapter: number;
  onChapterClick: (chapter: number) => void;
}

export function ChapterOverlay({ activeChapter, onChapterClick }: ChapterOverlayProps) {
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);

  return (
    <div
      id="scrollytelling"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <AnimatePresence mode="wait">
        {CHAPTERS.map((chapter, index) => (
          <ChapterSection
            key={chapter.id}
            chapter={chapter}
            index={index}
            isActive={index === activeChapter}
            onClick={() => onChapterClick(index)}
          />
        ))}
      </AnimatePresence>

      {/* Floating navigation pill */}
      <ChapterNavPill activeChapter={activeChapter} onChapterClick={onChapterClick} />
    </div>
  );
}

interface ChapterSectionProps {
  chapter: Chapter;
  index: number;
  isActive: boolean;
  onClick: () => void;
}

const ChapterSection = ({
  chapter,
  index,
  isActive,
  onClick,
}: ChapterSectionProps) => {
  return (
    <motion.div
      id={`chapter-${index}`}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '0 8vw',
        pointerEvents: 'auto',
        opacity: isActive ? 1 : 0,
        transition: 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
      onClick={onClick}
      initial={{ opacity: 0 }}
      animate={{ opacity: isActive ? 1 : 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 30 }}
        transition={{ duration: 0.6, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
        style={{
          maxWidth: 560,
          margin: isActive ? '0 auto' : 0,
        }}
      >
        <span
          style={{
            display: 'inline-block',
            fontSize: 11,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: '#0066FF',
            fontWeight: 600,
            fontFamily: 'JetBrains Mono, monospace',
            marginBottom: 12,
          }}
        >
          Chapter {index + 1}
        </span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
          style={{
            fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
            lineHeight: 1.1,
            fontWeight: 300,
            color: '#1A1A2E',
            margin: '0 0 1.5rem',
            letterSpacing: '-0.02em',
            fontFamily: 'Space Grotesk, Inter, sans-serif',
          }}
        >
          {chapter.title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 10 }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
          style={{
            fontSize: 'clamp(1.125rem, 2.5vw, 1.375rem)',
            lineHeight: 1.7,
            color: '#4A4A6A',
            margin: 0,
            maxWidth: 560,
            fontWeight: 400,
          }}
        >
          {chapter.copy}
        </motion.p>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isActive ? 1 : 0 }}
        transition={{ delay: 0.8 }}
        style={{
          position: 'absolute',
          bottom: 40,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          color: '#888',
          fontSize: 12,
          fontFamily: 'JetBrains Mono, monospace',
        }}
      >
        <span style={{ letterSpacing: '0.1em', textTransform: 'uppercase' }}>Scroll to explore</span>
        <motion.svg
          width={24}
          height={24}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path d="M12 5v14M19 12l-7 7-7-7" />
        </motion.svg>
      </motion.div>
    </motion.div>
  );
};

interface ChapterNavPillProps {
  activeChapter: number;
  onChapterClick: (chapter: number) => void;
}

function ChapterNavPill({ activeChapter, onChapterClick }: ChapterNavPillProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1, duration: 0.5 }}
      style={{
        position: 'fixed',
        bottom: 32,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: 8,
        padding: '8px 16px',
        background: 'rgba(255,255,255,0.85)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(0,0,0,0.08)',
        borderRadius: 9999,
        boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        zIndex: 60,
        pointerEvents: 'auto',
      }}
    >
      {CHAPTERS.map((chapter, index) => (
        <button
          key={chapter.id}
          onClick={() => onChapterClick(index)}
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            border: 'none',
            background: index === activeChapter ? '#0066FF' : 'rgba(0,0,0,0.2)',
            cursor: 'pointer',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            padding: 0,
          }}
          aria-label={`Go to Chapter ${index + 1}: ${chapter.title}`}
          aria-current={index === activeChapter ? 'true' : 'false'}
        />
      ))}
    </motion.div>
  );
}