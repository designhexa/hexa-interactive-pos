import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { VisualState } from '../core/types';
import { applyAnimatedVisual, createAnimatedVisual, type AnimatedVisual, type RigIndex } from '../configuration/applyVisualState';

const { damp } = THREE.MathUtils;
const target = new THREE.Color();

/**
 * Animation layer: eases the rig from its current look to `state` whenever
 * the customer changes an option. Ice cubes drop in one after another.
 * With reduced motion the new state is applied instantly.
 */
export function useVisualAnimator(rig: RigIndex | null, state: VisualState, reducedMotion: boolean) {
  const live = useRef<AnimatedVisual | null>(null);
  const invalidateOnce = useRef(true);

  useEffect(() => {
    if (!rig) return;
    live.current = createAnimatedVisual(state, rig.ice.length);
    applyAnimatedVisual(rig, live.current);
    // Only on rig change: later state changes animate.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rig]);

  useEffect(() => {
    invalidateOnce.current = true;
  }, [state]);

  useFrame((_, rawDt) => {
    const v = live.current;
    if (!rig || !v) return;
    const dt = reducedMotion ? 10 : Math.min(rawDt, 0.05);
    const k = 1 - Math.exp(-7 * dt);
    v.topColor.lerp(target.set(state.topColor), k);
    v.baseColor.lerp(target.set(state.baseColor), k);
    v.accentColor.lerp(target.set(state.accentColor), k);
    v.accent = damp(v.accent, state.accentVisible ? 1 : 0, 5, dt);
    v.scale = damp(v.scale, state.scale, 8, dt);
    v.topDepth = damp(v.topDepth, state.topDepth, 6, dt);
    v.warmth = damp(v.warmth, state.warmth, 4, dt);
    v.ice = v.ice.map((s, i) => {
      const want = i < state.iceCount ? 1 : 0;
      // Stagger: higher cubes wait a little so they appear to drop in sequence.
      const lag = want ? Math.max(0, i - (state.iceCount - 3)) * 0.04 : 0;
      return damp(s, want, Math.max(2, 11 - lag * 60), dt);
    });
    applyAnimatedVisual(rig, v);
  });
}
