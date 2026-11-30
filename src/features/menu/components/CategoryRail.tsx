import { Heart, LayoutGrid } from 'lucide-react';
import { productById } from '@/data/catalog';
import type { Category, CategoryId } from '@/domain/types';
import { getExperience, ProductArt } from '@/experience';
import { cn } from '@/lib/utils';

export type CategoryFilter = CategoryId | 'all' | 'favorites';

/** Round category icons, as in the brand reference ("Hot Drinks · Iced · Latte · Frappe"). */
export function CategoryRail({
  categories,
  value,
  onChange,
}: {
  categories: Category[];
  value: CategoryFilter;
  onChange: (v: CategoryFilter) => void;
}) {
  const items: { id: CategoryFilter; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'Semua 3D', icon: <LayoutGrid className="size-6" /> },
    ...categories.map((c) => {
      const p = productById(c.iconProductId)!;
      return { id: c.id as CategoryFilter, label: c.label, icon: <ProductArt descriptor={getExperience(p.experienceId)} className="size-11" /> };
    }),
    { id: 'favorites', label: 'Favorit', icon: <Heart className="size-6" /> },
  ];

  return (
    <div role="radiogroup" aria-label="Kategori menu" className="no-scrollbar -mx-4 mt-4 flex gap-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      {items.map((it) => {
        const active = value === it.id;
        return (
          <button
            key={it.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(it.id)}
            className="group flex w-[72px] shrink-0 flex-col items-center gap-2 outline-none"
          >
            <span
              className={cn(
                'grid size-[64px] place-items-center rounded-full border-2 transition duration-300 group-focus-visible:ring-[3px] group-focus-visible:ring-ring/40',
                active ? 'border-espresso bg-espresso text-cream shadow-[var(--shadow-lift)]' : 'border-espresso/80 bg-transparent text-espresso group-hover:bg-latte-soft',
              )}
            >
              {it.icon}
            </span>
            <span className={cn('text-xs', active ? 'font-semibold' : 'font-medium text-espresso/80')}>{it.label}</span>
          </button>
        );
      })}
    </div>
  );
}
