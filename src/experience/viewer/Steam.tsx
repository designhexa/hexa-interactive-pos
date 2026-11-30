import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

/** Soft radial alpha texture generated in memory (no image request). */
function puffTexture() {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - size / 2, y - size / 2) / (size / 2);
      const a = Math.max(0, 1 - d) ** 2;
      const i = (y * size + x) * 4;
      data.set([255, 250, 242, Math.round(a * 255)], i);
    }
  const t = new THREE.DataTexture(data, size, size);
  t.needsUpdate = true;
  return t;
}

/** Lightweight rising steam: 7 billboard sprites, fades with `visible`. */
export function Steam({ visible, y, spread = 0.35 }: { visible: boolean; y: number; spread?: number }) {
  const group = useRef<THREE.Group>(null);
  const level = useRef(0);
  const tex = useMemo(puffTexture, []);
  const seeds = useMemo(() => Array.from({ length: 7 }, (_, i) => ({ off: i / 7, x: Math.sin(i * 2.4) * spread, z: Math.cos(i * 1.7) * spread * 0.6 })), [spread]);

  useFrame(({ clock }, dt) => {
    const g = group.current;
    if (!g) return;
    level.current = THREE.MathUtils.damp(level.current, visible ? 1 : 0, 3, dt);
    g.visible = level.current > 0.01;
    g.children.forEach((child, i) => {
      const s = seeds[i];
      const t = (clock.elapsedTime * 0.28 + s.off) % 1;
      child.position.set(s.x + Math.sin(t * 6 + i) * 0.12, y + t * 1.5, s.z);
      child.scale.setScalar(0.35 + t * 0.7);
      ((child as THREE.Sprite).material as THREE.SpriteMaterial).opacity = Math.sin(t * Math.PI) * 0.32 * level.current;
    });
  });

  return (
    <group ref={group}>
      {seeds.map((_, i) => (
        <sprite key={i}>
          <spriteMaterial map={tex} transparent depthWrite={false} opacity={0} />
        </sprite>
      ))}
    </group>
  );
}
