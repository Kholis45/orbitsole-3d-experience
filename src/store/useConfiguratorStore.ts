/**
 * Orbitsole Studio — Configurator Store
 * Zustand store managing all interactive studio state with undo/redo history.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ConfiguratorState, DEFAULT_CONFIGURATOR_STATE, SIGNATURE_COLORWAYS, PARTS, MATERIAL_PRESETS, STUDIO_LIGHTING_PRESETS } from '@/lib/3d/colorways';
import { z } from 'zod';

// Re-export for convenience
export { SIGNATURE_COLORWAYS, PARTS, MATERIAL_PRESETS, STUDIO_LIGHTING_PRESETS } from '@/lib/3d/colorways';
export type { Colorway } from '@/lib/3d/colorways';

// ─── History Entry ────────────────────────────────────────────────────────

interface HistoryEntry {
  state: ConfiguratorState;
  timestamp: number;
}

// ─── Store State ──────────────────────────────────────────────────────────

interface ConfiguratorStoreState extends ConfiguratorState {
  // UI State
  currentChapter: string;

  // History
  history: HistoryEntry[];
  historyIndex: number;
  maxHistorySize: number;

  // Actions
  setColorway: (colorwayId: string) => void;
  setPartColor: (partId: string, color: string) => void;
  setPartMaterial: (partId: string, materialKey: string) => void;
  setExploded: (value: number) => void;
  setLighting: (lightingId: string) => void;
  setSelectedPart: (partId: string | null) => void;
  resetToDefault: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  // URL encoding/decoding
  encodeToURL: () => string;
  decodeFromURL: (searchParams: URLSearchParams) => boolean;

  // PNG Export
  exportPNG: (canvas: HTMLCanvasElement, options?: { watermark?: boolean; filename?: string }) => Promise<void>;
}

// ─── URL Schema (for validation) ──────────────────────────────────────────

const URLStateSchema = z.object({
  c: z.string().optional(),           // colorway
  p: z.record(z.string(), z.object({  // parts
    c: z.string().optional(),         // color
    m: z.string().optional(),         // material
  })).optional(),
  e: z.coerce.number().min(0).max(1).optional(), // exploded
  l: z.string().optional(),           // lighting
  s: z.string().optional(),           // selected part
});

// ─── Helper: Push to History ──────────────────────────────────────────────

function pushHistory(
  get: () => ConfiguratorStoreState,
  newState: Partial<ConfiguratorState>
) {
  const current = get();
  const mergedState = { ...current, ...newState };

  // Don't push if state hasn't meaningfully changed
  const lastEntry = current.history[current.historyIndex];
  if (lastEntry && JSON.stringify(lastEntry.state) === JSON.stringify(mergedState)) {
    return;
  }

  // Trim future history if we're not at the end
  const newHistory = current.history.slice(0, current.historyIndex + 1);
  newHistory.push({ state: mergedState, timestamp: Date.now() });

  // Limit history size
  if (newHistory.length > current.maxHistorySize) {
    newHistory.shift();
  }

  return {
    ...mergedState,
    history: newHistory,
    historyIndex: newHistory.length - 1,
  };
}

// ─── Store Definition ─────────────────────────────────────────────────────

export const useConfiguratorStore = create<ConfiguratorStoreState>()(
  persist(
    (set, get) => ({
      // Initial state
      ...DEFAULT_CONFIGURATOR_STATE,
      history: [{ state: DEFAULT_CONFIGURATOR_STATE, timestamp: Date.now() }],
      historyIndex: 0,
      maxHistorySize: 50,

      // ─── Colorway Actions ───────────────────────────────────────────────
      setColorway: (colorwayId: string) => {
        const colorway = SIGNATURE_COLORWAYS.find(c => c.id === colorwayId);
        if (!colorway) return;

        const newState = pushHistory(get, {
          colorway: colorwayId,
          // Reset per-part overrides when switching colorways
          parts: {},
        });
        if (newState) set(newState);
      },

      setPartColor: (partId: string, color: string) => {
        const part = PARTS.find(p => p.id === partId);
        if (!part) return;

        const newParts = { ...get().parts };
        newParts[partId] = { ...newParts[partId], color };

        const newState = pushHistory(get, { parts: newParts });
        if (newState) set(newState);
      },

      setPartMaterial: (partId: string, materialKey: string) => {
        const part = PARTS.find(p => p.id === partId);
        if (!part || !part.allowedMaterials.includes(materialKey)) return;

        const newParts = { ...get().parts };
        newParts[partId] = { ...newParts[partId], material: materialKey };

        const newState = pushHistory(get, { parts: newParts });
        if (newState) set(newState);
      },

      // ─── View Actions ───────────────────────────────────────────────────
      setExploded: (value: number) => {
        const clamped = Math.max(0, Math.min(1, value));
        const newState = pushHistory(get, { exploded: clamped });
        if (newState) set(newState);
      },

      setLighting: (lightingId: string) => {
        const lighting = STUDIO_LIGHTING_PRESETS.find(l => l.id === lightingId);
        if (!lighting) return;

        const newState = pushHistory(get, { lighting: lightingId });
        if (newState) set(newState);
      },

      setSelectedPart: (partId: string | null) => {
        set({ selectedPart: partId ?? '' });
      },

      // ─── Reset ──────────────────────────────────────────────────────────
      resetToDefault: () => {
        const newState = pushHistory(get, DEFAULT_CONFIGURATOR_STATE);
        if (newState) set(newState);
      },

      // ─── Undo/Redo ──────────────────────────────────────────────────────
      undo: () => {
        const { history, historyIndex } = get();
        if (historyIndex > 0) {
          const prevState = history[historyIndex - 1].state;
          set({
            ...prevState,
            historyIndex: historyIndex - 1,
          });
        }
      },

      redo: () => {
        const { history, historyIndex } = get();
        if (historyIndex < history.length - 1) {
          const nextState = history[historyIndex + 1].state;
          set({
            ...nextState,
            historyIndex: historyIndex + 1,
          });
        }
      },

      canUndo: () => get().historyIndex > 0,
      canRedo: () => get().historyIndex < get().history.length - 1,

      // ─── URL Encoding ───────────────────────────────────────────────────
      encodeToURL: () => {
        const state = get();
        const params = new URLSearchParams();

        if (state.colorway !== DEFAULT_CONFIGURATOR_STATE.colorway) {
          params.set('c', state.colorway);
        }

        const partOverrides: Record<string, { c?: string; m?: string }> = {};
        let hasOverrides = false;

        Object.entries(state.parts).forEach(([partId, override]) => {
          if (override.color || override.material) {
            partOverrides[partId] = {
              ...(override.color && { c: override.color }),
              ...(override.material && { m: override.material }),
            };
            hasOverrides = true;
          }
        });

        if (hasOverrides) {
          params.set('p', JSON.stringify(partOverrides));
        }

        if (state.exploded !== DEFAULT_CONFIGURATOR_STATE.exploded) {
          params.set('e', state.exploded.toFixed(2));
        }

        if (state.lighting !== DEFAULT_CONFIGURATOR_STATE.lighting) {
          params.set('l', state.lighting);
        }

        if (state.selectedPart) {
          params.set('s', state.selectedPart);
        }

        return params.toString();
      },

      decodeFromURL: (searchParams: URLSearchParams) => {
        try {
          const parsed = URLStateSchema.parse(Object.fromEntries(searchParams));

          const updates: Partial<ConfiguratorState> = {};

          if (parsed.c) {
            const colorway = SIGNATURE_COLORWAYS.find(c => c.id === parsed.c);
            if (colorway) updates.colorway = parsed.c;
          }

          if (parsed.p) {
            const parts: ConfiguratorState['parts'] = {};
            Object.entries(parsed.p).forEach(([partId, override]) => {
              const part = PARTS.find(p => p.id === partId);
              if (!part) return;

              if (override.c && /^#[0-9A-Fa-f]{6}$/.test(override.c)) {
                parts[partId] = { ...parts[partId], color: override.c };
              }
              if (override.m && part.allowedMaterials.includes(override.m)) {
                parts[partId] = { ...parts[partId], material: override.m };
              }
            });
            if (Object.keys(parts).length > 0) updates.parts = parts;
          }

          if (parsed.e !== undefined) {
            updates.exploded = Math.max(0, Math.min(1, parsed.e));
          }

          if (parsed.l) {
            const lighting = STUDIO_LIGHTING_PRESETS.find(l => l.id === parsed.l);
            if (lighting) updates.lighting = parsed.l;
          }

          if (parsed.s) {
            const part = PARTS.find(p => p.id === parsed.s);
            if (part) updates.selectedPart = parsed.s;
          }

          if (Object.keys(updates).length > 0) {
            const newState = pushHistory(get, updates);
            if (newState) set(newState);
            return true;
          }
        } catch {
          // Invalid URL params - ignore
        }
        return false;
      },

      // ─── PNG Export ─────────────────────────────────────────────────────
      exportPNG: async (canvas: HTMLCanvasElement, options = {}) => {
        const { watermark = true, filename = 'orbitsole-configuration.png' } = options;

        // Create a temporary canvas for export
        const exportCanvas = document.createElement('canvas');
        const ctx = exportCanvas.getContext('2d');
        if (!ctx) throw new Error('Failed to get canvas context');

        // Set high DPI (2x)
        const dpr = 2;
        exportCanvas.width = canvas.width * dpr;
        exportCanvas.height = canvas.height * dpr;
        exportCanvas.style.width = `${canvas.width}px`;
        exportCanvas.style.height = `${canvas.height}px`;
        ctx.scale(dpr, dpr);

        // Draw the 3D canvas
        ctx.drawImage(canvas, 0, 0);

        // Add watermark if requested
        if (watermark) {
          ctx.save();
          ctx.globalAlpha = 0.15;
          ctx.font = '600 24px "Geist Mono", monospace';
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'right';
          ctx.textBaseline = 'bottom';
          const margin = 24;
          ctx.fillText('Orbitsole Studio', canvas.width - margin, canvas.height - margin);
          ctx.restore();
        }

        // Download
        return new Promise<void>((resolve, reject) => {
          exportCanvas.toBlob((blob) => {
            if (!blob) {
              reject(new Error('Failed to create blob'));
              return;
            }

            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            resolve();
          }, 'image/png', 1.0);
        });
      },
    }),
    {
      name: 'orbitsole-configurator',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Only persist user preferences, not history
        colorway: state.colorway,
        parts: state.parts,
        lighting: state.lighting,
      }),
    }
  )
);

// ─── Selectors (for performance) ──────────────────────────────────────────

export const selectColorway = (state: ConfiguratorStoreState) => state.colorway;
export const selectParts = (state: ConfiguratorStoreState) => state.parts;
export const selectExploded = (state: ConfiguratorStoreState) => state.exploded;
export const selectLighting = (state: ConfiguratorStoreState) => state.lighting;
export const selectSelectedPart = (state: ConfiguratorStoreState) => state.selectedPart;
export const selectCanUndo = (state: ConfiguratorStoreState) => state.canUndo();
export const selectCanRedo = (state: ConfiguratorStoreState) => state.canRedo();

// ─── Computed: Effective Color for Part ───────────────────────────────────

export function getEffectiveColor(partId: string): string {
  const state = useConfiguratorStore.getState();
  const override = state.parts[partId]?.color;
  if (override) return override;

  const colorway = SIGNATURE_COLORWAYS.find(c => c.id === state.colorway);
  return colorway?.colors[partId] ?? '#FFFFFF';
}

// ─── Computed: Effective Material for Part ────────────────────────────────

export function getEffectiveMaterial(partId: string): string {
  const state = useConfiguratorStore.getState();
  const override = state.parts[partId]?.material;
  if (override) return override;

  const part = PARTS.find(p => p.id === partId);
  return part?.defaultMaterial ?? 'matte';
}