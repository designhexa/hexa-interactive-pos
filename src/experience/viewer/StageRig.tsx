import { CameraControls, ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import CameraControlsImpl from 'camera-controls';
import { useEffect, useRef, type MutableRefObject } from 'react';
import type { StagePreset } from '../core/types';
import type { QualityProfile } from '../quality/deviceProfile';

export interface StageApi {
  rotate: (radians: number) => void;
  zoom: (factor: number) => void;
  reset: () => void;
}

const { ACTION } = CameraControlsImpl;

/**
 * Camera: orbit 360°, pinch/wheel to zoom, no panning (keeps the product
 * centred for novices). Auto-rotates until the customer touches it, resumes
 * after 4 s idle.
 */
export function CameraRig({
  preset,
  autoRotate,
  apiRef,
}: {
  preset: StagePreset;
  autoRotate: boolean;
  apiRef: MutableRefObject<StageApi | null>;
}) {
  const controls = useRef<CameraControlsImpl>(null);
  const idleUntil = useRef(0);
  // Portrait viewports narrow the horizontal FOV — back the camera off so the product always fits.
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const fit = Math.max(1, 0.85 / aspect);

  const goHome = (animate: boolean) => {
    const c = controls.current;
    if (!c) return;
    const [tx, ty, tz] = preset.target;
    const az = 0.55;
    const d = preset.distance * fit;
    void c.setLookAt(
      tx + d * Math.sin(preset.polar) * Math.sin(az),
      ty + d * Math.cos(preset.polar),
      tz + d * Math.sin(preset.polar) * Math.cos(az),
      tx,
      ty,
      tz,
      animate,
    );
  };

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    c.mouseButtons.right = ACTION.NONE;
    c.mouseButtons.middle = ACTION.NONE;
    c.mouseButtons.wheel = ACTION.DOLLY;
    c.touches.two = ACTION.TOUCH_DOLLY;
    c.touches.three = ACTION.NONE;
    c.minDistance = preset.distance * fit * 0.5;
    c.maxDistance = preset.distance * fit * 1.5;
    c.minPolarAngle = 0.25;
    c.maxPolarAngle = Math.PI / 2 - 0.04;
    c.smoothTime = 0.22;
    c.draggingSmoothTime = 0.08;
    goHome(true);
    apiRef.current = {
      rotate: (r) => {
        idleUntil.current = performance.now() + 4000;
        void c.rotate(r, 0, true);
      },
      zoom: (f) => {
        idleUntil.current = performance.now() + 4000;
        void c.dolly(c.distance * (1 - f), true);
      },
      reset: () => goHome(true),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, fit]);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c || !autoRotate || performance.now() < idleUntil.current) return;
    c.azimuthAngle += Math.min(dt, 0.05) * 0.38;
  });

  return (
    <CameraControls
      ref={controls}
      makeDefault
      onControlStart={() => (idleUntil.current = Number.POSITIVE_INFINITY)}
      onControlEnd={() => (idleUntil.current = performance.now() + 4000)}
    />
  );
}

/**
 * Studio lighting without network HDRIs: an in-scene softbox rig is baked
 * into an environment map once (frames=1), then a warm key light + contact
 * shadow ground the product on the caramel backdrop.
 */
export function StageLighting({ profile, shadowKey }: { profile: QualityProfile; shadowKey: string }) {
  return (
    <>
      <hemisphereLight args={['#fff6e8', '#6b4523', 0.6]} />
      <directionalLight position={[3.5, 6, 4]} intensity={2.1} color="#fff1dc" />
      <directionalLight position={[-4, 3, -3]} intensity={0.9} color="#ffd29a" />
      <Environment resolution={profile.envResolution} frames={1}>
        <Lightformer form="rect" intensity={3} color="#fff3e2" position={[0, 5, 2]} scale={[8, 3, 1]} rotation-x={Math.PI / 2.4} />
        <Lightformer form="rect" intensity={2.2} color="#ffd9a8" position={[-5, 1.5, 1]} scale={[2, 6, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.6} color="#fff" position={[5, 2, -1]} scale={[2, 6, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer form="ring" intensity={1.2} color="#c39248" position={[0, 1, -6]} scale={4} />
      </Environment>
      <ContactShadows
        key={shadowKey}
        position={[0, 0.001, 0]}
        opacity={0.5}
        scale={6}
        blur={2.6}
        far={3}
        resolution={profile.tier === 'low' ? 128 : 256}
        frames={profile.shadowFrames}
        color="#2a170a"
      />
    </>
  );
}
