import { motion } from 'framer-motion';
import { ArrowLeft, Check, ChefHat, ClipboardCheck, Coffee, Radio, Sparkles, XCircle } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageTransition } from '@/components/brand/PageTransition';
import { SimulatedNote } from '@/components/brand/SimulatedNote';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PAYMENT_METHODS, PAYMENT_STATUS_LABEL } from '@/domain/payment';
import { selectionSummary } from '@/domain/pricing';
import { STATUS_CUSTOMER_COPY, STATUS_FLOW, STATUS_LABEL } from '@/domain/orderStatus';
import type { OrderStatus } from '@/domain/types';
import { OrderSummary } from '@/features/cart/OrderSummary';
import { rp, timeOf } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useOrder } from '@/stores/useOrders';

const STEP_ICON: Record<OrderStatus, React.ReactNode> = {
  pending: <ClipboardCheck className="size-4" />,
  preparing: <ChefHat className="size-4" />,
  ready: <Coffee className="size-4" />,
  completed: <Sparkles className="size-4" />,
  cancelled: <XCircle className="size-4" />,
};

/** Announce status changes to screen readers and give a light haptic tick. */
function useStatusAnnouncer(status: OrderStatus | undefined) {
  const prev = useRef(status);
  useEffect(() => {
    if (status && prev.current && status !== prev.current) navigator.vibrate?.([12, 60, 12]);
    prev.current = status;
  }, [status]);
}

export default function OrderTrackingPage() {
  const { orderId } = useParams();
  const order = useOrder(orderId);
  useStatusAnnouncer(order?.status);

  if (!order)
    return (
      <div className="grid min-h-svh place-items-center p-6 text-center">
        <div>
          <p className="text-muted-foreground">Pesanan tidak ditemukan di perangkat ini.</p>
          <Button asChild className="mt-4">
            <Link to="/menu">Kembali ke menu</Link>
          </Button>
        </div>
      </div>
    );

  const current = STATUS_FLOW.indexOf(order.status);
  const cancelled = order.status === 'cancelled';
  const method = PAYMENT_METHODS.find((m) => m.id === order.payment.method);

  return (
    <PageTransition className="pb-16">
      <section className="hero-gradient curve-br px-5 pb-10 pt-4 text-cream">
        <div className="mx-auto max-w-2xl">
          <Button variant="glass" size="icon" asChild>
            <Link to="/menu" aria-label="Kembali ke menu">
              <ArrowLeft className="size-5" />
            </Link>
          </Button>
          <div className="mt-6 flex items-center gap-4">
            <motion.span
              key={order.status}
              initial={{ scale: 0.4, rotate: -30, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              className="grid size-14 place-items-center rounded-full bg-cream text-espresso shadow-[var(--shadow-lift)]"
            >
              {cancelled ? <XCircle className="size-7" /> : order.status === 'completed' ? <Check className="size-7" /> : STEP_ICON[order.status]}
            </motion.span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cream/70">Pesanan #{order.number}</p>
              <h1 className="text-[28px] font-bold leading-tight" aria-live="polite">
                {order.status === 'pending' ? 'Pesanan diterima!' : STATUS_LABEL[order.status]}
              </h1>
            </div>
          </div>
          <p className="mt-3 text-sm text-cream/80">{STATUS_CUSTOMER_COPY[order.status]}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-cream/15 px-3 py-1 font-semibold backdrop-blur">
              {order.serviceMode === 'dine-in' ? `Meja ${order.table?.label} · Dine-in` : `Takeaway · ${order.customerName ?? ''}`}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/15 px-3 py-1 font-semibold backdrop-blur">
              <Radio className="size-3 animate-pulse" /> Live
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        {!cancelled && (
          <ol className="relative -mt-5 grid grid-cols-4 gap-1 rounded-3xl bg-white p-4 shadow-[var(--shadow-soft)]" aria-label="Progres pesanan">
            {STATUS_FLOW.map((s, i) => {
              const done = i <= current;
              const at = [...order.history].reverse().find((h) => h.status === s)?.at;
              return (
                <li key={s} className="relative flex flex-col items-center text-center" aria-current={i === current ? 'step' : undefined}>
                  {i > 0 && (
                    <span className="absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2 bg-latte">
                      <motion.span
                        className="block h-full origin-left bg-caramel"
                        initial={false}
                        animate={{ scaleX: done ? 1 : 0 }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                      />
                    </span>
                  )}
                  <motion.span
                    initial={false}
                    animate={{ scale: i === current ? 1.12 : 1 }}
                    className={cn(
                      'relative z-10 grid size-8 place-items-center rounded-full border-2 transition-colors duration-500',
                      done ? 'border-caramel bg-caramel text-white' : 'border-latte bg-white text-muted-foreground',
                    )}
                  >
                    {STEP_ICON[s]}
                  </motion.span>
                  <span className={cn('mt-1.5 text-[11px] leading-tight', done ? 'font-semibold' : 'text-muted-foreground')}>{STATUS_LABEL[s]}</span>
                  <span className="text-[10px] tabular-nums text-muted-foreground">{at ? timeOf(at) : '—'}</span>
                </li>
              );
            })}
          </ol>
        )}

        <section className="mt-5 rounded-3xl bg-white p-4 shadow-[var(--shadow-soft)]">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Pembayaran</h2>
            <Badge variant={order.payment.status === 'unpaid' ? 'caramel' : order.payment.status === 'paid' ? 'success' : 'simulated'}>
              {PAYMENT_STATUS_LABEL[order.payment.status]}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {method?.label}
            {order.payment.status === 'unpaid' && ' — tunjukkan nomor pesanan ini di kasir.'}
          </p>
          <p className="mt-3 text-center text-4xl font-extrabold tracking-[0.2em] tabular-nums">#{order.number}</p>
        </section>

        <section className="mt-5">
          <h2 className="mb-2 text-sm font-semibold">Rincian</h2>
          <ul className="divide-y divide-latte rounded-3xl bg-white px-4 shadow-[var(--shadow-soft)]">
            {order.lines.map((l) => (
              <li key={l.lineId} className="flex gap-3 py-3 text-sm">
                <span className="font-semibold">{l.qty}×</span>
                <span className="flex-1">
                  {l.name}
                  <span className="block text-xs text-muted-foreground">{selectionSummary(l.selections)}</span>
                </span>
                <span className="tabular-nums">{rp(l.unitPrice * l.qty)}</span>
              </li>
            ))}
          </ul>
          {order.note && <p className="mt-2 px-1 text-xs italic text-muted-foreground">Catatan: “{order.note}”</p>}
          <div className="mt-3">
            <OrderSummary pricing={order.pricing} />
          </div>
        </section>

        <SimulatedNote className="mt-5">
          Status diperbarui langsung dari dashboard kasir. Saat ini sinkron antar-tab di browser yang sama (backend lokal simulasi); lintas perangkat memerlukan backend real-time (Fase 2).
        </SimulatedNote>

        <Button asChild size="lg" className="mt-6 w-full" variant="outline">
          <Link to="/menu">Pesan lagi</Link>
        </Button>
      </div>
    </PageTransition>
  );
}
