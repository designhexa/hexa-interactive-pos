import { motion, useAnimationControls } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { cartTargetRef, useCartPulse } from '@/experience';
import { cn } from '@/lib/utils';
import { selectCount, useCartStore } from '@/stores/cartStore';

/** Cart icon that is also the landing target of the fly-to-cart animation. */
export function CartButton({ tone = 'light', className }: { tone?: 'light' | 'dark'; className?: string }) {
  const count = useCartStore(selectCount);
  const pulse = useCartPulse();
  const controls = useAnimationControls();

  useEffect(() => {
    if (pulse) void controls.start({ scale: [1, 1.25, 0.92, 1], transition: { duration: 0.45 } });
  }, [pulse, controls]);

  return (
    <motion.span animate={controls} className="inline-flex">
      <Link
        ref={cartTargetRef}
        to="/cart"
        aria-label={`Keranjang, ${count} item`}
        className={cn(
          'relative grid size-10 place-items-center rounded-full transition',
          tone === 'light' ? 'bg-cream/15 text-cream backdrop-blur-md hover:bg-cream/25' : 'bg-white text-espresso shadow-[var(--shadow-soft)] hover:bg-latte-soft',
          className,
        )}
      >
        <ShoppingBag className="size-[18px]" />
        {count > 0 && (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-caramel px-1 text-[10px] font-bold text-white ring-2 ring-cream">
            {count}
          </span>
        )}
      </Link>
    </motion.span>
  );
}
