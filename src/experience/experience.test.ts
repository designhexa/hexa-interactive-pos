import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { MODIFIER_GROUPS, PRODUCTS } from '@/data/catalog';
import { resolveSelections } from '@/domain/pricing';
import { EXPERIENCES, getExperience } from './assets/registry';
import { buildProcedural } from './assets/procedural';
import { applyAnimatedVisual, createAnimatedVisual, indexRig } from './configuration/applyVisualState';
import { resolveVisualState } from './configuration/resolveVisualState';
import { MATERIAL, NODE } from './core/contract';

describe('registry', () => {
  it('every product has an experience', () => {
    for (const p of PRODUCTS) expect(() => getExperience(p.experienceId)).not.toThrow();
  });
});

describe('resolveVisualState', () => {
  const d = getExperience('iced-caramel-macchiato');
  it('maps business options to visuals', () => {
    const p = PRODUCTS[0];
    const s = resolveVisualState(d, resolveSelections(p, MODIFIER_GROUPS, { ice: 'less', size: 'large', milk: 'oat' }));
    expect(s.iceCount).toBe(3);
    expect(s.scale).toBe(1.12);
    expect(s.baseColor).toBe('#e6d6b8');
  });
  it('ignores options without bindings (sugar) and unknown groups', () => {
    const s = resolveVisualState(d, [{ groupId: 'sugar', optionId: 'none' }, { groupId: 'legacy', optionId: 'legacy' }]);
    expect(s).toEqual(d.base);
  });
});

describe('procedural assets honour the GLB contract', () => {
  it.each(Object.values(EXPERIENCES))('$id', (d) => {
    const root = buildProcedural(d.kind, d.base);
    const rig = indexRig(root);
    if (d.kind === 'iced-cup') {
      expect(rig.ice).toHaveLength(10);
      expect(root.getObjectByName(NODE.glass)).toBeTruthy();
      expect(rig.materials[MATERIAL.liquidTop]).toBeTruthy();
    }
    const v = createAnimatedVisual({ ...d.base, iceCount: 2, scale: 1.1, topDepth: 1.5 }, rig.ice.length);
    applyAnimatedVisual(rig, v);
    expect(root.scale.x).toBeCloseTo(1.1);
    if (d.kind === 'iced-cup') {
      expect(rig.ice.filter((i) => i.visible)).toHaveLength(2);
      expect(rig.liquidTop!.scale.y).toBeCloseTo(1.5);
      expect((rig.materials[MATERIAL.liquidTop] as THREE.MeshStandardMaterial).color.getHexString()).toBe(new THREE.Color(d.base.topColor).getHexString());
    }
  });
});
