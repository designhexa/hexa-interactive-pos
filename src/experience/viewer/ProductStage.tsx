import { useProgress } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { NeutralToneMapping } from 'three';
import { Minus, Pause, Play, Plus, RotateCcw, RotateCw, Rotate3D } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Suspense, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';
import type { ChosenOption, ExperienceDescriptor } from '../core/types';
import { resolveVisualState } from '../configuration/resolveVisualState';
import { qualityProfile } from '../quality/deviceProfile';
import { ProductModel } from './ProductModel';
import { CameraRig, StageLighting, type StageApi } from './StageRig';
import { Steam } from './Steam';

export interface ProductStageProps {
  descriptor: ExperienceDescriptor;
  chosen: ChosenOption[];
  className?: string;
  /** Extra overlay (e.g. AR button) rendered in the bottom-right corner. */
  actions?: React.ReactNode;
}

function LoadingVeil() {
  const { active, progress } = useProgress();
  return (
    <div
      aria-hidden={!active}
      className={cn(
        'pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-500',
        active ? 'opacity-100' : 'opacity-0',
      )}
    >
      <div className="flex flex-col items-center gap-3 text-cream/90">
        <div className="size-10 animate-spin rounded-full border-2 border-cream/25 border-t-cream" />
        <span className="text-xs font-medium tracking-wide">Memuat model 3D… {Math.round(progress)}%</span>
      </div>
    </div>
  );
}

/** Pause rendering when the stage is off-screen or the tab is hidden (battery). */
function useOnScreen(ref: React.RefObject<HTMLElement | null>) {
  const [onScreen, setOnScreen] = useState(true);
  const [pageVisible, setPageVisible] = useState(() => document.visibilityState === 'visible');
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    const onVis = () => setPageVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [ref]);
  return onScreen && pageVisible;
}

const ctrlBtn =
  'grid size-9 place-items-center rounded-full bg-cream/15 text-cream backdrop-blur-md transition hover:bg-cream/25 active:scale-95';

export default function ProductStage({ descriptor, chosen, className, actions }: ProductStageProps) {
  const profile = useMemo(() => qualityProfile(), []);
  const wrap = useRef<HTMLDivElement>(null);
  const api = useRef<StageApi | null>(null);
  const live = useOnScreen(wrap);
  const [autoRotate, setAutoRotate] = useState(!profile.reducedMotion);
  const [dpr, setDpr] = useState(profile.dpr[1]);
  const state = useMemo(() => resolveVisualState(descriptor, chosen), [descriptor, chosen]);
  const isHot = descriptor.kind === 'hot-mug';
  // Gesture hint (carried over from v0.1) fades after the first interaction or 5 s.
  const [showHint, setShowHint] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setShowHint(false), 5000);
    return () => window.clearTimeout(t);
  }, []);

  const onKey = (e: KeyboardEvent) => {
    const a = api.current;
    if (!a) return;
    const map: Record<string, () => void> = {
      ArrowLeft: () => a.rotate(-0.4),
      ArrowRight: () => a.rotate(0.4),
      '+': () => a.zoom(0.2),
      '=': () => a.zoom(0.2),
      '-': () => a.zoom(-0.2),
      '0': () => a.reset(),
    };
    if (map[e.key]) {
      e.preventDefault();
      map[e.key]();
    }
  };

  return (
    <div
      ref={wrap}
      tabIndex={0}
      role="group"
      aria-roledescription="penampil 3D"
      aria-label={`${descriptor.alt} Gunakan panah kiri/kanan untuk memutar, plus/minus untuk zoom, 0 untuk reset.`}
      onKeyDown={onKey}
      onPointerDown={() => setShowHint(false)}
      className={cn('relative isolate overflow-hidden outline-none', className)}
    >
      <Canvas
        className="!absolute inset-0 touch-none"
        dpr={dpr}
        frameloop={live ? 'always' : 'never'}
        // Khronos PBR Neutral keeps product colours true (ACES greys out dark coffee and desaturates caramel).
        gl={{ antialias: profile.antialias, alpha: true, powerPreference: 'high-performance', toneMapping: NeutralToneMapping }}
        camera={{ fov: 30, near: 0.1, far: 60, position: [3, 3, 7] }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <StageLighting profile={profile} shadowKey={`${descriptor.id}-${state.scale}`} />
        <Suspense fallback={null}>
          <ProductModel descriptor={descriptor} state={state} profile={profile} />
        </Suspense>
        <Steam visible={state.steam} y={isHot ? 1.15 * state.scale : 0.75} spread={isHot ? 0.3 : 0.45} />
        <CameraRig preset={descriptor.stage} autoRotate={autoRotate && live} apiRef={api} />
        {/* Drop resolution if the GPU struggles (sustained < 40 fps). */}
        <FpsGovernor onDecline={() => setDpr((d) => Math.max(1, d - 0.25))} />
      </Canvas>

      <LoadingVeil />

      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex items-end justify-between gap-2 px-3">
        <div className="pointer-events-auto flex gap-1.5" role="toolbar" aria-label="Kontrol tampilan 3D">
          <button type="button" className={ctrlBtn} onClick={() => api.current?.rotate(-0.6)} aria-label="Putar ke kiri">
            <RotateCcw className="size-4" />
          </button>
          <button type="button" className={ctrlBtn} onClick={() => api.current?.rotate(0.6)} aria-label="Putar ke kanan">
            <RotateCw className="size-4" />
          </button>
          <button type="button" className={ctrlBtn} onClick={() => api.current?.zoom(0.25)} aria-label="Perbesar">
            <Plus className="size-4" />
          </button>
          <button type="button" className={ctrlBtn} onClick={() => api.current?.zoom(-0.25)} aria-label="Perkecil">
            <Minus className="size-4" />
          </button>
          <button
            type="button"
            className={ctrlBtn}
            onClick={() => setAutoRotate((v) => !v)}
            aria-pressed={autoRotate}
            aria-label={autoRotate ? 'Hentikan putar otomatis' : 'Putar otomatis'}
          >
            {autoRotate ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
        </div>
        <div className="pointer-events-auto">{actions}</div>
      </div>

      <AnimatePresence>
        {showHint && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-x-0 bottom-16 mx-auto flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full bg-espresso/30 px-3 py-1 text-[11px] font-medium text-cream/90 backdrop-blur-md"
          >
            <Rotate3D className="size-3.5" aria-hidden /> Geser untuk memutar · Cubit untuk zoom
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Tiny FPS watchdog: after 2 s below ~40 fps, ask the parent to lower DPR. */
function FpsGovernor({ onDecline }: { onDecline: () => void }) {
  const acc = useRef({ t: 0, frames: 0, strikes: 0 });
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.25);
    const a = acc.current;
    a.t += dt;
    a.frames++;
    if (a.t >= 1) {
      const fps = a.frames / a.t;
      a.strikes = fps < 40 ? a.strikes + 1 : 0;
      if (a.strikes >= 2) {
        onDecline();
        a.strikes = 0;
      }
      a.t = 0;
      a.frames = 0;
    }
  });
  return null;
}

