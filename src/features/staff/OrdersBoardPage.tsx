import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BadgeCheck, Ban, Clock } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PAYMENT_METHODS, PAYMENT_STATUS_LABEL } from '@/domain/payment';
import { selectionSummary } from '@/domain/pricing';
import { STATUS_LABEL, canTransition, isActive, nextStatus } from '@/domain/orderStatus';
import type { Order, OrderStatus } from '@/domain/types';
import { rp, timeOf } from '@/lib/format';
import { cn } from '@/lib/utils';
import { orderRepository } from '@/services/orderRepository';
import { useOrders } from '@/stores/useOrders';

const NEXT_ACTION: Partial<Record<OrderStatus, string>> = {
  pending: 'Proses pesanan',
  preparing: 'Tandai siap disajikan',
  ready: 'Selesaikan',
};

const STATUS_TONE: Record<OrderStatus, string> = {
  pending: 'bg-[#f4e3bb] text-[#846025]',
  preparing: 'bg-[#e6ddf4] text-[#5b4485]',
  ready: 'bg-[#dcefe3] text-[#2f6a45]',
  completed: 'bg-latte-soft text-muted-foreground',
  cancelled: 'bg-destructive/10 text-destructive',
};

type Filter = 'active' | 'all' | 'done';

export default function OrdersBoardPage() {
  const orders = useOrders();
  const [filter, setFilter] = useState<Filter>('active');

  const stats = useMemo(() => {
    const valid = orders.filter((o) => o.status !== 'cancelled');
    return {
      count: orders.length,
      active: orders.filter((o) => isActive(o.status)).length,
      revenue: valid.reduce((n, o) => n + o.pricing.total, 0),
      unpaid: valid.filter((o) => o.payment.status === 'unpaid').reduce((n, o) => n + o.pricing.total, 0),
    };
  }, [orders]);

  const list = orders.filter((o) => (filter === 'all' ? true : filter === 'active' ? isActive(o.status) : !isActive(o.status)));

  return (
    <div className="p-5 lg:p-8">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-caramel-deep">HEXA POS / Staff</p>
      <h1 className="mt-1 text-3xl font-bold">Dashboard pesanan</h1>

      <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ['Total pesanan', String(stats.count)],
          ['Sedang aktif', String(stats.active)],
          ['Omzet (non-batal)', rp(stats.revenue)],
          ['Belum dibayar', rp(stats.unpaid)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-white p-4 shadow-[var(--shadow-soft)]">
            <dt className="text-xs text-muted-foreground">{k}</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      <div role="tablist" aria-label="Filter pesanan" className="mt-6 inline-flex rounded-full bg-white p-1 shadow-[var(--shadow-soft)]">
        {(
          [
            ['active', 'Aktif'],
            ['all', 'Semua'],
            ['done', 'Selesai / batal'],
          ] as [Filter, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={filter === id}
            onClick={() => setFilter(id)}
            className={cn('rounded-full px-4 py-1.5 text-sm transition', filter === id ? 'bg-espresso text-cream' : 'text-muted-foreground hover:text-espresso')}
          >
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">Belum ada pesanan di sini. Buka menu pelanggan di tab lain dan kirim pesanan — akan muncul otomatis.</p>
      ) : (
        <motion.ul layout className="mt-5 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {list.map((o) => (
              <OrderCard key={o.id} order={o} />
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}

function OrderCard({ order: o }: { order: Order }) {
  const next = nextStatus(o.status);
  const method = PAYMENT_METHODS.find((m) => m.id === o.payment.method);
  const run = (fn: () => void) => {
    try {
      fn();
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e));
    }
  };
  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className={cn('flex flex-col rounded-3xl bg-white p-5 shadow-[var(--shadow-soft)]', o.status === 'pending' && 'ring-2 ring-caramel/50')}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold">
            #{o.number} · {o.serviceMode === 'dine-in' ? `Meja ${o.table?.label}` : `Takeaway · ${o.customerName ?? '-'}`}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3" /> {timeOf(o.createdAt)} {o.legacy && '· data v0.1'}
          </p>
        </div>
        <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', STATUS_TONE[o.status])}>{STATUS_LABEL[o.status]}</span>
      </div>

      <ul className="mt-3 space-y-1.5 text-sm">
        {o.lines.map((l) => (
          <li key={l.lineId}>
            <b>{l.qty} ×</b> {l.name}
            <span className="block text-xs text-muted-foreground">{selectionSummary(l.selections)}</span>
          </li>
        ))}
      </ul>
      {o.note && <p className="mt-2 rounded-xl bg-latte-soft px-3 py-2 text-xs">“{o.note}”</p>}

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-dashed border-latte pt-3 text-sm">
        <b className="tabular-nums">{rp(o.pricing.total)}</b>
        <span className="text-xs text-muted-foreground">· {method?.label}</span>
        <Badge className="ml-auto" variant={o.payment.status === 'unpaid' ? 'caramel' : o.payment.status === 'paid' ? 'success' : 'simulated'}>
          {PAYMENT_STATUS_LABEL[o.payment.status]}
        </Badge>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {next && (
          <Button className="flex-1" onClick={() => run(() => orderRepository.updateStatus(o.id, next))}>
            {NEXT_ACTION[o.status]} <ArrowRight className="size-4" />
          </Button>
        )}
        {o.payment.status === 'unpaid' && o.status !== 'cancelled' && (
          <Button variant="outline" onClick={() => run(() => orderRepository.updatePayment(o.id, 'paid'))}>
            <BadgeCheck className="size-4" /> Tandai lunas
          </Button>
        )}
        {canTransition(o.status, 'cancelled') && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Batalkan pesanan #${o.number}`}
            onClick={() => confirm(`Batalkan pesanan #${o.number}?`) && run(() => orderRepository.updateStatus(o.id, 'cancelled'))}
          >
            <Ban className="size-4" />
          </Button>
        )}
      </div>
    </motion.li>
  );
}
