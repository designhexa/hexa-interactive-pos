import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { rp } from '@/lib/format';
import { selectCount, selectSubtotal, useCartStore } from '@/stores/cartStore';

/** Floating caramel bar (carried over from v0.1 footer: "n item · total · Lanjut bayar"). */
export function CartBar() {
  const count = useCartStore(selectCount);
  const subtotal = useCartStore(selectSubtotal);
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          className="pb-safe fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-cream via-cream/90 to-transparent px-4 pt-6"
        >
          <Link
            to="/cart"
            className="mx-auto flex max-w-2xl items-center gap-3 rounded-full bg-caramel py-3.5 pl-5 pr-4 text-white shadow-[var(--shadow-lift)] transition hover:bg-caramel-deep active:scale-[0.99]"
          >
            <ShoppingBag className="size-5" aria-hidden />
            <span className="text-sm font-medium">
              {count} item · <b className="font-semibold">{rp(subtotal)}</b>
            </span>
            <span className="ml-auto flex items-center gap-1.5 text-sm font-bold">
              Lanjut bayar <ArrowRight className="size-4" aria-hidden />
            </span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
