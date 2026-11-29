import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { SIGNATURE_COLORWAYS, Colorway, PBR_PRESETS, type MaterialPreset, colorways, materialPresets, partNames } from '@/lib/3d/colorways';
import { PART_NAMES, type PartName } from '@/lib/3d/part-spec';

interface HistoryState {
  colorway: Colorway;
  lighting: 'daylight' | 'neon' | 'golden';
  explodedFactor: number;
}

interface ConfiguratorState {
  colorway: Colorway;
  lighting: 'daylight' | 'neon' | 'golden';
  explodedFactor: number;
  selectedPart: PartName | null;
  cameraTarget: [number, number, number];
  history: HistoryState[];
  historyIndex: number;

  setColorway: (colorway: Colorway) => void;
  setPartColor: (part: PartName, color: string) => void;
  setPartMaterial: (part: PartName, material: MaterialPreset) => void;
  setLighting: (lighting: 'daylight' | 'neon' | 'golden') => void;
  setExplodedFactor: (factor: number) => void;
  toggleExploded: () => void;
  setSelectedPart: (part: PartName | null) => void;
  setCameraTarget: (target: [number, number, number]) => void;
  resetToDefault: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  getShareableUrl: () => string;
  loadFromUrl: (url: string) => void;
}

const DEFAULT_STATE = {
  colorway: SIGNATURE_COLORWAYS[0],
  lighting: 'daylight' as const,
  explodedFactor: 0,
  selectedPart: null as PartName | null,
  cameraTarget: [0, 0.02, 0] as [number, number, number],
  history: [] as HistoryState[],
  historyIndex: -1,
};

function saveToHistory(state: ConfiguratorState) {
  const newHistory = state.history.slice(0, state.historyIndex + 1);
  newHistory.push({
    colorway: state.colorway,
    lighting: state.lighting,
    explodedFactor: state.explodedFactor,
  });
  if (newHistory.length > 50) newHistory.shift();
  return { history: newHistory, historyIndex: newHistory.length - 1 };
}

export const useConfiguratorStore = create<ConfiguratorState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_STATE,

      setColorway: (colorway: Colorway) => set((state: ConfiguratorState) => ({
        colorway,
        ...saveToHistory({ ...state, colorway }),
      })),

      setPartColor: (part: PartName, color: string) => set((state: ConfiguratorState) => {
        const newColorway = {
          ...state.colorway,
          name: 'Custom',
          parts: {
            ...state.colorway.parts,
            [part]: { ...state.colorway.parts[part], color },
          },
        };
        return { colorway: newColorway, ...saveToHistory({ ...state, colorway: newColorway }) };
      }),

      setPartMaterial: (part: PartName, material: MaterialPreset) => set((state: ConfiguratorState) => {
        const newColorway = {
          ...state.colorway,
          name: 'Custom',
          parts: {
            ...state.colorway.parts,
            [part]: { ...state.colorway.parts[part], material },
          },
        };
        return { colorway: newColorway, ...saveToHistory({ ...state, colorway: newColorway }) };
      }),

      setLighting: (lighting: 'daylight' | 'neon' | 'golden') => set((state: ConfiguratorState) => ({
        lighting,
        ...saveToHistory({ ...state, lighting }),
      })),

      setExplodedFactor: (explodedFactor: number) => set((state: ConfiguratorState) => ({
        explodedFactor: Math.max(0, Math.min(1, explodedFactor)),
        ...saveToHistory({ ...state, explodedFactor: Math.max(0, Math.min(1, explodedFactor)) }),
      })),

      toggleExploded: () => set((state: ConfiguratorState) => {
        const newFactor = state.explodedFactor > 0.5 ? 0 : 1;
        return { explodedFactor: newFactor, ...saveToHistory({ ...state, explodedFactor: newFactor }) };
      }),

      setSelectedPart: (selectedPart: PartName | null) => set({ selectedPart }),

      setCameraTarget: (cameraTarget: [number, number, number]) => set({ cameraTarget }),

      resetToDefault: () => set((state: ConfiguratorState) => ({
        ...DEFAULT_STATE,
        history: [],
        historyIndex: -1,
      })),

      undo: () => set((state: ConfiguratorState) => {
        if (state.historyIndex <= 0) return state;
        const prev = state.history[state.historyIndex - 1];
        return {
          colorway: prev.colorway,
          lighting: prev.lighting,
          explodedFactor: prev.explodedFactor,
          historyIndex: state.historyIndex - 1,
        };
      }),

      redo: () => set((state: ConfiguratorState) => {
        if (state.historyIndex >= state.history.length - 1) return state;
        const next = state.history[state.historyIndex + 1];
        return {
          colorway: next.colorway,
          lighting: next.lighting,
          explodedFactor: next.explodedFactor,
          historyIndex: state.historyIndex + 1,
        };
      }),

      canUndo: () => get().historyIndex > 0,

      canRedo: () => get().historyIndex < get().history.length - 1,

      getShareableUrl: () => {
        const { colorway, lighting, explodedFactor } = get();
        const params = new URLSearchParams();
        if (colorway.name !== 'Custom') {
          params.set('cw', colorway.name);
        } else {
          params.set('parts', JSON.stringify(colorway.parts));
        }
        params.set('lighting', lighting);
        if (explodedFactor > 0) params.set('exploded', explodedFactor.toFixed(2));
        return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
      },

      loadFromUrl: (url: string) => {
        try {
          const params = new URLSearchParams(new URL(url).search);
          const cw = params.get('cw');
          const parts = params.get('parts');
          const lighting = params.get('lighting') as 'daylight' | 'neon' | 'golden' || 'daylight';
          const exploded = parseFloat(params.get('exploded') || '0');

          let colorway: Colorway;
          if (cw) {
            colorway = SIGNATURE_COLORWAYS.find(c => c.name === cw) || SIGNATURE_COLORWAYS[0];
          } else if (parts) {
            colorway = {
              name: 'Custom',
              parts: JSON.parse(parts),
            };
          } else {
            colorway = SIGNATURE_COLORWAYS[0];
          }

          set({ colorway, lighting, explodedFactor: exploded, history: [], historyIndex: -1 });
        } catch (e) {
          console.warn('Failed to load config from URL', e);
        }
      },
    }),
    {
      name: 'orbitsole-config',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        colorway: state.colorway,
        lighting: state.lighting,
        explodedFactor: state.explodedFactor,
      }),
    }
  )
);

export { colorways, materialPresets, partNames };
export { SIGNATURE_COLORWAYS } from '@/lib/3d/colorways';
export { PART_NAMES } from '@/lib/3d/part-spec';