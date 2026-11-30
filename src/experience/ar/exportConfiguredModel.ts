import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { buildProcedural } from '../assets/procedural';
import { UNIT_IN_METERS } from '../core/contract';
import type { ExperienceDescriptor, VisualState } from '../core/types';
import { applyAnimatedVisual, createAnimatedVisual, indexRig } from '../configuration/applyVisualState';
import { cloneWithMaterials } from '../quality/optimizeForProfile';

async function loadBase(descriptor: ExperienceDescriptor): Promise<THREE.Object3D> {
  if (descriptor.modelUrl) {
    try {
      const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(descriptor.modelUrl);
      return cloneWithMaterials(gltf.scene);
    } catch {
      /* fall through to procedural */
    }
  }
  return buildProcedural(descriptor.kind, descriptor.base);
}

/**
 * Bake the customer's configuration (ice, milk, size…) into a GLB in
 * real-world metres, so AR shows exactly what they're about to order.
 */
export async function exportConfiguredModel(descriptor: ExperienceDescriptor, state: VisualState): Promise<Blob> {
  const root = await loadBase(descriptor);
  const rig = indexRig(root);
  applyAnimatedVisual(rig, createAnimatedVisual(state, rig.ice.length));
  // Drop hidden nodes so Quick Look / WebXR don't render them.
  const hidden: THREE.Object3D[] = [];
  root.traverse((o) => !o.visible && hidden.push(o));
  hidden.forEach((o) => o.removeFromParent());

  const scene = new THREE.Scene();
  const holder = new THREE.Group();
  holder.scale.setScalar(UNIT_IN_METERS * state.scale);
  root.scale.setScalar(1);
  holder.add(root);
  scene.add(holder);
  const result = await new GLTFExporter().parseAsync(scene, { binary: true });
  return new Blob([result as ArrayBuffer], { type: 'model/gltf-binary' });
}
