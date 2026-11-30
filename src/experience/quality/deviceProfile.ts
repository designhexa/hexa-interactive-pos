/**
 * Device capability profile. Mid-range phones (4–6 GB, 8 cores, DPR 2.6+)
 * are the design target: they get DPR ≤ 1.5, no transmission glass and a
 * single-pass contact shadow.
 */
export type QualityTier = 'low' | 'mid' | 'high';

export interface QualityProfile {
  tier: QualityTier;
  dpr: [number, number];
  antialias: boolean;
  /** Physically-based refraction for glass/ice (expensive extra pass). */
  transmission: boolean;
  /** Contact shadow re-render frames: 1 = bake once per model. */
  shadowFrames: number;
  envResolution: number;
  reducedMotion: boolean;
}

type NavigatorExt = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

export function detectQualityTier(): QualityTier {
  if (typeof navigator === 'undefined') return 'mid';
  const nav = navigator as NavigatorExt;
  const mem = nav.deviceMemory ?? 4;
  const cores = nav.hardwareConcurrency ?? 4;
  const coarse = globalThis.matchMedia?.('(pointer: coarse)').matches ?? false;
  if (nav.connection?.saveData || mem <= 2 || cores <= 2) return 'low';
  if (!coarse && cores >= 8 && mem >= 8) return 'high';
  return 'mid';
}

export function prefersReducedMotion() {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function qualityProfile(tier: QualityTier = detectQualityTier()): QualityProfile {
  const reducedMotion = prefersReducedMotion();
  switch (tier) {
    case 'low':
      return { tier, dpr: [1, 1], antialias: false, transmission: false, shadowFrames: 1, envResolution: 64, reducedMotion };
    case 'high':
      return { tier, dpr: [1, 2], antialias: true, transmission: true, shadowFrames: 1, envResolution: 256, reducedMotion };
    default:
      return { tier, dpr: [1, 1.5], antialias: true, transmission: false, shadowFrames: 1, envResolution: 128, reducedMotion };
  }
}

let webglCache: boolean | undefined;
export function hasWebGL(): boolean {
  if (webglCache !== undefined) return webglCache;
  try {
    const c = document.createElement('canvas');
    webglCache = !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    webglCache = false;
  }
  return webglCache;
}
