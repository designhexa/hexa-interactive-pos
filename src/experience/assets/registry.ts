import type { ExperienceDescriptor, VisualBindings, VisualState } from '../core/types';

/**
 * Experience registry: one descriptor per sellable look. Phase 3 moves this
 * into the 3D Asset Manager (uploaded GLB + bindings edited in admin).
 */

const MODEL_BASE = `${import.meta.env?.BASE_URL ?? '/'}models/`;

const iced = (over: Partial<VisualState>): VisualState => ({
  topColor: '#4a2c17',
  baseColor: '#efe3cf',
  accentColor: '#c98a2e',
  accentVisible: false,
  iceCount: 7,
  scale: 1,
  topDepth: 1,
  warmth: 0,
  steam: false,
  ...over,
});

const icedBindings = (extra: VisualBindings = {}): VisualBindings => ({
  'ice:normal': { iceCount: 7 },
  'ice:less': { iceCount: 3 },
  'ice:none': { iceCount: 0 },
  'size:large': { scale: 1.12 },
  'shot:double': { topDepth: 1.7 },
  'milk:oat': { baseColor: '#e6d6b8' },
  ...extra,
});

const pastryBindings: VisualBindings = { 'warm:warm': { warmth: 1, steam: true } };

const icedStage = { distance: 9.4, polar: 1.22, target: [0, 1.3, 0] as [number, number, number] };
const pastryStage = { distance: 7.8, polar: 0.98, target: [0, 0.3, 0] as [number, number, number] };

const glb = (id: string) => `${MODEL_BASE}${id}.glb`;

export const EXPERIENCES: Record<string, ExperienceDescriptor> = {
  'iced-caramel-macchiato': {
    id: 'iced-caramel-macchiato',
    kind: 'iced-cup',
    modelUrl: glb('iced-caramel-macchiato'),
    assetQuality: 'procedural-placeholder',
    base: iced({ topColor: '#5a3418', accentVisible: true, accentColor: '#c98a2e' }),
    bindings: icedBindings(),
    stage: icedStage,
    alt: 'Gelas kaca tinggi berisi susu putih di bawah, lapisan espresso di atas, es batu dan lelehan caramel di dinding gelas.',
  },
  'iced-matcha-latte': {
    id: 'iced-matcha-latte',
    kind: 'iced-cup',
    modelUrl: glb('iced-matcha-latte'),
    assetQuality: 'procedural-placeholder',
    base: iced({ topColor: '#7f9a4a', baseColor: '#f1efdf' }),
    bindings: icedBindings({ 'milk:oat': { baseColor: '#e8dcbf' } }),
    stage: icedStage,
    alt: 'Gelas kaca berisi susu dengan lapisan matcha hijau di atas dan es batu.',
  },
  'iced-chocolate': {
    id: 'iced-chocolate',
    kind: 'iced-cup',
    modelUrl: glb('iced-chocolate'),
    assetQuality: 'procedural-placeholder',
    base: iced({ topColor: '#5b3523', baseColor: '#7d5038', accentVisible: true, accentColor: '#32190d' }),
    bindings: icedBindings({ 'milk:oat': { baseColor: '#8a6146' }, 'shot:double': {} }),
    stage: icedStage,
    alt: 'Gelas kaca berisi minuman cokelat susu dengan es batu dan lelehan dark chocolate.',
  },
  'iced-americano': {
    id: 'iced-americano',
    kind: 'iced-cup',
    modelUrl: glb('iced-americano'),
    assetQuality: 'procedural-placeholder',
    base: iced({ topColor: '#2a170c', baseColor: '#3a2213' }),
    bindings: icedBindings({ 'shot:double': { topColor: '#1d0f07', baseColor: '#2a170c' } }),
    stage: icedStage,
    alt: 'Gelas kaca berisi kopi hitam bening dengan es batu.',
  },
  'es-kopi-susu-aren': {
    id: 'es-kopi-susu-aren',
    kind: 'iced-cup',
    modelUrl: glb('es-kopi-susu-aren'),
    assetQuality: 'procedural-placeholder',
    base: iced({ topColor: '#7a4f2c', baseColor: '#e2cba6', accentVisible: true, accentColor: '#6e3f17' }),
    bindings: icedBindings({ 'sugar:none': { accentVisible: false }, 'milk:oat': { baseColor: '#dcc69e' } }),
    stage: icedStage,
    alt: 'Gelas kaca berisi kopi susu cokelat muda dengan gula aren di dinding gelas dan es batu.',
  },
  'hot-cappuccino': {
    id: 'hot-cappuccino',
    kind: 'hot-mug',
    modelUrl: glb('hot-cappuccino'),
    assetQuality: 'procedural-placeholder',
    base: {
      topColor: '#8a5a33',
      baseColor: '#f7efe2',
      accentColor: '#f7f3ec',
      accentVisible: true,
      iceCount: 0,
      scale: 1,
      topDepth: 1,
      warmth: 0,
      steam: true,
    },
    bindings: {
      'size:large': { scale: 1.12 },
      'shot:double': { topColor: '#6c4122' },
      'milk:oat': { baseColor: '#efe1c8' },
    },
    stage: { distance: 7.0, polar: 0.98, target: [0, 0.5, 0] },
    alt: 'Cangkir keramik krem di atas tatakan, berisi cappuccino dengan latte art berbentuk hati dan uap hangat.',
  },
  'butter-croissant': {
    id: 'butter-croissant',
    kind: 'croissant',
    modelUrl: glb('butter-croissant'),
    assetQuality: 'procedural-placeholder',
    base: {
      topColor: '#c98b3b',
      baseColor: '#8a5320',
      accentColor: '#f2e6d3',
      accentVisible: false,
      iceCount: 0,
      scale: 1,
      topDepth: 1,
      warmth: 0,
      steam: false,
    },
    bindings: pastryBindings,
    stage: pastryStage,
    alt: 'Croissant butter berwarna keemasan dengan lapisan renyah di atas piring keramik.',
  },
  'pain-au-chocolat': {
    id: 'pain-au-chocolat',
    kind: 'pain-au-chocolat',
    modelUrl: glb('pain-au-chocolat'),
    assetQuality: 'procedural-placeholder',
    base: {
      topColor: '#c07d36',
      baseColor: '#3b2416',
      accentColor: '#f2e6d3',
      accentVisible: false,
      iceCount: 0,
      scale: 1,
      topDepth: 1,
      warmth: 0,
      steam: false,
    },
    bindings: pastryBindings,
    stage: pastryStage,
    alt: 'Pain au chocolat persegi berlapis dengan batang cokelat terlihat di kedua ujungnya, di atas piring keramik.',
  },
};

export function getExperience(id: string): ExperienceDescriptor {
  const d = EXPERIENCES[id];
  if (!d) throw new Error(`No experience registered for "${id}"`);
  return d;
}
