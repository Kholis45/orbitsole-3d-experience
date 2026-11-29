import { z } from 'zod';
import { PART_NAMES, type PartName } from './part-spec';

export const MaterialPreset = z.enum(['matte', 'knit', 'glossy', 'metallic', 'translucent']);
export type MaterialPreset = z.infer<typeof MaterialPreset>;

export const ColorwayPartSchema = z.object({
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  material: MaterialPreset,
});

export const ColorwaySchema = z.object({
  name: z.string(),
  parts: z.record(z.string(), ColorwayPartSchema),
});

export type ColorwayPart = z.infer<typeof ColorwayPartSchema>;
export type Colorway = z.infer<typeof ColorwaySchema>;

export const PBR_PRESETS: Record<MaterialPreset, { roughness: number; metalness: number }> = {
  matte: { roughness: 0.85, metalness: 0.0 },
  knit: { roughness: 0.9, metalness: 0.0 },
  glossy: { roughness: 0.25, metalness: 0.0 },
  metallic: { roughness: 0.15, metalness: 1.0 },
  translucent: { roughness: 0.1, metalness: 0.0 },
};

export const SIGNATURE_COLORWAYS: Colorway[] = [
  {
    name: 'Apogee',
    parts: {
      upper: { color: '#0D0D1A', material: 'knit' },
      sole: { color: '#1A1A2E', material: 'glossy' },
      midsole: { color: '#F0F0F5', material: 'matte' },
      midsole_rim: { color: '#1A1A2E', material: 'matte' },
      laces: { color: '#0D0D1A', material: 'matte' },
      eyelets: { color: '#2A2A3A', material: 'metallic' },
      heel_medial: { color: '#0A0A12', material: 'matte' },
      heel_lateral: { color: '#0A0A12', material: 'matte' },
      accent: { color: '#0066FF', material: 'translucent' },
    },
  },
  {
    name: 'Perigee',
    parts: {
      upper: { color: '#F5F5F5', material: 'knit' },
      sole: { color: '#0A0A12', material: 'glossy' },
      midsole: { color: '#FF3366', material: 'matte' },
      midsole_rim: { color: '#0A0A12', material: 'matte' },
      laces: { color: '#F5F5F5', material: 'matte' },
      eyelets: { color: '#FF3366', material: 'metallic' },
      heel_medial: { color: '#0A0A12', material: 'matte' },
      heel_lateral: { color: '#0A0A12', material: 'matte' },
      accent: { color: '#FF3366', material: 'translucent' },
    },
  },
  {
    name: 'Zenith',
    parts: {
      upper: { color: '#2D2A26', material: 'knit' },
      sole: { color: '#1A1612', material: 'glossy' },
      midsole: { color: '#E8DCC8', material: 'matte' },
      midsole_rim: { color: '#3D342C', material: 'matte' },
      laces: { color: '#2D2A26', material: 'matte' },
      eyelets: { color: '#8B7D6B', material: 'metallic' },
      heel_medial: { color: '#1A1612', material: 'matte' },
      heel_lateral: { color: '#1A1612', material: 'matte' },
      accent: { color: '#C9A84C', material: 'translucent' },
    },
  },
];

export const colorways = SIGNATURE_COLORWAYS;
export const materialPresets = Object.keys(PBR_PRESETS) as MaterialPreset[];
export { PART_NAMES as partNames, type PartName } from './part-spec';

export function getDefaultColorway(): Colorway {
  return SIGNATURE_COLORWAYS[0];
}

export function createCustomColorway(base: Colorway, overrides: Partial<Record<PartName, ColorwayPart>>): Colorway {
  return {
    name: 'Custom',
    parts: {
      ...base.parts,
      ...overrides,
    } as Colorway['parts'],
  };
}

export const ColorwayUrlSchema = z.object({
  cw: z.string().optional(),
  parts: z.string().optional(),
  lighting: z.enum(['daylight', 'neon', 'golden']).optional(),
  exploded: z.coerce.number().min(0).max(1).optional(),
});

export type ColorwayUrlParams = z.infer<typeof ColorwayUrlSchema>;

export function encodeColorwayToUrl(colorway: Colorway, lighting: 'daylight' | 'neon' | 'golden', exploded: number): string {
  const params = new URLSearchParams();
  if (colorway.name !== 'Custom') {
    params.set('cw', colorway.name);
  } else {
    params.set('parts', JSON.stringify(colorway.parts));
  }
  params.set('lighting', lighting);
  if (exploded > 0) params.set('exploded', exploded.toFixed(2));
  return `?${params.toString()}`;
}

export function decodeColorwayFromUrl(search: string): { colorway: Colorway; lighting: 'daylight' | 'neon' | 'golden'; exploded: number } | null {
  try {
    const params = new URLSearchParams(search);
    const parsed = ColorwayUrlSchema.parse(Object.fromEntries(params));

    let colorway: Colorway;
    if (parsed.cw) {
      colorway = SIGNATURE_COLORWAYS.find(c => c.name === parsed.cw) || getDefaultColorway();
    } else if (parsed.parts) {
      colorway = createCustomColorway(getDefaultColorway(), JSON.parse(parsed.parts));
    } else {
      colorway = getDefaultColorway();
    }

    return {
      colorway,
      lighting: parsed.lighting || 'daylight',
      exploded: parsed.exploded || 0,
    };
  } catch {
    return null;
  }
}