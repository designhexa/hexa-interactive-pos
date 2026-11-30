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
  liquidTop: 'M_Liquid_Top',
  ice: 'M_Ice',
  accent: 'M_Accent',
  foam: 'M_Foam',
  crust: 'M_Crust',
  chocolate: 'M_Chocolate',
} as const;

export const MAX_ICE = 10;

/** Model units: 1 unit = 5 cm. Used to scale AR placement to real size. */
export const UNIT_IN_METERS = 0.05;
