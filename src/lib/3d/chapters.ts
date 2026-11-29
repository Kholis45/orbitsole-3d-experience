export interface Chapter {
  id: number;
  title: string;
  subtitle: string;
  copy: string;
  hotspotParts: string[];
}

export const CHAPTERS: Chapter[] = [
  {
    id: 0,
    title: 'Weightless Engineering',
    subtitle: 'Gravity is a suggestion. We chose orbit.',
    copy: 'The Orbitsole Aether doesn\'t sit on the ground. It hovers above it — suspended by tensioned filaments, cradled by dual-density foam, propelled by a midsole that returns 87% of every joule you invest. No stacked foam. No hidden plates. Just orbital mechanics applied to human locomotion.',
    hotspotParts: ['upper', 'accent', 'midsole'],
  },
  {
    id: 1,
    title: 'Breathable Knit Architecture',
    subtitle: 'One piece. Zero pressure points. Infinite adaptation.',
    copy: 'The upper is a single seamless knit — engineered at the fiber level. Density gradients map precisely to foot anatomy: 180 needles/cm² at the heel lock for security, 90 at the forefoot for splay. Structural TPU filaments (0.8mm diameter, 420MPa tensile) integrate directly into the knit during 3D knitting. No glue. No stitching. The threads are the structure.',
    hotspotParts: ['upper', 'eyelets', 'laces', 'accent'],
  },
  {
    id: 2,
    title: 'Midsole Cushioning & Energy Return',
    subtitle: 'Two foams. One piston. 87% return.',
    copy: 'The carrier foam (supercritical PEBA, 35A) absorbs impact. The rim (TPU skin, 55A) stores it. Between them: a carbon-fiber piston — invisible, internal — that compresses and rebounds with each stride. Stack height: 32mm heel / 24mm forefoot. Drop: 8mm. Weight: 218g (M US9).',
    hotspotParts: ['midsole', 'midsole_rim', 'accent'],
  },
  {
    id: 3,
    title: 'Outsole Traction & Modular Heel Lock',
    subtitle: 'Seven pods. One contact philosophy.',
    copy: 'The outsole isn\'t a slab. It\'s 7 independent traction pods — 3 forefoot, 4 heel — each with directional micro-grooves cut at 47° for multi-surface grip. Gaps between pods evacuate debris. Pods replace individually. The heel lock: external carbon cradle. Visible. Adjustable. Two wings embrace the Achilles, anchored by the same filaments that tension the upper. Lockdown without constriction.',
    hotspotParts: ['sole', 'heel_medial', 'heel_lateral', 'accent'],
  },
];

export const HOTSPOT_SPECS: Record<string, { label: string; value: string }[]> = {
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