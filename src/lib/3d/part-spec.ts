export const PART_NAMES = [
  'upper',
  'sole',
  'midsole',
  'midsole_rim',
  'laces',
  'eyelets',
  'heel_medial',
  'heel_lateral',
  'accent',
] as const;

export type PartName = (typeof PART_NAMES)[number];

export const EXPLODE_VECTORS: Record<PartName, [number, number, number]> = {
  upper: [0, 0.18, 0],
  sole: [0, -0.12, 0],
  midsole: [0, 0.04, -0.06],
  midsole_rim: [0, 0.06, -0.04],
  laces: [0, 0.10, 0.04],
  eyelets: [0, 0.10, 0.04],
  heel_medial: [-0.08, 0.02, 0.06],
  heel_lateral: [0.08, 0.02, 0.06],
  accent: [0, 0.15, 0],
};

export const PART_DISPLAY_NAMES: Record<PartName, string> = {
  upper: 'Upper',
  sole: 'Outsole',
  midsole: 'Midsole',
  midsole_rim: 'Midsole Rim',
  laces: 'Laces',
  eyelets: 'Eyelets',
  heel_medial: 'Heel (Medial)',
  heel_lateral: 'Heel (Lateral)',
  accent: 'Accent Threads',
};

export const PART_HOTSPOT_OFFSETS: Record<PartName, [number, number, number]> = {
  upper: [0, 0.08, 0.02],
  sole: [0, -0.06, 0],
  midsole: [0, 0.02, -0.03],
  midsole_rim: [0, 0.03, -0.02],
  laces: [0, 0.05, 0.02],
  eyelets: [0.02, 0.06, 0.02],
  heel_medial: [-0.04, 0.01, 0.03],
  heel_lateral: [0.04, 0.01, 0.03],
  accent: [0, 0.12, 0],
};

export const PART_TECH_SPECS: Record<PartName, { label: string; value: string }[]> = {
  upper: [
    { label: 'Material', value: 'Engineered Polyester Knit' },
    { label: 'Construction', value: 'Seamless 3D Knit' },
    { label: 'Density Range', value: '90–180 needles/cm²' },
    { label: 'Weight', value: '42g (M US9)' },
  ],
  sole: [
    { label: 'Material', value: 'Carbon-loaded TPU' },
    { label: 'Pods', value: '7 Independent Segments' },
    { label: 'Lug Depth', value: '4.2mm' },
    { label: 'Micro-groove Angle', value: '47°' },
  ],
  midsole: [
    { label: 'Material', value: 'Supercritical PEBA' },
    { label: 'Shore Hardness', value: '35A (Carrier)' },
    { label: 'Stack Height', value: '32mm / 24mm (8mm Drop)' },
    { label: 'Energy Return', value: '87%' },
  ],
  midsole_rim: [
    { label: 'Material', value: 'TPU Skin' },
    { label: 'Shore Hardness', value: '55A' },
    { label: 'Function', value: 'Lateral Containment' },
  ],
  laces: [
    { label: 'Material', value: 'Recycled Polyester Flat' },
    { label: 'Width', value: '6mm' },
    { label: 'Construction', value: 'Woven, No-tip' },
  ],
  eyelets: [
    { label: 'Material', value: 'Anodized Aluminum' },
    { label: 'Count', value: '10 (5 per side)' },
    { label: 'Finish', value: 'Brushed' },
  ],
  heel_medial: [
    { label: 'Material', value: 'T700 Carbon Fiber' },
    { label: 'Weight', value: '9g (per wing)' },
    { label: 'Construction', value: 'Molded Cradle' },
  ],
  heel_lateral: [
    { label: 'Material', value: 'T700 Carbon Fiber' },
    { label: 'Weight', value: '9g (per wing)' },
    { label: 'Construction', value: 'Molded Cradle' },
  ],
  accent: [
    { label: 'Material', value: 'TPU Filament' },
    { label: 'Diameter', value: '0.8mm' },
    { label: 'Tensile Strength', value: '420 MPa' },
    { label: 'Feature', value: 'Subsurface Glow' },
  ],
};