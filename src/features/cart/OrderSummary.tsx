import { OUTLET } from '@/data/outlet';
import type { PricingBreakdown } from '@/domain/types';
import { rp } from '@/lib/format';

export function OrderSummary({ pricing }: { pricing: PricingBreakdown }) {
  const row = 'flex justify-between text-sm';
  return (
    <dl className="space-y-2 rounded-3xl bg-white p-5 shadow-[var(--shadow-soft)]">
      <div className={row}>
        <dt className="text-muted-foreground">Subtotal</dt>
        <dd className="tabular-nums">{rp(pricing.subtotal)}</dd>
      </div>
      {pricing.discount > 0 && (
        <div className={row}>
          <dt className="text-muted-foreground">Diskon</dt>
          <dd className="tabular-nums">−{rp(pricing.discount)}</dd>
        </div>
      )}
      {pricing.serviceCharge > 0 && (
        <div className={row}>
          <dt className="text-muted-foreground">Service charge</dt>
          <dd className="tabular-nums">{rp(pricing.serviceCharge)}</dd>
        </div>
      )}
      <div className={row}>
        <dt className="text-muted-foreground">{pricing.tax > 0 || OUTLET.taxRate ? OUTLET.taxLabel : 'Pajak'}</dt>
        <dd className="tabular-nums">{rp(pricing.tax)}</dd>
      </div>
      <div className="flex justify-between border-t border-dashed border-latte pt-3 text-base font-bold">
        <dt>Total</dt>
        <dd className="tabular-nums">{rp(pricing.total)}</dd>
      </div>
    </dl>
  );
}
