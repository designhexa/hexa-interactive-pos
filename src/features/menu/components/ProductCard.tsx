import { motion } from 'framer-motion';
import { Heart, Plus } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import type { Product } from '@/domain/types';
import { getExperience, preloadStage, ProductArt } from '@/experience';
import { useAddToCart } from '@/features/cart/useAddToCart';
import { rp } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useFavorites } from '@/stores/favoritesStore';

export function ProductCard({ product, index }: { product: Product; index: number }) {
  const art = useRef<HTMLDivElement>(null);
  const addToCart = useAddToCart();
  const fav = useFavorites((s) => s.ids.includes(product.id));
  const toggleFav = useFavorites((s) => s.toggle);
  const descriptor = getExperience(product.experienceId);

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 8) * 0.04, duration: 0.35 }}
      className="group relative flex items-stretch gap-3.5 rounded-[22px] p-2 transition hover:bg-white hover:shadow-[var(--shadow-soft)]"
    >
      <Link
        to={`/menu/${product.id}`}
        onPointerEnter={() => void preloadStage()}
        onFocus={() => void preloadStage()}
        className="absolute inset-0 z-0 rounded-[22px] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
        aria-label={`${product.name}, ${rp(product.basePrice)}. Lihat dalam 3D`}
      />
      <div ref={art} className="relative grid aspect-[1.12] w-32 shrink-0 place-items-center overflow-hidden rounded-[20px] bg-espresso sm:w-28">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(195,146,72,0.4),transparent_65%)]" />
        <ProductArt descriptor={descriptor} className="relative size-[88%] transition duration-500 group-hover:-rotate-3 group-hover:scale-105" />
        <span className="absolute bottom-1.5 left-1.5 rounded-full bg-cream/15 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-cream backdrop-blur">3D</span>
      </div>
      <div className="pointer-events-none relative z-10 flex min-w-0 flex-1 flex-col py-1">
        <h3 className="text-[15px] font-semibold leading-snug">{product.name}</h3>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{product.description}</p>
        {product.tags.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {product.tags.slice(0, 2).map((t) => (
              <Badge key={t} variant="caramel" className="text-[10px]">
                {t}
              </Badge>
            ))}
          </div>
        )}
        <div className="mt-auto flex items-center gap-2 pt-2">
          <b className="text-[15px] font-bold">{rp(product.basePrice)}</b>
          <button
            type="button"
            onClick={() => toggleFav(product.id)}
            aria-pressed={fav}
            aria-label={fav ? `Hapus ${product.name} dari favorit` : `Tambah ${product.name} ke favorit`}
            className="pointer-events-auto ml-auto grid size-8 place-items-center rounded-full transition hover:bg-latte-soft active:scale-90"
          >
            <Heart className={cn('size-[18px] transition', fav && 'fill-caramel stroke-caramel')} />
          </button>
          <button
            type="button"
            onClick={() => addToCart(product, { origin: art.current })}
            aria-label={`Tambah ${product.name} ke keranjang dengan pilihan standar`}
            className="pointer-events-auto grid size-8 place-items-center rounded-full bg-espresso text-cream transition hover:bg-espresso-soft active:scale-90"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
    </motion.li>
  );
}
