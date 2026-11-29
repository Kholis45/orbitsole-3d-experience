'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { colorways, materialPresets, partNames, SIGNATURE_COLORWAYS, type MaterialPreset } from '@/lib/3d/colorways';
import { PART_NAMES, PART_DISPLAY_NAMES, type PartName } from '@/lib/3d/part-spec';
import { PBR_PRESETS } from '@/lib/3d/colorways';
import { useConfiguratorStore } from '@/store/useConfiguratorStore';

export function StudioConfigurator() {
  const {
    colorway,
    lighting,
    explodedFactor,
    selectedPart,
    setColorway,
    setPartColor,
    setPartMaterial,
    setLighting,
    setExplodedFactor,
    toggleExploded,
    setSelectedPart,
    undo,
    redo,
    resetToDefault,
    canUndo,
    canRedo,
    getShareableUrl,
    loadFromUrl,
  } = useConfiguratorStore();

  const [isOpen, setIsOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'colorways' | 'parts' | 'lighting'>('colorways');
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
      }
      if (e.key === 'e') toggleExploded();
      if (e.key === 'r') resetToDefault();
      if (e.key === 's' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        copyShareLink();
      }
      if (e.key >= '1' && e.key <= '3') {
        const idx = parseInt(e.key) - 1;
        if (SIGNATURE_COLORWAYS[idx]) setColorway(SIGNATURE_COLORWAYS[idx]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, toggleExploded, resetToDefault, setColorway]);

  const copyShareLink = async () => {
    try {
      const url = getShareableUrl();
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('Failed to copy link', e);
    }
  };

  const handleExportPNG = async () => {
    setExporting(true);
    try {
      const canvas = document.querySelector('canvas[data-r3f-canvas]') as HTMLCanvasElement;
      if (!canvas) throw new Error('Canvas not found');
      
      // Hide UI overlays temporarily
      const uiOverlays = document.querySelectorAll('[data-ui-overlay]');
      uiOverlays.forEach(el => (el as HTMLElement).style.display = 'none');
      
      await new Promise(r => setTimeout(r, 100));
      
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `orbitsole-${colorway.name.toLowerCase()}-${Date.now()}.png`;
      link.click();
      
      uiOverlays.forEach(el => (el as HTMLElement).style.display = '');
    } catch (e) {
      console.error('Export failed', e);
    } finally {
      setExporting(false);
    }
  };

  const partsToShow = selectedPart ? [selectedPart] : [...PART_NAMES];

  return (
    <motion.div
      ref={panelRef}
      data-ui-overlay
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: isOpen ? 0 : 400, opacity: isOpen ? 1 : 0 }}
      exit={{ x: 400, opacity: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        width: 380,
        maxWidth: '100vw',
        background: 'rgba(255,255,255,0.85)',
        backdropFilter: 'blur(20px)',
        borderLeft: '1px solid rgba(0,0,0,0.08)',
        boxShadow: '-8px 0 32px rgba(0,0,0,0.1)',
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        fontFamily: 'Inter, system-ui',
      }}
    >
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid rgba(0,0,0,0.06)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#1A1A2E' }}>
          Studio Configurator
        </h2>
        <button
          onClick={() => setIsOpen(false)}
          style={{
            width: 32, height: 32, borderRadius: '50%',
            border: 'none', background: 'rgba(0,0,0,0.04)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#666', fontSize: 18,
          }}
          aria-label="Close configurator"
        >
          ×
        </button>
      </div>

      {/* Tab Bar */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid rgba(0,0,0,0.06)',
        background: 'rgba(0,0,0,0.02)',
      }}>
        {[
          { id: 'colorways', label: 'Colorways', icon: '🎨' },
          { id: 'parts', label: 'Parts', icon: '🔧' },
          { id: 'lighting', label: 'Lighting', icon: '💡' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              flex: 1,
              padding: '12px 8px',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: 500,
              color: activeTab === tab.id ? '#0066FF' : '#888',
              borderBottom: activeTab === tab.id ? '2px solid #0066FF' : '2px solid transparent',
              marginBottom: -1,
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
            aria-current={activeTab === tab.id ? 'true' : 'false'}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
        {activeTab === 'colorways' && (
          <ColorwaysTab colorway={colorway} onColorwayChange={setColorway} />
        )}
        {activeTab === 'parts' && (
          <PartsTab
            colorway={colorway}
            selectedPart={selectedPart}
            parts={partsToShow}
            onPartChange={setSelectedPart}
            onColorChange={setPartColor}
            onMaterialChange={setPartMaterial}
          />
        )}
        {activeTab === 'lighting' && (
          <LightingTab lighting={lighting} onLightingChange={setLighting} explodedFactor={explodedFactor} onExplodedChange={setExplodedFactor} onToggleExploded={toggleExploded} />
        )}
      </div>

      {/* Footer Actions */}
      <div style={{
        padding: '16px 20px',
        borderTop: '1px solid rgba(0,0,0,0.06)',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <ActionButton
            onClick={undo}
            disabled={!canUndo()}
            title="Undo (⌘Z)"
            icon="↶"
          >
            Undo
          </ActionButton>
          <ActionButton
            onClick={redo}
            disabled={!canRedo()}
            title="Redo (⌘⇧Z)"
            icon="↷"
          >
            Redo
          </ActionButton>
          <ActionButton
            onClick={resetToDefault}
            title="Reset to Default"
            icon="↺"
          >
            Reset
          </ActionButton>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <ActionButton
            onClick={copyShareLink}
            variant="primary"
            title="Copy Share Link (⌘S)"
            icon={copied ? '✓' : '🔗'}
            style={{ flex: 1 }}
          >
            {copied ? 'Copied!' : 'Share Link'}
          </ActionButton>
          <ActionButton
            onClick={handleExportPNG}
            variant="secondary"
            disabled={exporting}
            title="Export PNG"
            icon="📷"
          >
            {exporting ? 'Exporting...' : 'Export PNG'}
          </ActionButton>
        </div>
        <p style={{ margin: 0, fontSize: 11, color: '#888', textAlign: 'center', fontFamily: 'JetBrains Mono, monospace' }}>
          Shortcuts: E=Explode R=Reset 1-3=Colorways ⌘Z=Undo ⌘S=Share
        </p>
      </div>
    </motion.div>
  );
}

interface ColorwaysTabProps {
  colorway: { name: string; parts: Record<string, { color: string; material: string }> };
  onColorwayChange: (cw: typeof SIGNATURE_COLORWAYS[0]) => void;
}

function ColorwaysTab({ colorway, onColorwayChange }: ColorwaysTabProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <p style={{ margin: '0 0 8px', fontSize: 13, color: '#666', fontWeight: 500 }}>Signature Colorways</p>
      {SIGNATURE_COLORWAYS.map((cw) => (
        <ColorwayCard
          key={cw.name}
          colorway={cw}
          isActive={cw.name === colorway.name}
          onClick={() => onColorwayChange(cw)}
        />
      ))}
      <div style={{ marginTop: 8, paddingTop: 16, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
        <p style={{ margin: '0 0 8px', fontSize: 13, color: '#666', fontWeight: 500 }}>Customize per part in the Parts tab →</p>
      </div>
    </div>
  );
}

interface ColorwayCardProps {
  colorway: typeof SIGNATURE_COLORWAYS[0];
  isActive: boolean;
  onClick: () => void;
}

function ColorwayCard({ colorway, isActive, onClick }: ColorwayCardProps) {
  const mainColors = [
    colorway.parts.upper.color,
    colorway.parts.midsole.color,
    colorway.parts.sole.color,
    colorway.parts.accent.color,
  ];

  return (
    <button
      onClick={onClick}
      style={{
        padding: 12,
        borderRadius: 12,
        border: isActive ? '2px solid #0066FF' : '1px solid rgba(0,0,0,0.08)',
        background: isActive ? 'rgba(0,102,255,0.05)' : '#fff',
        cursor: 'pointer',
        transition: 'all 0.2s',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}
      onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(4px)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}
    >
      <div style={{
        width: 48, height: 48, borderRadius: 10,
        background: `linear-gradient(135deg, ${mainColors.join(', ')})`,
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, color: '#1A1A2E', fontSize: 14 }}>{colorway.name}</div>
        <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>
          {Object.entries(colorway.parts).map(([part, v]) => (
            <span key={part} style={{ marginRight: 8 }}>
              {PART_DISPLAY_NAMES[part as keyof typeof PART_DISPLAY_NAMES]}: {v.material}
            </span>
          ))}
        </div>
      </div>
      {isActive && <span style={{ color: '#0066FF', fontSize: 18 }}>✓</span>}
    </button>
  );
}

interface PartsTabProps {
  colorway: { parts: Record<string, { color: string; material: string }> };
  selectedPart: PartName | null;
  parts: PartName[];
  onPartChange: (part: PartName | null) => void;
  onColorChange: (part: PartName, color: string) => void;
  onMaterialChange: (part: PartName, material: MaterialPreset) => void;
}

function PartsTab({ colorway, selectedPart, parts, onPartChange, onColorChange, onMaterialChange }: PartsTabProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <p style={{ margin: '0 0 8px', fontSize: 13, color: '#666', fontWeight: 500 }}>
        {selectedPart ? `Editing: ${PART_DISPLAY_NAMES[selectedPart]}` : 'Select a part to customize'}
      </p>
      {selectedPart ? (
        <PartEditor
          partName={selectedPart}
          currentColor={colorway.parts[selectedPart].color}
          currentMaterial={colorway.parts[selectedPart].material as MaterialPreset}
          onColorChange={(c) => onColorChange(selectedPart, c)}
          onMaterialChange={(m) => onMaterialChange(selectedPart, m)}
          onDone={() => onPartChange(null)}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
          {parts.map((part) => (
            <PartSelectorButton
              key={part}
              partName={part}
              color={colorway.parts[part].color}
              material={colorway.parts[part].material}
              onClick={() => onPartChange(part)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface PartSelectorButtonProps {
  partName: PartName;
  color: string;
  material: string;
  onClick: () => void;
}

function PartSelectorButton({ partName, color, material, onClick }: PartSelectorButtonProps) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: 12,
        borderRadius: 10,
        border: '1px solid rgba(0,0,0,0.08)',
        background: '#fff',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'all 0.2s',
      }}
      onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
    >
      <div style={{
        width: '100%', height: 32, borderRadius: 6,
        background: color,
        marginBottom: 8,
        boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)',
      }}></div>
      <div style={{ fontWeight: 500, color: '#1A1A2E', fontSize: 13 }}>{PART_DISPLAY_NAMES[partName]}</div>
      <div style={{ fontSize: 11, color: '#888', marginTop: 2, textTransform: 'capitalize' }}>{material}</div>
    </button>
  );
}

interface PartEditorProps {
  partName: PartName;
  currentColor: string;
  currentMaterial: MaterialPreset;
  onColorChange: (color: string) => void;
  onMaterialChange: (material: MaterialPreset) => void;
  onDone: () => void;
}

function PartEditor({ partName, currentColor, currentMaterial, onColorChange, onMaterialChange, onDone }: PartEditorProps) {
  const [color, setColor] = useState(currentColor);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <label style={{ display: 'block', fontSize: 12, color: '#666', marginBottom: 8, fontWeight: 500 }}>Color</label>
        <input
          type="color"
          value={color}
          onChange={(e) => { setColor(e.target.value); onColorChange(e.target.value); }}
          style={{
            width: '100%', height: 44, borderRadius: 8,
            border: '1px solid rgba(0,0,0,0.1)', cursor: 'pointer',
            background: 'none', padding: 0,
          }}
        />
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          {['#0D0D1A', '#F5F5F5', '#2D2A26', '#0066FF', '#FF3366', '#C9A84C'].map((c) => (
            <button
              key={c}
              onClick={() => { setColor(c); onColorChange(c); }}
              style={{
                width: 28, height: 28, borderRadius: 6,
                background: c, border: c === color ? '2px solid #0066FF' : '1px solid rgba(0,0,0,0.1)',
                cursor: 'pointer',
              }}
              title={c}
            />
          ))}
        </div>
      </div>
      <div>
        <label style={{ display: 'block', fontSize: 12, color: '#666', marginBottom: 8, fontWeight: 500 }}>Material Finish</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
          {materialPresets.map((preset) => (
            <MaterialPresetButton
              key={preset}
              preset={preset}
              isActive={preset === currentMaterial}
              onClick={() => onMaterialChange(preset)}
            />
          ))}
        </div>
      </div>
      <button
        onClick={onDone}
        style={{
          marginTop: 8, padding: '10px 16px', borderRadius: 8,
          border: '1px solid rgba(0,0,0,0.1)', background: '#fff',
          color: '#1A1A2E', fontWeight: 500, cursor: 'pointer',
        }}
      >
        Done
      </button>
    </div>
  );
}

interface MaterialPresetButtonProps {
  preset: string;
  isActive: boolean;
  onClick: () => void;
}

function MaterialPresetButton({ preset, isActive, onClick }: MaterialPresetButtonProps) {
  const presetConfig = PBR_PRESETS[preset as keyof typeof PBR_PRESETS];
  const label = preset.charAt(0).toUpperCase() + preset.slice(1);
  
  return (
    <button
      onClick={onClick}
      style={{
        padding: '12px 8px', borderRadius: 8,
        border: isActive ? '2px solid #0066FF' : '1px solid rgba(0,0,0,0.08)',
        background: isActive ? 'rgba(0,102,255,0.05)' : '#fff',
        cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s',
      }}
    >
      <div style={{ fontWeight: 500, color: isActive ? '#0066FF' : '#1A1A2E', fontSize: 13 }}>{label}</div>
      <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>
        R:{presetConfig.roughness} M:{presetConfig.metalness}
      </div>
    </button>
  );
}

interface LightingTabProps {
  lighting: 'daylight' | 'neon' | 'golden';
  onLightingChange: (l: 'daylight' | 'neon' | 'golden') => void;
  explodedFactor: number;
  onExplodedChange: (f: number) => void;
  onToggleExploded: () => void;
}

function LightingTab({ lighting, onLightingChange, explodedFactor, onExplodedChange, onToggleExploded }: LightingTabProps) {
  const lightingOptions = [
    { id: 'daylight', label: 'Studio Daylight', desc: 'Neutral 5600K, soft key + fill' },
    { id: 'neon', label: 'Cyber Neon', desc: 'Magenta/cyan rim, dark studio' },
    { id: 'golden', label: 'Golden Hour', desc: '3200K, long shadows, directional' },
  ] as const;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <p style={{ margin: '0 0 8px', fontSize: 13, color: '#666', fontWeight: 500 }}>Environment Lighting</p>
      {lightingOptions.map((opt) => (
        <button
          key={opt.id}
          onClick={() => onLightingChange(opt.id as any)}
          style={{
            padding: 12, borderRadius: 10,
            border: lighting === opt.id ? '2px solid #0066FF' : '1px solid rgba(0,0,0,0.08)',
            background: lighting === opt.id ? 'rgba(0,102,255,0.05)' : '#fff',
            cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s',
          }}
        >
          <div style={{ fontWeight: 600, color: '#1A1A2E', fontSize: 13 }}>{opt.label}</div>
          <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>{opt.desc}</div>
        </button>
      ))}
      <div style={{ marginTop: 8, paddingTop: 16, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
        <label style={{ display: 'block', fontSize: 12, color: '#666', marginBottom: 8, fontWeight: 500 }}>
          Exploded View: {Math.round(explodedFactor * 100)}%
        </label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={explodedFactor}
          onChange={(e) => onExplodedChange(parseFloat(e.target.value))}
          style={{ width: '100%', cursor: 'pointer' }}
        />
        <button
          onClick={onToggleExploded}
          style={{
            marginTop: 12, width: '100%', padding: '10px', borderRadius: 8,
            border: 'none', background: explodedFactor > 0.5 ? '#0066FF' : 'rgba(0,0,0,0.06)',
            color: explodedFactor > 0.5 ? '#fff' : '#1A1A2E', fontWeight: 500, cursor: 'pointer',
          }}
        >
          {explodedFactor > 0.5 ? 'Collapse' : 'Explode'} (E)
        </button>
      </div>
    </div>
  );
}

function ActionButton({
  onClick,
  disabled,
  variant = 'secondary',
  title,
  icon,
  children,
  style,
}: {
  onClick: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
  title: string;
  icon: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      style={{
        flex: 1,
        padding: '10px 12px',
        borderRadius: 8,
        border: variant === 'primary' ? 'none' : '1px solid rgba(0,0,0,0.1)',
        background: variant === 'primary' ? '#0066FF' : '#fff',
        color: variant === 'primary' ? '#fff' : '#1A1A2E',
        fontSize: 13,
        fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        transition: 'all 0.2s',
        ...style,
      }}
    >
      <span style={{ fontSize: 14 }}>{icon}</span>
      {children}
    </button>
  );
}