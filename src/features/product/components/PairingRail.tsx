import { Plus } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { PRODUCTS } from '@/data/catalog';
import type { Product } from '@/domain/types';
import { getExperience, ProductArt } from '@/experience';
import { useAddToCart } from '@/features/cart/useAddToCart';
import { rp } from '@/lib/format';

/** Simple upsell: pastries pair with drinks and vice versa. */
export function PairingRail({ exclude }: { exclude: string }) {
  const current = PRODUCTS.find((p) => p.id === exclude);
  const wantPastry = current?.categoryId !== 'pastry';
  const items = PRODUCTS.filter((p) => p.id !== exclude && (p.categoryId === 'pastry') === wantPastry).slice(0, 4);
  return (
    <section className="mt-9" aria-labelledby="pairing">
      <h2 id="pairing" className="text-base font-semibold">
        Cocok dipadukan
      </h2>
      <ul className="no-scrollbar -mx-5 mt-3 flex gap-3 overflow-x-auto px-5 lg:mx-0 lg:px-0">
        {items.map((p) => (
          <PairingItem key={p.id} product={p} />
        ))}
      </ul>
    </section>
  );
}

function PairingItem({ product }: { product: Product }) {
  const art = useRef<HTMLDivElement>(null);
  const add = useAddToCart();
  return (
    <li className="relative w-36 shrink-0 rounded-[20px] bg-white p-2.5 shadow-[var(--shadow-soft)]">
      <Link to={`/menu/${product.id}`} className="block">
        <div ref={art} className="grid aspect-square place-items-center rounded-2xl bg-latte-soft">
          <ProductArt descriptor={getExperience(product.experienceId)} className="size-[80%]" />
        </div>
        <p className="mt-2 line-clamp-1 text-[13px] font-semibold">{product.name}</p>
        <p className="text-xs text-muted-foreground">{rp(product.basePrice)}</p>
      </Link>
      <button
        type="button"
        onClick={() => add(product, { origin: art.current })}
        aria-label={`Tambah ${product.name}`}
        className="absolute bottom-2.5 right-2.5 grid size-8 place-items-center rounded-full bg-espresso text-cream active:scale-90"
      >
        <Plus className="size-4" />
      </button>
    </li>
  );
}
