import { Box, Loader2, Smartphone, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { ExperienceDescriptor, VisualState } from '../core/types';
import { detectARSupport, type ARSupport } from './capability';
import { exportConfiguredModel } from './exportConfiguredModel';

type ModelViewerEl = HTMLElement & { activateAR?: () => Promise<void>; canActivateAR?: boolean };

/**
 * AR placement. Loaded lazily (model-viewer + exporter ≈ 250 KB gz) only
 * when the customer taps "Lihat di meja". Uses Google <model-viewer>:
 *   iOS → AR Quick Look (USDZ generated from our GLB on the device)
 *   Android → WebXR (ARCore), else Scene Viewer with the stock GLB
 */
export default function ARDialog({
  open,
  onOpenChange,
  descriptor,
  state,
  productName,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  descriptor: ExperienceDescriptor;
  state: VisualState;
  productName: string;
}) {
  const [support, setSupport] = useState<ARSupport | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const viewer = useRef<ModelViewerEl>(null);

  useEffect(() => {
    if (!open) return;
    let url: string | null = null;
    let cancelled = false;
    setError(null);
    (async () => {
      try {
        const [s] = await Promise.all([detectARSupport(), import('@google/model-viewer')]);
        if (cancelled) return;
        setSupport(s);
        if (s.sceneViewer && descriptor.modelUrl) {
          // Scene Viewer fetches the file itself, so it needs a real URL (stock configuration).
          setSrc(new URL(descriptor.modelUrl, location.href).href);
        } else {
          url = URL.createObjectURL(await exportConfiguredModel(descriptor, state));
          if (!cancelled) setSrc(url);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Gagal menyiapkan AR');
      }
    })();
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
      setSrc(null);
    };
  }, [open, descriptor, state]);

  const arModes = support?.sceneViewer ? 'scene-viewer' : 'webxr quick-look';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg gap-0 overflow-hidden p-0">
        <div className="relative aspect-[4/5] stage-gradient sm:aspect-square">
          {src ? (
            <model-viewer
              ref={viewer}
              src={src}
              alt={descriptor.alt}
              ar
              ar-modes={arModes}
              ar-scale="fixed"
              ar-placement="floor"
              camera-controls
              touch-action="pan-y"
              shadow-intensity="1"
              exposure="1.05"
              interaction-prompt="none"
              style={{ width: '100%', height: '100%', background: 'transparent' }}
            />
          ) : (
            <div className="grid h-full place-items-center text-cream">
              {error ? <p className="px-6 text-center text-sm">{error}</p> : <Loader2 className="size-8 animate-spin" aria-label="Menyiapkan model AR" />}
            </div>
          )}
          <DialogClose className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-cream/20 text-cream backdrop-blur" aria-label="Tutup">
            <X className="size-4" />
          </DialogClose>
        </div>
        <div className="space-y-3 p-5">
          <DialogTitle className="text-lg font-semibold">Lihat {productName} di mejamu</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {support?.supported
              ? support.sceneViewer
                ? 'Perangkat ini memakai Google Scene Viewer — model tampil dengan konfigurasi standar.'
                : 'Arahkan kamera ke permukaan meja, lalu ketuk untuk menempatkan minuman sesuai ukuran asli dan pilihanmu.'
              : 'AR membutuhkan iPhone/iPad (Safari) atau ponsel Android dengan ARCore. Di perangkat ini kamu tetap bisa memutar pratinjau di atas.'}
          </DialogDescription>
          <Button
            className="w-full"
            size="lg"
            disabled={!src || !support?.supported}
            onClick={() => viewer.current?.activateAR?.()}
          >
            {support?.supported ? <Box className="size-5" /> : <Smartphone className="size-5" />}
            {support?.supported ? 'Mulai AR' : 'AR tidak didukung di perangkat ini'}
          </Button>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Model 3D saat ini adalah placeholder prosedural, bukan foto produk. Ukuran AR berdasarkan gelas 13 cm.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
