import { ChevronRight, Timer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { STATUS_LABEL, isActive } from '@/domain/orderStatus';
import { useMyOrders } from '@/stores/myOrdersStore';
import { useOrders } from '@/stores/useOrders';

export function ActiveOrderPill() {
  const ids = useMyOrders((s) => s.ids);
  const orders = useOrders();
  const active = orders.find((o) => ids.includes(o.id) && isActive(o.status));
  if (!active) return null;
  return (
    <Link
      to={`/order/${active.id}`}
      className="flex items-center gap-3 rounded-2xl border border-caramel/30 bg-white p-3 pr-2 shadow-[var(--shadow-soft)]"
    >
      <span className="relative grid size-9 place-items-center rounded-full bg-caramel/15 text-caramel-deep">
        <Timer className="size-4" />
        <span className="absolute right-0.5 top-0.5 size-2 animate-ping rounded-full bg-caramel" />
      </span>
      <span className="min-w-0 flex-1 text-sm">
        <b className="block font-semibold">Pesanan #{active.number}</b>
        <span className="text-xs text-muted-foreground">Status: {STATUS_LABEL[active.status]}</span>
      </span>
      <ChevronRight className="size-4 text-muted-foreground" />
    </Link>
  );
}
