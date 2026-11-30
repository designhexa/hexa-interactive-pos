import { ArrowLeft, CameraOff, Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { resolveTableToken } from '@/data/tables';
import { useSessionStore } from '@/stores/sessionStore';

interface DetectedBarcode {
  rawValue: string;
}
interface BarcodeDetectorLike {
  detect(source: CanvasImageSource): Promise<DetectedBarcode[]>;
}
type BarcodeDetectorCtor = new (opts: { formats: string[] }) => BarcodeDetectorLike;

/**
 * In-app QR scanner using the native BarcodeDetector API (Chrome/Edge on
 * Android, macOS). Most customers will simply scan with their camera app,
 * which opens /t/<token> directly; this screen is the in-app alternative.
 */
export default function ScanPage() {
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<'starting' | 'scanning' | 'unsupported' | 'denied'>('starting');
  const start = useSessionStore((s) => s.startDineIn);
  const navigate = useNavigate();

  useEffect(() => {
    const Detector = (globalThis as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
    if (!Detector || !navigator.mediaDevices?.getUserMedia) {
      setState('unsupported');
      return;
    }
    let stream: MediaStream | null = null;
    let raf = 0;
    let stopped = false;
    const detector = new Detector({ formats: ['qr_code'] });
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (stopped || !video.current) return;
        video.current.srcObject = stream;
        await video.current.play();
        setState('scanning');
        const tick = async () => {
          if (stopped || !video.current) return;
          try {
            const [hit] = await detector.detect(video.current);
            const table = hit && resolveTableToken(hit.rawValue);
            if (table) {
              start(table, 'qr');
              navigate('/menu', { replace: true });
              return;
            }
          } catch {
            /* frame not ready */
          }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      } catch {
        setState('denied');
      }
    })();
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [navigate, start]);

  return (
    <div className="relative min-h-svh bg-espresso text-cream">
      <video ref={video} className="absolute inset-0 size-full object-cover opacity-90" playsInline muted aria-label="Pratinjau kamera" />
      <div className="relative z-10 flex min-h-svh flex-col p-5">
        <Button variant="glass" size="icon" asChild>
          <Link to="/" aria-label="Kembali">
            <ArrowLeft className="size-5" />
          </Link>
        </Button>
        <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          {state === 'scanning' || state === 'starting' ? (
            <>
              <div className="relative size-64 rounded-[36px] border-2 border-cream/30">
                {['left-0 top-0 border-l-4 border-t-4 rounded-tl-[36px]', 'right-0 top-0 border-r-4 border-t-4 rounded-tr-[36px]', 'bottom-0 left-0 border-b-4 border-l-4 rounded-bl-[36px]', 'bottom-0 right-0 border-b-4 border-r-4 rounded-br-[36px]'].map((c) => (
                  <span key={c} className={`absolute size-12 border-caramel ${c}`} />
                ))}
                <span className="absolute inset-x-6 top-1/2 h-0.5 animate-pulse bg-caramel/80" />
              </div>
              <p className="flex items-center gap-2 text-sm">
                {state === 'starting' && <Loader2 className="size-4 animate-spin" />}
                Arahkan kamera ke QR di meja
              </p>
            </>
          ) : (
            <div className="max-w-xs space-y-4">
              <CameraOff className="mx-auto size-10 text-caramel" />
              <p className="text-sm text-cream/85">
                {state === 'denied'
                  ? 'Izin kamera ditolak. Kamu tetap bisa memindai dengan aplikasi kamera bawaan, atau masukkan nomor meja.'
                  : 'Browser ini belum mendukung pemindai QR bawaan. Pindai dengan aplikasi kamera ponsel, atau masukkan nomor meja.'}
              </p>
              <Button asChild variant="accent">
                <Link to="/">Masukkan nomor meja</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
