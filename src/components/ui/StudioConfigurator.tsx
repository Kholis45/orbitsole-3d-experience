/**
 * Orbitsole Studio — Interactive Studio Configurator
 * Sleek, collapsible glassmorphic dock for color/material/lighting/exploded controls.
 */

'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useConfiguratorStore, selectColorway, selectParts, selectExploded, selectLighting, selectSelectedPart, selectCanUndo, selectCanRedo, SIGNATURE_COLORWAYS, PARTS, MATERIAL_PRESETS, STUDIO_LIGHTING_PRESETS, getEffectiveColor, getEffectiveMaterial } from '@/store/useConfiguratorStore';
import { Colorway } from '@/lib/3d/colorways';

// ─── Color Swatch Component ──────────────────────────────────────────────

interface ColorSwatchProps {
  color: string;
  label: string;
  isActive: boolean;
  onClick: () => void;
  disabled?: boolean;
}

function ColorSwatch({ color, label, isActive, onClick, disabled }: ColorSwatchProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`relative w-10 h-10 md:w-12 md:h-12 rounded-full border-2 transition-all duration-200 flex-shrink-0 ${
        isActive
          ? 'border-white scale-110 shadow-lg shadow-cyan-500/30'
          : 'border-white/20 hover:border-white/40 hover:scale-105'
      } ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
      style={{ backgroundColor: color }}
      aria-label={label}
      aria-pressed={isActive}
      title={label}
    >
      {isActive && (
        <motion.svg
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1, rotate: 0 }}
          className="absolute inset-0 mx-auto my-auto w-5 h-5 text-white drop-shadow"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        >
          <polyline points="20 6 9 17 4 12" />
        </motion.svg>
      )}
    </button>
  );
}

// ─── Material Swatch Component ───────────────────────────────────────────

interface MaterialSwatchProps {
  materialKey: string;
  label: string;
  isActive: boolean;
  onClick: () => void;
  disabled?: boolean;
}

function MaterialSwatch({ materialKey, label, isActive, onClick, disabled }: MaterialSwatchProps) {
  const preset = MATERIAL_PRESETS[materialKey];
  const roughness = preset.roughness;
  const metalness = preset.metalness;

  // Visual representation of material
  const bgStyle: React.CSSProperties = {
    background: `linear-gradient(135deg, #444 0%, #222 50%, #555 100%)`,
    // Simulate material with CSS
    ...(metalness > 0.5 && {
      background: `linear-gradient(135deg, #888 0%, #aaa 25%, #777 50%, #999 75%, #666 100%)`,
    }),
    ...(roughness < 0.3 && {
      background: `linear-gradient(135deg, #fff 0%, #ddd 50%, #fff 100%)`,
    }),
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`relative w-10 h-10 md:w-12 md:h-12 rounded-xl border-2 transition-all duration-200 flex-shrink-0 overflow-hidden ${
        isActive
          ? 'border-white scale-110 shadow-lg shadow-white/20'
          : 'border-white/20 hover:border-white/40 hover:scale-105'
      } ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
      aria-label={label}
      aria-pressed={isActive}
      title={label}
      style={bgStyle}
    >
      {isActive && (
        <motion.svg
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1, rotate: 0 }}
          className="absolute inset-0 mx-auto my-auto w-5 h-5 text-white drop-shadow"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        >
          <polyline points="20 6 9 17 4 12" />
        </motion.svg>
      )}
      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[9px] font-mono text-white/70 whitespace-nowrap">
        {label}
      </span>
    </button>
  );
}

// ─── Section Component ───────────────────────────────────────────────────

interface ConfigSectionProps {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
}

function ConfigSection({ title, icon, children, isOpen, onToggle }: ConfigSectionProps) {
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="overflow-hidden"
    >
      <div className="px-4 py-3">
        <button
          onClick={onToggle}
          className="flex items-center gap-3 w-full px-2 py-2 rounded-lg hover:bg-white/5 transition-colors"
          aria-expanded={isOpen}
        >
          {icon && <span className="text-white/60">{icon}</span>}
          <span className="font-mono text-xs text-white/80 tracking-wider uppercase flex-1 text-left">
            {title}
          </span>
          <motion.svg
            animate={{ rotate: isOpen ? 180 : 0 }}
            className="w-4 h-4 text-white/50 transition-transform"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="6 9 12 15 18 9" />
          </motion.svg>
        </button>

        <AnimatePresence mode="wait">
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, delay: 0.1 }}
              className="mt-3 pt-3 border-t border-white/10"
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ─── Slider Component ────────────────────────────────────────────────────

interface SliderProps {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  label: string;
  showValue?: boolean;
}

function Slider({ value, min, max, step, onChange, label, showValue = true }: SliderProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(parseFloat(e.target.value));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs text-white/70">{label}</span>
        {showValue && (
          <span className="font-mono text-xs text-white/90 tabular-nums">
            {Math.round(value * 100)}%
          </span>
        )}
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleChange}
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan-400 [&::-webkit-slider-thumb]:shadow-lg [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-cyan-400 [&::-moz-range-thumb]:border-none"
        aria-label={label}
      />
    </div>
  );
}

// ─── Main StudioConfigurator Component ──────────────────────────────────

export function StudioConfigurator() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);

  // Store selectors
  const colorway = useConfiguratorStore(selectColorway);
  const parts = useConfiguratorStore(selectParts);
  const exploded = useConfiguratorStore(selectExploded);
  const lighting = useConfiguratorStore(selectLighting);
  const selectedPart = useConfiguratorStore(selectSelectedPart);
  const canUndo = useConfiguratorStore(selectCanUndo);
  const canRedo = useConfiguratorStore(selectCanRedo);

  const setColorway = useConfiguratorStore((s) => s.setColorway);
  const setPartColor = useConfiguratorStore((s) => s.setPartColor);
  const setPartMaterial = useConfiguratorStore((s) => s.setPartMaterial);
  const setExploded = useConfiguratorStore((s) => s.setExploded);
  const setLighting = useConfiguratorStore((s) => s.setLighting);
  const setSelectedPart = useConfiguratorStore((s) => s.setSelectedPart);
  const resetToDefault = useConfiguratorStore((s) => s.resetToDefault);
  const undo = useConfiguratorStore((s) => s.undo);
  const redo = useConfiguratorStore((s) => s.redo);
  const encodeToURL = useConfiguratorStore((s) => s.encodeToURL);
  const exportPNG = useConfiguratorStore((s) => s.exportPNG);

  // Handle URL sharing
  const handleShare = useCallback(async () => {
    const params = encodeToURL();
    const url = `${window.location.origin}${window.location.pathname}${params ? '?' + params : ''}`;

    try {
      await navigator.clipboard.writeText(url);
      // Could show toast here
    } catch {
      // Fallback
      prompt('Copy this link:', url);
    }
  }, [encodeToURL]);

  // Handle PNG export
  const handleExportPNG = useCallback(async () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      try {
        await exportPNG(canvas);
      } catch (err) {
        console.error('Export failed:', err);
      }
    }
  }, [exportPNG]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      // Only handle when dock is focused or not collapsed
      if (isCollapsed && !hovered) return;

      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'y') {
        e.preventDefault();
        redo();
      }
      if (e.key === 'Escape') {
        setIsCollapsed(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCollapsed, hovered, undo, redo]);

  // Auto-collapse on scroll (optional)
  useEffect(() => {
    const handleScroll = () => {
      if (!isCollapsed && !hovered) {
        setIsCollapsed(true);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isCollapsed, hovered]);

  return (
    <motion.div
      ref={dockRef}
      initial={{ x: isCollapsed ? 320 : 0, opacity: 0 }}
      animate={{ x: isCollapsed ? 320 : 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="fixed bottom-4 right-4 z-50 glassmorphic-heavy rounded-2xl border border-white/10 shadow-2xl overflow-hidden transition-all duration-300"
      style={{ width: isCollapsed ? '56px' : '360px' }}
      role="region"
      aria-label="Studio Configurator"
    >
      {/* Collapse/Expand Handle */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute top-3 -right-12 w-8 h-8 md:w-10 md:h-10 rounded-full glassmorphic border border-white/20 flex items-center justify-center cursor-pointer hover:border-white/40 transition-colors z-10"
        aria-label={isCollapsed ? 'Expand configurator' : 'Collapse configurator'}
        aria-expanded={!isCollapsed}
      >
        <motion.svg
          animate={{ rotate: isCollapsed ? 180 : 0 }}
          className="w-4 h-4 text-white/80"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="15 18 9 12 15 6" />
        </motion.svg>
      </button>

      {/* Configurator Content */}
      <AnimatePresence mode="wait">
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: '360px' }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
            style={{ width: '360px' }}
          >
            <div className="flex flex-col h-[calc(100vh-32px)] max-h-[calc(100vh-32px)]">

              {/* Header */}
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-cyan-400">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 1v4M12 19v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                  </svg>
                  <span className="font-mono text-xs font-semibold text-white tracking-widest uppercase">
                    Studio
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={undo}
                    disabled={!canUndo}
                    className="p-1.5 rounded-lg glassmorphic border border-white/10 hover:border-white/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    aria-label="Undo (⌘Z)"
                    title="Undo (⌘Z)"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 7v6h6" />
                      <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
                    </svg>
                  </button>
                  <button
                    onClick={redo}
                    disabled={!canRedo}
                    className="p-1.5 rounded-lg glassmorphic border border-white/10 hover:border-white/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    aria-label="Redo (⌘⇧Z)"
                    title="Redo (⌘⇧Z)"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 7v6h-6" />
                      <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" />
                    </svg>
                  </button>
                  <button
                    onClick={resetToDefault}
                    className="p-1.5 rounded-lg glassmorphic border border-white/10 hover:border-white/30 hover:bg-white/5 transition-colors"
                    aria-label="Reset to defaults"
                    title="Reset to defaults (R)"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Scrollable Sections */}
              <div className="flex-1 overflow-y-auto pr-2 pb-4 space-y-1">

                {/* ─── Colorway Selector ─── */}
                <ConfigSection
                  title="Colorway"
                  isOpen={true}
                  onToggle={() => {}}
                >
                  <div className="flex flex-wrap gap-2">
                    {SIGNATURE_COLORWAYS.map((cw: typeof SIGNATURE_COLORWAYS[0]) => (
                      <ColorSwatch
                        key={cw.id}
                        color={cw.colors.upper}
                        label={cw.label}
                        isActive={colorway === cw.id}
                        onClick={() => setColorway(cw.id)}
                      />
                    ))}
                  </div>
                </ConfigSection>

                {/* ─── Per-Part Customization ─── */}
                <ConfigSection
                  title="Parts"
                  icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v18M3 12h18M12 3a9 9 0 0 1 9 9 9 9 0 0 1-9 9 9 9 0 0 1-9-9 9 9 0 0 1 9-9Z"/></svg>}
                  isOpen={true}
                  onToggle={() => {}}
                >
                  <div className="space-y-2">
                    {PARTS.map((part: typeof PARTS[0]) => {
                      const effectiveColor = getEffectiveColor(part.id);
                      const effectiveMaterial = getEffectiveMaterial(part.id);
                      const isSelected = selectedPart === part.id;

                      return (
                        <div
                          key={part.id}
                          className={`group flex items-center gap-3 px-2 py-2 rounded-lg transition-colors ${
                            isSelected ? 'bg-white/10' : 'hover:bg-white/5'
                          }`}
                          onClick={() => setSelectedPart(isSelected ? null : part.id)}
                        >
                          {/* Color Picker */}
                          <input
                            type="color"
                            value={effectiveColor}
                            onChange={(e) => {
                              e.stopPropagation();
                              setPartColor(part.id, e.target.value);
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-8 h-8 md:w-10 md:h-10 rounded-lg border border-white/20 cursor-pointer hover:border-white/40 transition-colors"
                            aria-label={`${part.label} color`}
                            title={`${part.label} color`}
                          />

                          {/* Part Label */}
                          <span className="font-mono text-xs text-white/80 flex-1 truncate">
                            {part.label}
                          </span>

                          {/* Material Selector (click to cycle) */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const allowed = part.allowedMaterials;
                              const currentIndex = allowed.indexOf(effectiveMaterial);
                              const nextIndex = (currentIndex + 1) % allowed.length;
                              setPartMaterial(part.id, allowed[nextIndex]);
                            }}
                            className="px-2 py-1 text-[10px] font-mono text-white/60 rounded bg-white/5 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap"
                            aria-label={`${part.label} material: ${effectiveMaterial}`}
                            title={`Material: ${MATERIAL_PRESETS[effectiveMaterial]?.label ?? effectiveMaterial} (click to cycle)`}
                          >
                            {MATERIAL_PRESETS[effectiveMaterial]?.label ?? effectiveMaterial}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </ConfigSection>

                {/* ─── Exploded View ─── */}
                <ConfigSection
                  title="Exploded View"
                  icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3h6v6M15 3h6v6M3 15h6v6M15 15h6v6"/></svg>}
                  isOpen={true}
                  onToggle={() => {}}
                >
                  <Slider
                    value={exploded}
                    min={0}
                    max={1}
                    step={0.01}
                    onChange={setExploded}
                    label="Separation"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => setExploded(0)}
                      className="flex-1 px-3 py-1.5 text-xs font-mono text-white/70 rounded-lg glassmorphic border border-white/10 hover:border-white/30 hover:bg-white/5 transition-colors"
                    >
                      Assemble
                    </button>
                    <button
                      onClick={() => setExploded(1)}
                      className="flex-1 px-3 py-1.5 text-xs font-mono text-white/70 rounded-lg glassmorphic border border-white/10 hover:border-white/30 hover:bg-white/5 transition-colors"
                    >
                      Explode
                    </button>
                  </div>
                </ConfigSection>

                {/* ─── Studio Lighting ─── */}
                <ConfigSection
                  title="Lighting"
                  icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v6M12 16v6M4.93 4.93l4.24 4.24M14.83 14.83l4.24 4.24M2 12h6M16 12h6M4.93 19.07l4.24-4.24M14.83 9.17l4.24-4.24"/></svg>}
                  isOpen={true}
                  onToggle={() => {}}
                >
                  <div className="grid grid-cols-3 gap-2">
                    {STUDIO_LIGHTING_PRESETS.map((preset: typeof STUDIO_LIGHTING_PRESETS[0]) => (
                      <button
                        key={preset.id}
                        onClick={() => setLighting(preset.id)}
                        className={`aspect-square rounded-xl border-2 overflow-hidden relative transition-all ${
                          lighting === preset.id
                            ? 'border-cyan-400 scale-105 shadow-lg shadow-cyan-500/30'
                            : 'border-white/20 hover:border-white/40'
                        }`}
                        aria-label={preset.label}
                        aria-pressed={lighting === preset.id}
                      >
                        {/* Lighting preview gradient */}
                        <div className="absolute inset-0" style={{
                          background: preset.id === 'studioDaylight'
                            ? 'linear-gradient(135deg, #FFF8F0 0%, #E8F0FF 50%, #E8E8EC 100%)'
                            : preset.id === 'cyberNeon'
                              ? 'linear-gradient(135deg, #00FFFF 0%, #FF00AA 50%, #FFFF00 100%)'
                              : 'linear-gradient(135deg, #FFD4A0 0%, #FFB880 50%, #FFE8C8 100%)'
                        }} />
                        {lighting === preset.id && (
                          <motion.svg
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute top-2 right-2 w-4 h-4 text-cyan-400 drop-shadow"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </motion.svg>
                        )}
                        <span className="absolute bottom-2 left-2 right-2 text-[9px] font-mono text-white/90 text-center truncate">
                          {preset.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </ConfigSection>

              </div>

              {/* Footer Actions */}
              <div className="px-4 py-3 border-t border-white/10 space-y-2">
                <button
                  onClick={handleShare}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg glassmorphic border border-white/20 text-white text-sm font-medium hover:border-white/40 hover:bg-white/5 transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="19" r="3" />
                    <path d="M13 19a9 9 0 0 1-9-9 9 9 0 0 1 9-9" />
                  </svg>
                  <span className="font-mono tracking-wider">Share Configuration</span>
                </button>
                <button
                  onClick={handleExportPNG}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500/20 border border-cyan-400/30 text-cyan-400 text-sm font-medium hover:bg-cyan-500/30 hover:border-cyan-400/50 transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  <span className="font-mono tracking-wider">Export PNG</span>
                </button>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default StudioConfigurator;