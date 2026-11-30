import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, PlusCircle, ShoppingBag, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PageTransition } from '@/components/brand/PageTransition';
import { QuantityStepper } from '@/components/brand/QuantityStepper';
import { Button } from '@/components/ui/button';
import { OUTLET } from '@/data/outlet';
import { lineTotal, priceOrder, selectionSummary } from '@/domain/pricing';
import { getExperience, ProductArt, resolveVisualState } from '@/experience';
import { SessionChip } from '@/features/shared/SessionChip';
import { rp } from '@/lib/format';
import { selectCount, useCartStore } from '@/stores/cartStore';
import { useSessionStore } from '@/stores/sessionStore';
import { OrderSummary } from './OrderSummary';

export default function CartPage() {
  const lines = useCartStore((s) => s.lines);
  const count = useCartStore(selectCount);
  const setQty = useCartStore((s) => s.setQty);
  const remove = useCartStore((s) => s.remove);
  const session = useSessionStore((s) => s.session);
  const navigate = useNavigate();
  const pricing = priceOrder(lines, OUTLET);

  return (
    <PageTransition className="mx-auto max-w-2xl px-4 pb-36 pt-4 sm:px-6">
      <header className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/menu" aria-label="Kembali ke menu">
            <ArrowLeft className="size-5" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Keranjang</h1>
        <SessionChip tone="dark" className="ml-auto" />
      </header>

      {lines.length === 0 ? (
        <div className="mt-16 grid place-items-center gap-4 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-latte-soft">
            <ShoppingBag className="size-8 text-caramel-deep" />
          </span>
          <p className="text-muted-foreground">Keranjangmu masih kosong.</p>
          <Button asChild>
            <Link to="/menu">Jelajahi menu</Link>
          </Button>
        </div>
      ) : (
        <>
          <ul className="mt-5 space-y-3">
            <AnimatePresence initial={false}>
              {lines.map((l) => {
                const d = getExperience(l.experienceId);
                const visual = resolveVisualState(d, l.selections);
                return (
                  <motion.li
                    key={l.lineId}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }}
                    className="flex gap-3 rounded-3xl bg-white p-3 shadow-[var(--shadow-soft)]"
                  >
                    <div className="grid size-20 shrink-0 place-items-center rounded-2xl bg-espresso">
                      <ProductArt descriptor={d} state={visual} className="size-[86%]" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start gap-2">
                        <div className="min-w-0 flex-1">
                          <h2 className="text-sm font-semibold">{l.name}</h2>
                          <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{selectionSummary(l.selections)}</p>
                          {l.note && <p className="mt-0.5 text-xs italic text-muted-foreground">“{l.note}”</p>}
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(l.lineId)}
                          className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-latte-soft hover:text-destructive"
                          aria-label={`Hapus ${l.name}`}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <QuantityStepper size="sm" value={l.qty} min={0} onChange={(v) => setQty(l.lineId, v)} label={`Jumlah ${l.name}`} />
                        <b className="text-sm tabular-nums">{rp(lineTotal(l))}</b>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          <Link
            to="/menu"
            className="mt-3 flex items-center gap-3 rounded-3xl bg-white p-4 text-sm font-medium shadow-[var(--shadow-soft)] transition hover:bg-latte-soft"
          >
            <PlusCircle className="size-5 text-caramel-deep" /> Tambah menu lain
          </Link>

          <div className="mt-5">
            <OrderSummary pricing={pricing} />
          </div>

          <div className="pb-safe fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-cream via-cream/95 to-transparent px-4 pt-6">
            <Button
              size="xl"
              className="mx-auto flex w-full max-w-2xl"
              onClick={() => navigate(session ? '/checkout' : '/', { state: { from: '/checkout' } })}
            >
              {session ? 'Lanjut ke pembayaran' : 'Pilih meja / takeaway'} · {count} item
              <ArrowRight className="ml-auto size-5" />
            </Button>
          </div>
        </>
      )}
    </PageTransition>
  );
}
