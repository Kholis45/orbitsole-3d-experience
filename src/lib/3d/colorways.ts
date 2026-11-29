/**
 * Orbitsole Studio — Colorway & Material Schemas
 * Zod-validated, type-safe configuration for the Interactive Studio Configurator.
 */

import { z } from 'zod';
import { tokens } from '@/styles/tokens';

// ─── Material Preset Schema ──────────────────────────────────────────────
export const MaterialPresetSchema = z.object({
  name: z.string(),
  label: z.string(),
  roughness: z.number().min(0).max(1),
  metalness: z.number().min(0).max(1),
  clearcoat: z.number().min(0).max(1).optional().default(0),
  clearcoatRoughness: z.number().min(0).max(1).optional().default(0),
  sheen: z.number().min(0).max(1).optional().default(0),
  sheenRoughness: z.number().min(0).max(1).optional().default(0),
  transmission: z.number().min(0).max(1).optional().default(0),
  thickness: z.number().min(0).optional().default(0),
  ior: z.number().min(1).optional().default(1.5),
});

export type MaterialPreset = z.infer<typeof MaterialPresetSchema>;

// Built-in material presets (from tokens) - fully expanded to match schema
export const MATERIAL_PRESETS: Record<string, MaterialPreset> = {
  matte: {
    name: 'matte',
    label: 'Matte',
    roughness: 0.9,
    metalness: 0.0,
    clearcoat: 0.0,
    clearcoatRoughness: 0.0,
    sheen: 0.0,
    sheenRoughness: 0.0,
    transmission: 0.0,
    thickness: 0.0,
    ior: 1.5,
  },
  knit: {
    name: 'knit',
    label: 'Knit',
    roughness: 0.85,
    metalness: 0.0,
    clearcoat: 0.0,
    clearcoatRoughness: 0.0,
    sheen: 0.15,
    sheenRoughness: 0.6,
    transmission: 0.0,
    thickness: 0.0,
    ior: 1.5,
  },
  glossy: {
    name: 'glossy',
    label: 'Glossy',
    roughness: 0.15,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    sheen: 0.0,
    sheenRoughness: 0.0,
    transmission: 0.0,
    thickness: 0.0,
    ior: 1.5,
  },
  translucent: {
    name: 'translucent',
    label: 'Translucent',
    roughness: 0.25,
    metalness: 0.0,
    clearcoat: 0.8,
    clearcoatRoughness: 0.1,
    sheen: 0.0,
    sheenRoughness: 0.0,
    transmission: 0.6,
    thickness: 1.2,
    ior: 1.33,
  },
  metallic: {
    name: 'metallic',
    label: 'Metallic',
    roughness: 0.35,
    metalness: 0.9,
    clearcoat: 0.2,
    clearcoatRoughness: 0.2,
    sheen: 0.0,
    sheenRoughness: 0.0,
    transmission: 0.0,
    thickness: 0.0,
    ior: 1.5,
  },
  rubber: {
    name: 'rubber',
    label: 'Rubber',
    roughness: 0.7,
    metalness: 0.0,
    clearcoat: 0.0,
    clearcoatRoughness: 0.0,
    sheen: 0.0,
    sheenRoughness: 0.0,
    transmission: 0.0,
    thickness: 0.0,
    ior: 1.5,
  },
};

// ─── Part Definition Schema ──────────────────────────────────────────────
export const PartSchema = z.object({
  id: z.string(),
  label: z.string(),
  defaultMaterial: z.string().default('matte'),
  allowedMaterials: z.array(z.string()).default(['matte', 'knit', 'glossy', 'metallic']),
  defaultColor: z.record(z.string(), z.string()),
});

export type Part = z.infer<typeof PartSchema>;

