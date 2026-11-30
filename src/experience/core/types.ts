/* ===========================================================================
   HEXA Experience Engine — core contracts
   ---------------------------------------------------------------------------
   The engine knows nothing about prices, carts or orders. It receives:
     • an ExperienceDescriptor   (which asset, how to stage it, visual bindings)
     • a list of chosen options  ({groupId, optionId}) from the business layer
   and produces a 3D stage, 2D art, animations and AR hand-off from them.
=========================================================================== */

export type AssetKind = 'iced-cup' | 'hot-mug' | 'croissant' | 'pain-au-chocolat';

/** Visual parameters every asset kind understands (unused ones are ignored). */
export interface VisualState {
  /** Primary liquid / crema / crust colour. */
  topColor: string;
  /** Lower liquid layer (milk), foam (hot drinks) or chocolate (pastry). */
  baseColor: string;
  /** Drizzle / syrup / latte-art colour. */
  accentColor: string;
  accentVisible: boolean;
  /** 0–10 ice cubes. */
  iceCount: number;
  /** Uniform scale, e.g. Large size. */
  scale: number;
  /** Thickness multiplier of the espresso/top layer (double shot). */
  topDepth: number;
  /** 0–1 warm glow for heated pastry. */
  warmth: number;
  steam: boolean;
}

export type VisualPatch = Partial<VisualState>;

/** `${groupId}:${optionId}` → patch, applied in modifier order. */
export type VisualBindings = Record<string, VisualPatch>;

export interface StagePreset {
  /** Camera distance from target at rest. */
  distance: number;
  /** Polar angle in radians (0 = top-down). */
  polar: number;
  target: [number, number, number];
}

export interface ExperienceDescriptor {
  id: string;
  kind: AssetKind;
  /** Production GLB/GLTF. Missing or failing → procedural fallback of `kind`. */
  modelUrl?: string;
  /** Optional pre-built USDZ for iOS Quick Look (otherwise generated on device). */
  iosModelUrl?: string;
  /** Asset provenance shown in UI — keeps simulated content honest. */
  assetQuality: 'procedural-placeholder' | 'photoreal';
  base: VisualState;
  bindings: VisualBindings;
  stage: StagePreset;
  /** Accessible text alternative for the 3D view. */
  alt: string;
}

export interface ChosenOption {
  groupId: string;
  optionId: string;
}
