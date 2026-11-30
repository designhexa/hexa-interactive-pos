import { Loader2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SimulatedBadge } from '@/components/brand/SimulatedNote';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { rp } from '@/lib/format';
import type { PaymentIntent } from '@/services/paymentService';

/** Deterministic fake "QR" pattern. Deliberately NOT a scannable/valid QRIS. */
function FakeQr({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    let h = 0;
    for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return Array.from({ length: 21 * 21 }, (_, i) => {
      h = (h * 1103515245 + 12345) >>> 0;
      const x = i % 21;
      const y = Math.floor(i / 21);
      const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      if (finder) {
        const fx = x > 13 ? x - 14 : x;
        const fy = y > 13 ? y - 14 : y;
        return fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx > 1 && fx < 5 && fy > 1 && fy < 5);
      }
      return (h >> 16) % 2 === 0;
    });
  }, [seed]);
  return (
    <svg viewBox="-2 -2 25 25" className="size-full" role="img" aria-label="Kode QR simulasi, tidak dapat dibayar">
      <rect x="-2" y="-2" width="25" height="25" fill="#fff" />
      {cells.map((on, i) => on && <rect key={i} x={i % 21} y={Math.floor(i / 21)} width="1" height="1" fill="#29241e" />)}
    </svg>
  );
}

export function QrisSimulationDialog({
  intent,
  onPaid,
  onCancel,
}: {
  intent: PaymentIntent | null;
  onPaid: () => Promise<void>;
  onCancel: () => void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={!!intent} onOpenChange={(o) => !o && !busy && onCancel()}>
      <DialogContent className="max-w-sm">
        <div className="flex items-center justify-between">
          <DialogTitle>Bayar dengan QRIS</DialogTitle>
          <SimulatedBadge />
        </div>
        <DialogDescription>
          Ini simulasi. Kode di bawah tidak terhubung ke payment gateway dan tidak dapat dipindai untuk membayar.
        </DialogDescription>
        {intent && (
          <>
            <div className="relative mx-auto w-56 rounded-3xl bg-white p-4 shadow-[var(--shadow-soft)]">
              <FakeQr seed={intent.reference} />
              <span className="absolute inset-0 grid place-items-center">
                <span className="rotate-[-18deg] rounded-md border-2 border-destructive/70 bg-white/85 px-2 py-0.5 text-xs font-extrabold tracking-widest text-destructive/80">
                  SIMULASI
                </span>
              </span>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold tabular-nums">{rp(intent.amount)}</p>
              <p className="text-xs text-muted-foreground">Ref. {intent.reference}</p>
            </div>
            <Button
              size="lg"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await onPaid();
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              {busy ? 'Memverifikasi…' : 'Simulasikan pembayaran berhasil'}
            </Button>
            <Button variant="ghost" disabled={busy} onClick={onCancel}>
              Batal
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
