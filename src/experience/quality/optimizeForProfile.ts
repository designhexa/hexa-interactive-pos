import * as THREE from 'three';
import type { QualityProfile } from './deviceProfile';

/**
 * Runtime material downgrade for weaker GPUs. A GLB authored with
 * KHR_materials_transmission is converted to cheap alpha-blended glass.
 */
export function optimizeForProfile(root: THREE.Object3D, profile: QualityProfile) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mat = mesh.material as THREE.MeshPhysicalMaterial;
    if (!mat || Array.isArray(mat)) return;
    if (!profile.transmission && mat.transmission > 0) {
      const isIce = mat.name === 'M_Ice';
      mat.transmission = 0;
      mat.transparent = true;
      mat.opacity = isIce ? 0.72 : 0.2;
      mat.depthWrite = false;
      mat.roughness = Math.min(mat.roughness, 0.1);
      mesh.castShadow = false;
    }
    if (profile.tier === 'low') {
      mat.clearcoat = 0;
      mesh.castShadow = false;
    }
  });
}

/** Deep clone that also clones materials, so per-instance colours don't leak between views. */
export function cloneWithMaterials<T extends THREE.Object3D>(src: T): T {
  const copy = src.clone(true) as T;
  const cache = new Map<string, THREE.Material>();
  copy.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && mesh.material && !Array.isArray(mesh.material)) {
      const m = mesh.material;
      // Shared materials stay shared (e.g. all drizzle streaks) so one colour write updates them all.
      if (!cache.has(m.uuid)) cache.set(m.uuid, m.clone());
      mesh.material = cache.get(m.uuid)!;
    }
  });
  return copy;
}

export function disposeObject(root: THREE.Object3D) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m) => m?.dispose());
  });
}
