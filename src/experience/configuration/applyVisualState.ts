import * as THREE from 'three';
import { MATERIAL, NODE } from '../core/contract';

import type { VisualState } from '../core/types';

/**
 * Index of the nodes/materials the configurator drives, built once per
 * loaded model (GLB or procedural). Lookups by name every frame are avoided.
 */
export interface RigIndex {
  root: THREE.Object3D;
  ice: THREE.Object3D[];
  iceBaseScale: THREE.Vector3[];
  liquidTop?: THREE.Object3D;
  liquidTopBaseY: number;
  drizzle?: THREE.Object3D;
  foam?: THREE.Object3D;
  materials: Partial<Record<string, THREE.MeshStandardMaterial>>;
  /** Contract nodes the asset is missing — surfaced in dev tools / asset QA. */
  missing: string[];
}

export function indexRig(root: THREE.Object3D, expect: string[] = []): RigIndex {
  const ice: THREE.Object3D[] = [];
  const materials: RigIndex['materials'] = {};
  root.traverse((o) => {
    if (/^Ice_\d+$/.test(o.name)) ice.push(o);
    const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    if (m && !Array.isArray(m) && m.name) materials[m.name] = m;
  });
  ice.sort((a, b) => parseInt(a.name.slice(4)) - parseInt(b.name.slice(4)));
  const find = (n: string) => root.getObjectByName(n) ?? undefined;
  return {
    root,
    ice,
    iceBaseScale: ice.map((o) => o.scale.clone()),
    liquidTop: find(NODE.liquidTop),
    liquidTopBaseY: find(NODE.liquidTop)?.scale.y ?? 1,
    drizzle: find(NODE.drizzle),
    foam: find(NODE.foam),
    materials,
    missing: expect.filter((n) => !find(n)),
  };
}

const tmpA = new THREE.Color();
const tmpB = new THREE.Color();

/** Live, interpolated values the animator writes each frame. */
export interface AnimatedVisual {
  topColor: THREE.Color;
  baseColor: THREE.Color;
  accentColor: THREE.Color;
  accent: number; // 0..1 visibility (scales in)
  ice: number[]; // 0..1 per cube
  scale: number;
  topDepth: number;
  warmth: number;
}

export function createAnimatedVisual(s: VisualState, iceSlots: number): AnimatedVisual {
  return {
    topColor: new THREE.Color(s.topColor),
    baseColor: new THREE.Color(s.baseColor),
    accentColor: new THREE.Color(s.accentColor),
    accent: s.accentVisible ? 1 : 0,
    ice: Array.from({ length: iceSlots }, (_, i) => (i < s.iceCount ? 1 : 0)),
    scale: s.scale,
    topDepth: s.topDepth,
    warmth: s.warmth,
  };
}

/** Write the interpolated visual onto the rig. Tolerates missing nodes. */
export function applyAnimatedVisual(rig: RigIndex, v: AnimatedVisual) {
  const { materials: m } = rig;
  rig.root.scale.setScalar(v.scale);

  m[MATERIAL.liquidTop]?.color.copy(v.topColor);
  m[MATERIAL.liquidBase]?.color.copy(v.baseColor);
  // base→top gradient: A is mostly base, B mostly top, Mid sits in between
  m[MATERIAL.liquidMidA]?.color.copy(tmpA.copy(v.baseColor).lerp(tmpB.copy(v.topColor), 0.28));
  m[MATERIAL.liquidMid]?.color.copy(tmpA.copy(v.baseColor).lerp(tmpB.copy(v.topColor), 0.5));
  m[MATERIAL.liquidMidB]?.color.copy(tmpA.copy(v.baseColor).lerp(tmpB.copy(v.topColor), 0.74));
  m[MATERIAL.accent]?.color.copy(v.accentColor);
  m[MATERIAL.foam]?.color.copy(v.accentColor);
  m[MATERIAL.crust]?.color.copy(v.topColor);
  m[MATERIAL.chocolate]?.color.copy(v.baseColor);

  const crust = m[MATERIAL.crust];
  if (crust) {
    crust.emissive.set('#ff7a2a');
    crust.emissiveIntensity = v.warmth * 0.22;
  }

  if (rig.liquidTop) rig.liquidTop.scale.y = rig.liquidTopBaseY * v.topDepth;

  if (rig.drizzle) {
    rig.drizzle.visible = v.accent > 0.01;
    rig.drizzle.scale.set(1, Math.max(0.001, v.accent), 1);
    rig.drizzle.position.y = (1 - v.accent) * 2.3; // retracts upward toward the rim
  }
  if (rig.foam) rig.foam.visible = v.accent > 0.01;

  rig.ice.forEach((cube, i) => {
    const k = v.ice[i] ?? 0;
    cube.visible = k > 0.01;
    cube.scale.copy(rig.iceBaseScale[i]).multiplyScalar(Math.max(0.001, k));
  });
}
