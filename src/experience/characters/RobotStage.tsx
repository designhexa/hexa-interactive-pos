import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { NeutralToneMapping, type Group } from 'three';
import { buildRobot, getRobotVariant } from './buildRobot';

function Robot({ id, bob }: { id: string; bob: boolean }) {
  const variant = getRobotVariant(id);
  const root = useMemo(() => buildRobot(variant), [variant]);
  const ref = useRef<Group>(null);
  useEffect(() => () => root.traverse((o) => { const m = o as unknown as { geometry?: { dispose(): void } }; m.geometry?.dispose(); }), [root]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const g = ref.current;
    if (!g) return;
    g.position.y = bob ? Math.sin(t * 2) * 0.15 : 0;
    const head = root.getObjectByName('Head');
    if (head) head.rotation.z = Math.sin(t * 1.3) * 0.06;
    const armR = variant.shape === 'round' ? root.getObjectByName('Arm_R') : null;
    if (armR) armR.rotation.z = -0.15 - Math.max(0, Math.sin(t * 2.4)) * 0.9; // waving
    const bulb = root.getObjectByName('Antenna_Bulb');
    if (bulb) bulb.scale.setScalar(1 + Math.sin(t * 5) * 0.15);
  });
  return <group ref={ref}><primitive object={root} position={[0, variant.shape === 'hexa' ? -7.2 : -5, 0]} /></group>;
}

export default function RobotStage({ id, interactive = false }: { id: string; interactive?: boolean }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 1.6, 36], fov: 32 }}
      gl={{ antialias: true, alpha: true, toneMapping: NeutralToneMapping }}
      aria-label="Karakter robot 3D"
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 8, 6]} intensity={2.2} />
      <Environment resolution={128} environmentIntensity={0.8}>
        <Lightformer form="rect" intensity={3} position={[0, 6, 6]} scale={[10, 6, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-8, 2, 2]} rotation-y={Math.PI / 2} scale={[8, 6, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[8, 2, 2]} rotation-y={-Math.PI / 2} scale={[8, 6, 1]} />
      </Environment>
      <Robot id={id} bob />
      <ContactShadows position={[0, getRobotVariant(id).shape === 'hexa' ? -7.4 : -5.2, 0]} opacity={0.4} scale={14} blur={2.6} far={6} />
      {interactive && <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={1.2} maxPolarAngle={1.8} autoRotate autoRotateSpeed={2} />}
    </Canvas>
  );
}