// ─── Colorway Schema ─────────────────────────────────────────────────────
export const ColorwaySchema = z.object({
  id: z.string(),
  label: z.string(),
  colors: z.record(z.string(), z.string().regex(/^#[0-9A-Fa-f]{6}$/)),
});

export type Colorway = z.infer<typeof ColorwaySchema>;

// ─── Signature Colorways ─────────────────────────────────────────────────
export const SIGNATURE_COLORWAYS: Colorway[] = [
  {
    id: 'orbitalSilver',
    label: 'Orbital Silver',
    colors: {
      upper: tokens.color.colorway.orbitalSilver.upper,
      midsole: tokens.color.colorway.orbitalSilver.midsole,
      lattice: tokens.color.colorway.orbitalSilver.midsole, // Same as midsole carrier
      plate: '#1A1A2E', // Carbon fiber - dark
      sole: tokens.color.colorway.orbitalSilver.outsole,
      laces: tokens.color.colorway.orbitalSilver.laces,
      eyelets: tokens.color.colorway.orbitalSilver.upper,
      heelExo: tokens.color.colorway.orbitalSilver.accent,
      heelDial: tokens.color.colorway.orbitalSilver.accent,
      anchors: tokens.color.colorway.orbitalSilver.accent,
      accents: tokens.color.colorway.orbitalSilver.accent,
    },
  },
  {
    id: 'solarFlare',
    label: 'Solar Flare',
    colors: {
      upper: tokens.color.colorway.solarFlare.upper,
      midsole: tokens.color.colorway.solarFlare.midsole,
      lattice: tokens.color.colorway.solarFlare.midsole,
      plate: '#1A1A1A', // Carbon fiber - dark
      sole: tokens.color.colorway.solarFlare.outsole,
      laces: tokens.color.colorway.solarFlare.laces,
      eyelets: tokens.color.colorway.solarFlare.upper,
      heelExo: tokens.color.colorway.solarFlare.accent,
      heelDial: tokens.color.colorway.solarFlare.accent,
      anchors: tokens.color.colorway.solarFlare.accent,
      accents: tokens.color.colorway.solarFlare.accent,
    },
  },
  {
    id: 'lunarVoid',
    label: 'Lunar Void',
    colors: {
      upper: tokens.color.colorway.lunarVoid.upper,
      midsole: tokens.color.colorway.lunarVoid.midsole,
      lattice: tokens.color.colorway.lunarVoid.midsole,
      plate: '#2D2D3A', // Carbon fiber - dark graphite
      sole: tokens.color.colorway.lunarVoid.outsole,
      laces: tokens.color.colorway.lunarVoid.laces,
      eyelets: tokens.color.colorway.lunarVoid.upper,
      heelExo: tokens.color.colorway.lunarVoid.accent,
      heelDial: tokens.color.colorway.lunarVoid.accent,
      anchors: tokens.color.colorway.lunarVoid.accent,
      accents: tokens.color.colorway.lunarVoid.accent,
    },
  },
];

// ─── Part Definitions (11 parts from part-names.md) ──────────────────────
export const PARTS: Part[] = [
  {
    id: 'upper',
    label: 'Upper Knit',
    defaultMaterial: 'knit',
    allowedMaterials: ['knit', 'matte', 'glossy'],
    defaultColor: {},
  },
  {
    id: 'midsole',
    label: 'Midsole Carrier',
    defaultMaterial: 'translucent',
    allowedMaterials: ['translucent', 'glossy', 'matte'],
    defaultColor: {},
  },
  {
    id: 'lattice',
    label: 'Midsole Lattice',
    defaultMaterial: 'matte',
    allowedMaterials: ['matte', 'knit', 'translucent'],
    defaultColor: {},
  },
  {
    id: 'plate',
    label: 'Carbon Plate',
    defaultMaterial: 'matte',
    allowedMaterials: ['matte', 'metallic', 'glossy'],
    defaultColor: {},
  },
  {
    id: 'sole',
    label: 'Outsole Rubber',
    defaultMaterial: 'rubber',
    allowedMaterials: ['rubber', 'matte', 'glossy'],
    defaultColor: {},
  },
  {
    id: 'laces',
    label: 'Laces',
    defaultMaterial: 'matte',
    allowedMaterials: ['matte', 'glossy', 'knit'],
    defaultColor: {},
  },
  {
    id: 'eyelets',
    label: 'Eyelets',
    defaultMaterial: 'matte',
    allowedMaterials: ['matte', 'glossy', 'metallic'],
    defaultColor: {},
  },
  {
    id: 'heelExo',
    label: 'Heel Exoskeleton',
    defaultMaterial: 'matte',
    allowedMaterials: ['matte', 'metallic', 'glossy'],
    defaultColor: {},
  },
  {
    id: 'heelDial',
    label: 'Heel-Lock Dial',
    defaultMaterial: 'metallic',
    allowedMaterials: ['metallic', 'glossy', 'matte'],
    defaultColor: {},
  },
  {
    id: 'anchors',
    label: 'Tensile Anchors',
    defaultMaterial: 'metallic',
    allowedMaterials: ['metallic', 'glossy', 'matte'],
    defaultColor: {},
  },
  {
    id: 'accents',
    label: 'Accent Details',
    defaultMaterial: 'metallic',
    allowedMaterials: ['metallic', 'glossy', 'matte'],
    defaultColor: {},
  },
];

// ─── Studio Lighting Presets ─────────────────────────────────────────────
export const StudioLightingSchema = z.object({
  id: z.string(),
  label: z.string(),
  // HDRI environment or procedural lighting config
  type: z.enum(['hdri', 'procedural']),
  hdriPath: z.string().optional(),
  // Procedural light positions/intensities
  lights: z.array(z.object({
    type: z.enum(['directional', 'hemisphere', 'point', 'spot']),
    position: z.tuple([z.number(), z.number(), z.number()]).optional(),
    target: z.tuple([z.number(), z.number(), z.number()]).optional(),
    intensity: z.number().default(1),
    color: z.string().default('#FFFFFF'),
    groundColor: z.string().optional(), // For hemisphere lights
    castShadow: z.boolean().default(false),
  })).optional(),
});

export type StudioLighting = z.infer<typeof StudioLightingSchema>;

export const STUDIO_LIGHTING_PRESETS: StudioLighting[] = [
  {
    id: 'studioDaylight',
    label: 'Studio Daylight',
    type: 'procedural',
    lights: [
      { type: 'hemisphere', intensity: 0.8, color: '#FFFFFF', groundColor: '#E8E8EC', castShadow: false },
      { type: 'directional', position: [5, 10, 7], target: [0, 0.05, 0], intensity: 2.5, color: '#FFF8F0', castShadow: true },
      { type: 'directional', position: [-3, 5, -4], target: [0, 0.05, 0], intensity: 1.2, color: '#E8F0FF', castShadow: false },
      { type: 'point', position: [0, 2, 3], intensity: 0.8, color: '#FFF5E8', castShadow: false },
    ],
  },
  {
    id: 'cyberNeon',
    label: 'Cyber Neon',
    type: 'procedural',
    lights: [
      { type: 'hemisphere', intensity: 0.15, color: '#0A0A1A', groundColor: '#0D0D1A', castShadow: false },
      { type: 'point', position: [4, 2, 3], intensity: 3, color: '#00FFFF', castShadow: false },
      { type: 'point', position: [-4, 2, -3], intensity: 3, color: '#FF00AA', castShadow: false },
      { type: 'point', position: [0, 3, -4], intensity: 2, color: '#FFFF00', castShadow: false },
      { type: 'directional', position: [0, 5, 0], target: [0, 0.05, 0], intensity: 0.5, color: '#FFFFFF', castShadow: true },
    ],
  },
  {
    id: 'warmGoldenHour',
    label: 'Warm Golden Hour',
    type: 'procedural',
    lights: [
      { type: 'hemisphere', intensity: 0.4, color: '#FFE8C8', groundColor: '#2D2520', castShadow: false },
      { type: 'directional', position: [8, 3, 5], target: [0, 0.05, 0], intensity: 3.5, color: '#FFD4A0', castShadow: true },
      { type: 'directional', position: [-2, 2, -6], target: [0, 0.05, 0], intensity: 1.0, color: '#FFB880', castShadow: false },
      { type: 'point', position: [0, 1.5, 2], intensity: 1.5, color: '#FFE0B8', castShadow: false },
    ],
  },
];

// ─── Explode Vectors (from part-names.md) ────────────────────────────────
export const EXPLODE_VECTORS: Record<string, [number, number, number]> = {
  upper: [0, 0.18, 0],
  sole: [0, -0.12, 0],
  midsole: [0.08, 0.06, 0.08],
  lattice: [-0.08, 0.06, -0.08],
  plate: [0, 0.10, 0.12],
  laces: [0, 0.15, -0.10],
  eyelets: [0.05, 0.15, -0.05],
  heelExo: [-0.12, 0.04, 0.02],
  heelDial: [-0.15, 0.08, 0.05],
  anchors: [-0.10, 0.02, 0.10],
  accents: [0.06, 0.12, -0.12],
};

// ─── Configurator State Schema (for URL encoding) ────────────────────────
export const ConfiguratorStateSchema = z.object({
  colorway: z.string().default('orbitalSilver'),
  parts: z.record(z.string(), z.object({
    color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
    material: z.string().optional(),
  })).default({}),
  exploded: z.number().min(0).max(1).default(0),
  lighting: z.string().default('studioDaylight'),
  selectedPart: z.string().default(''),
  currentChapter: z.string().default('hero'),
});

export type ConfiguratorState = z.infer<typeof ConfiguratorStateSchema>;

// Default state
export const DEFAULT_CONFIGURATOR_STATE: ConfiguratorState = {
  colorway: 'orbitalSilver',
  parts: {},
  exploded: 0,
  lighting: 'studioDaylight',
  selectedPart: '',
  currentChapter: 'hero',
};

// ─── Helper Functions ────────────────────────────────────────────────────
export function getColorForPart(colorwayId: string, partId: string): string {
  const colorway = SIGNATURE_COLORWAYS.find(c => c.id === colorwayId);
  if (!colorway) return '#FFFFFF';
  return colorway.colors[partId] ?? '#FFFFFF';
}

export function getMaterialForPart(partId: string, colorwayId?: string): MaterialPreset {
  const part = PARTS.find(p => p.id === partId);
  if (!part) return MATERIAL_PRESETS.matte;
  const materialKey = part.defaultMaterial;
  return MATERIAL_PRESETS[materialKey] ?? MATERIAL_PRESETS.matte;
}

export function getAllowedMaterials(partId: string): MaterialPreset[] {
  const part = PARTS.find(p => p.id === partId);
  if (!part) return [MATERIAL_PRESETS.matte];
  return part.allowedMaterials.map(key => MATERIAL_PRESETS[key]).filter(Boolean);
}

export function getExplodeVector(partId: string): [number, number, number] {
  return EXPLODE_VECTORS[partId] ?? [0, 0, 0];
}