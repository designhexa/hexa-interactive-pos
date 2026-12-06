import type { AssetKind } from './types';

/**
 * GLB NODE CONTRACT
 * Any production model (Blender, photogrammetry, agency) must name its nodes
 * and materials like this so the configurator can drive it. Missing nodes are
 * tolerated: that visual option simply has no 3D effect.
 */
export const NODE = {
  root: 'Product',
  glass: 'Glass',
  liquidBase: 'Liquid_Base',
  liquidMid: 'Liquid_Mid',
  liquidTop: 'Liquid_Top',
  ice: (i: number) => `Ice_${i}`,
  icePrefix: 'Ice_',
  straw: 'Straw',
  drizzle: 'Drizzle',
  vessel: 'Vessel',
  foam: 'Foam',
  pastry: 'Pastry',
  chocolate: 'Chocolate',
  plate: 'Plate',
} as const;

export const MATERIAL = {
  glass: 'M_Glass',
  liquidBase: 'M_Liquid_Base',
  liquidMid: 'M_Liquid_Mid',
  /** Optional extra gradient slices (lerped 25 % / 75 % base→top). */
  liquidMidA: 'M_Liquid_Mid_A',
  liquidMidB: 'M_Liquid_Mid_B',
  liquidTop: 'M_Liquid_Top',
  ice: 'M_Ice',
  accent: 'M_Accent',
  foam: 'M_Foam',
  crust: 'M_Crust',
  chocolate: 'M_Chocolate',
} as const;

/** Nodes the configurator needs per asset kind. Missing ones are tolerated at runtime but fail QA. */
export const REQUIRED_NODES: Record<AssetKind, string[]> = {
  'iced-cup': [NODE.glass, NODE.liquidBase, NODE.liquidTop, NODE.ice(0)],
  'hot-mug': [NODE.vessel, NODE.liquidTop, NODE.foam],
  croissant: [NODE.pastry],
  'pain-au-chocolat': [NODE.pastry, NODE.chocolate],
};

/** Materials whose colour the configurator drives, per kind (advisory in QA). */
export const DRIVEN_MATERIALS: Record<AssetKind, string[]> = {
  'iced-cup': [MATERIAL.liquidBase, MATERIAL.liquidTop, MATERIAL.ice],
  'hot-mug': [MATERIAL.liquidTop, MATERIAL.liquidBase, MATERIAL.foam],
  croissant: [MATERIAL.crust],
  'pain-au-chocolat': [MATERIAL.crust, MATERIAL.chocolate],
};

export const MAX_ICE = 10;

/** Asset budget for mid-range phones (checked by `npm run assets:validate`). */
export const BUDGET = { maxBytes: 1_500_000, maxTriangles: 60_000, maxTextureSize: 2048 } as const;

/** Model units: 1 unit = 5 cm. Used to scale AR placement to real size. */
export const UNIT_IN_METERS = 0.05;
