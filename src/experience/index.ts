/**
 * HEXA Experience Engine — public API.
 *
 *   core/           contracts: descriptors, visual state, GLB node contract
 *   assets/         registry + procedural builders (runtime fallback & GLB bake)
 *   configuration/  pure selection → visual mapping, rig indexing/apply
 *   animation/      configurator easing, fly-to-cart choreography
 *   viewer/         React Three Fiber stage (lazy-loaded chunk)
 *   quality/        device tiering, material downgrade, disposal
 *   ar/             capability detection, configured-GLB export, AR dialog
 *   art/            2D SVG output for lists & fallbacks
 *
 * Business code imports from here only; it never touches Three.js directly.
 */
import { lazy } from 'react';

export type { ChosenOption, ExperienceDescriptor, VisualState, AssetKind } from './core/types';
export { NODE, MATERIAL } from './core/contract';
export { EXPERIENCES, getExperience } from './assets/registry';
export { resolveVisualState } from './configuration/resolveVisualState';
export { ProductArt } from './art/ProductArt';
export { FlyToCartLayer, useFlyStore, useCartPulse, cartTargetRef } from './animation/flyToCart';
export { hasWebGL, qualityProfile } from './quality/deviceProfile';

/** Lazy chunks: Three.js/R3F and model-viewer are never in the first paint. */
export const ProductStage = lazy(() => import('./viewer/ProductStage'));
export const ARDialog = lazy(() => import('./ar/ARDialog'));
export const preloadStage = () => import('./viewer/ProductStage');
