import { ArrowLeft, ArrowRight, Banknote, Loader2, MapPin, QrCode, ShoppingBasket } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { PageTransition } from '@/components/brand/PageTransition';
import { SimulatedBadge } from '@/components/brand/SimulatedNote';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { RadioCard, RadioGroup } from '@/components/ui/radio-group';
import { OUTLET } from '@/data/outlet';
import { PAYMENT_METHODS } from '@/domain/payment';
import { priceOrder, selectionSummary } from '@/domain/pricing';
import type { PaymentMethodId } from '@/domain/types';
import { OrderSummary } from '@/features/cart/OrderSummary';
import { rp } from '@/lib/format';
import { placeOrder } from '@/services/checkoutService';
import { paymentService, type PaymentIntent } from '@/services/paymentService';
import { useCartStore } from '@/stores/cartStore';
import { useMyOrders } from '@/stores/myOrdersStore';
import { useSessionStore } from '@/stores/sessionStore';
import { QrisSimulationDialog } from './QrisSimulationDialog';

const ICONS: Record<PaymentMethodId, React.ReactNode> = {
  'pay-at-cashier': <Banknote className="size-5" />,
  'qris-simulated': <QrCode className="size-5" />,
};

export default function CheckoutPage() {
  const lines = useCartStore((s) => s.lines);
  const clear = useCartStore((s) => s.clear);
  const session = useSessionStore((s) => s.session)!;
  const remember = useMyOrders((s) => s.remember);
  const navigate = useNavigate();
  const [method, setMethod] = useState<PaymentMethodId>('pay-at-cashier');
  const [note, setNote] = useState('');
  const [name, setName] = useState('');
  const [intent, setIntent] = useState<PaymentIntent | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pricing = priceOrder(lines, OUTLET);
  const placed = useRef(false);

  if (!lines.length && !placed.current) return <Navigate to="/cart" replace />;

  const finish = (paymentStatus: 'unpaid' | 'simulated-paid', reference?: string) => {
    const order = placeOrder({ lines, session, method, paymentStatus, paymentReference: reference, note, customerName: name });
    remember(order.id);
    placed.current = true;
    clear();
    navigate(`/order/${order.id}`, { replace: true });
  };

  const submit = async () => {
    setError(null);
    if (session.mode === 'takeaway' && !name.trim()) {
      setError('Isi nama pemesan untuk takeaway.');
      return;
    }
    setBusy(true);
    try {
      const pi = await paymentService.createIntent(method, pricing.total);
      if (pi.simulated) setIntent(pi);
      else finish('unpaid', pi.reference);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal membuat pesanan');
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageTransition className="mx-auto max-w-2xl px-4 pb-40 pt-4 sm:px-6">
      <header className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/cart" aria-label="Kembali ke keranjang">
            <ArrowLeft className="size-5" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Pembayaran</h1>
      </header>

      <section className="mt-5 rounded-3xl bg-white p-4 shadow-[var(--shadow-soft)]" aria-label="Detail layanan">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-full bg-latte-soft text-caramel-deep">
            {session.mode === 'takeaway' ? <ShoppingBasket className="size-5" /> : <MapPin className="size-5" />}
          </span>
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">{session.mode === 'takeaway' ? 'Takeaway' : 'Dine-in'}</p>
            <p className="font-semibold">
              {session.mode === 'takeaway' ? 'Ambil di kasir' : `Meja ${session.table?.label} · ${session.table?.area}`}
            </p>
          </div>
          <Link to="/" className="text-xs font-semibold text-caramel-deep">
            Ubah
          </Link>
        </div>
        {session.mode === 'takeaway' && (
          <label className="mt-4 block">
            <span className="text-sm font-medium">Nama pemesan</span>
            <Input className="mt-1.5" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama untuk dipanggil" autoComplete="given-name" required />
          </label>
        )}
      </section>

      <section className="mt-5" aria-labelledby="items">
        <h2 id="items" className="mb-2 text-sm font-semibold">
          Pesanan ({lines.reduce((n, l) => n + l.qty, 0)} item)
        </h2>
        <ul className="divide-y divide-latte rounded-3xl bg-white px-4 shadow-[var(--shadow-soft)]">
          {lines.map((l) => (
            <li key={l.lineId} className="flex gap-3 py-3 text-sm">
              <span className="font-semibold tabular-nums">{l.qty}×</span>
              <span className="flex-1">
                {l.name}
                <span className="block text-xs text-muted-foreground">{selectionSummary(l.selections)}</span>
              </span>
              <span className="tabular-nums">{rp(l.unitPrice * l.qty)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6" aria-labelledby="pay">
        <h2 id="pay" className="mb-2 text-sm font-semibold">
          Metode pembayaran
        </h2>
        <RadioGroup value={method} onValueChange={(v) => setMethod(v as PaymentMethodId)} aria-labelledby="pay">
          {PAYMENT_METHODS.map((m) => (
            <RadioCard key={m.id} value={m.id}>
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-latte-soft text-espresso">{ICONS[m.id]}</span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 font-semibold">
                  {m.label} {m.simulated && <SimulatedBadge />}
                </span>
                <span className="block text-xs text-muted-foreground">{m.description}</span>
              </span>
            </RadioCard>
          ))}
        </RadioGroup>
      </section>

      <label className="mt-6 block">
        <span className="text-sm font-semibold">Catatan pesanan</span>
        <Textarea className="mt-2" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="Catatan untuk seluruh pesanan (opsional)" />
      </label>

      <div className="mt-6">
        <OrderSummary pricing={pricing} />
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="pb-safe fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-cream via-cream/95 to-transparent px-4 pt-6">
        <Button size="xl" className="mx-auto flex w-full max-w-2xl" onClick={submit} disabled={busy}>
          {busy && <Loader2 className="size-5 animate-spin" />}
          Kirim pesanan · {rp(pricing.total)}
          <ArrowRight className="ml-auto size-5" />
        </Button>
      </div>

      <QrisSimulationDialog
        intent={intent}
        onCancel={() => setIntent(null)}
        onPaid={async () => {
          if (!intent) return;
          await paymentService.simulateSettlement(intent);
          setIntent(null);
          finish('simulated-paid', intent.reference);
        }}
      />
    </PageTransition>
  );
}
