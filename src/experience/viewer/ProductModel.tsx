import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Component, useEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { buildProcedural } from '../assets/procedural';
import { NODE } from '../core/contract';
import type { ExperienceDescriptor, VisualState } from '../core/types';
import { indexRig } from '../configuration/applyVisualState';
import { useVisualAnimator } from '../animation/useVisualAnimator';
import { cloneWithMaterials, disposeObject, optimizeForProfile } from '../quality/optimizeForProfile';
import type { QualityProfile } from '../quality/deviceProfile';

interface ModelProps {
  descriptor: ExperienceDescriptor;
  state: VisualState;
  profile: QualityProfile;
  onSource?: (source: 'glb' | 'procedural') => void;
}

const EXPECTED: Record<ExperienceDescriptor['kind'], string[]> = {
  'iced-cup': [NODE.glass, NODE.liquidTop, NODE.liquidBase, NODE.ice(0)],
  'hot-mug': [NODE.vessel, NODE.liquidTop, NODE.foam],
  croissant: [NODE.pastry],
  'pain-au-chocolat': [NODE.pastry, NODE.chocolate],
};

/** Shared: index the rig, run the configurator animation and the entrance. */
function Rigged({ root, descriptor, state, profile }: { root: THREE.Object3D } & ModelProps) {
  const rig = useMemo(() => indexRig(root, EXPECTED[descriptor.kind]), [root, descriptor.kind]);
  const entrance = useRef<THREE.Group>(null);
  const t = useRef(0);

  useEffect(() => {
    if (import.meta.env.DEV && rig.missing.length)
      console.warn(`[experience] ${descriptor.id}: asset is missing contract nodes`, rig.missing);
    t.current = profile.reducedMotion ? 1 : 0;
  }, [rig, descriptor.id, profile.reducedMotion]);

  useVisualAnimator(rig, state, profile.reducedMotion);

  useFrame((_, dt) => {
    const g = entrance.current;
    if (!g || t.current >= 1) return;
    t.current = Math.min(1, t.current + dt * 1.6);
    const e = 1 - Math.pow(1 - t.current, 3); // easeOutCubic
    g.scale.setScalar(0.78 + 0.22 * e);
    g.rotation.y = -0.9 * (1 - e);
    g.position.y = -0.25 * (1 - e);
  });

  return (
    <group ref={entrance}>
      <primitive object={root} />
    </group>
  );
}

function GLBModel(props: ModelProps & { url: string }) {
  const gltf = useGLTF(props.url);
  const root = useMemo(() => {
    const r = cloneWithMaterials(gltf.scene);
    optimizeForProfile(r, props.profile);
    return r;
  }, [gltf, props.profile]);
  useEffect(() => {
    props.onSource?.('glb');
    return () => disposeObject(root);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [root]);
  return <Rigged root={root} {...props} />;
}

function ProceduralModel(props: ModelProps) {
  const { descriptor, profile } = props;
  const root = useMemo(() => {
    const r = buildProcedural(descriptor.kind, descriptor.base);
    optimizeForProfile(r, profile);
    return r;
  }, [descriptor, profile]);
  useEffect(() => {
    props.onSource?.('procedural');
    return () => {
      root.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      disposeObject(root);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [root]);
  return <Rigged root={root} {...props} />;
}

class AssetBoundary extends Component<{ fallback: ReactNode; children: ReactNode; resetKey: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('[experience] GLB failed, using procedural fallback:', error);
  }
  componentDidUpdate(prev: { resetKey: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false });
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** GLB first; on any load/parse error fall back to the procedural model. */
export function ProductModel(props: ModelProps) {
  const url = props.descriptor.modelUrl;
  if (!url) return <ProceduralModel {...props} />;
  return (
    <AssetBoundary resetKey={props.descriptor.id} fallback={<ProceduralModel {...props} />}>
      <GLBModel {...props} url={url} />
    </AssetBoundary>
  );
}
