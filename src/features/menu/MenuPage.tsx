import { motion } from 'framer-motion';
import { Heart, LayoutDashboard, Search, Sparkles, X } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { CATEGORIES, PRODUCTS, productById } from '@/data/catalog';
import { OUTLET } from '@/data/outlet';
import { getExperience, preloadStage, ProductArt } from '@/experience';
import { CartBar } from '@/features/cart/CartBar';
import { ActiveOrderPill } from '@/features/shared/ActiveOrderPill';
import { CartButton } from '@/features/shared/CartButton';
import { SessionChip } from '@/features/shared/SessionChip';
import { cn } from '@/lib/utils';
import { useFavorites } from '@/stores/favoritesStore';
import { CategoryRail, type CategoryFilter } from './components/CategoryRail';
import { ProductCard } from './components/ProductCard';

function useScrolled(threshold = 64) {
  const [scrolled, set] = useState(false);
  useEffect(() => {
    const on = () => set(window.scrollY > threshold);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [threshold]);
  return scrolled;
}

export default function MenuPage() {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');
  const q = useDeferredValue(query.trim().toLowerCase());
  const favorites = useFavorites((s) => s.ids);
  const scrolled = useScrolled();
  const featured = productById('caramel-macchiato-iced')!;

  // Warm the 3D chunk while the customer browses (idle, after first paint).
  useEffect(() => {
    const id = window.setTimeout(() => void preloadStage(), 1500);
    return () => window.clearTimeout(id);
  }, []);

  const list = useMemo(
    () =>
      PRODUCTS.filter((p) => {
        if (filter === 'favorites' && !favorites.includes(p.id)) return false;
        if (filter !== 'all' && filter !== 'favorites' && p.categoryId !== filter) return false;
        return !q || `${p.name} ${p.description} ${p.tags.join(' ')}`.toLowerCase().includes(q);
      }),
    [filter, q, favorites],
  );

  return (
    <div className="pb-32">
      {/* Sticky bar: transparent over the hero, cream once scrolled */}
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-30 transition-colors duration-300',
          scrolled ? 'border-b border-border/70 bg-cream/85 backdrop-blur-xl' : 'bg-transparent',
        )}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Logo inverted={!scrolled} className="transition-colors" />
          <div className="min-w-0 flex-1">
            <p className={cn('truncate text-sm font-bold transition-colors', scrolled ? 'text-espresso' : 'text-cream')}>{OUTLET.name}</p>
            <SessionChip tone={scrolled ? 'dark' : 'light'} className="mt-0.5" />
          </div>
          <Link
            to="/staff"
            className={cn(
              'hidden items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition sm:inline-flex',
              scrolled ? 'text-espresso hover:bg-latte-soft' : 'text-cream/90 hover:bg-cream/15',
            )}
          >
            <LayoutDashboard className="size-4" /> Kasir (demo)
          </Link>
          <CartButton tone={scrolled ? 'dark' : 'light'} />
        </div>
      </header>

      {/* Hero */}
      <section className="hero-gradient curve-br relative overflow-hidden pt-16 text-cream">
        <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-end gap-2 px-5 pb-10 pt-6 sm:px-6 sm:pb-14">
          <div className="max-w-md">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cream/70">The interactive menu</p>
            <h1 className="mt-3 text-[34px] font-bold leading-[1.02] sm:text-5xl lg:text-6xl">
              Good coffee.
              <br />
              Better moments.
            </h1>
            <p className="mt-3 max-w-xs text-[13px] text-cream/75 sm:text-sm">Temukan favoritmu dalam pengalaman 3D — putar, perbesar, dan racik sesuai selera.</p>
            <Link
              to={`/menu/${featured.id}`}
              onPointerEnter={() => void preloadStage()}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2.5 text-xs font-bold text-espresso shadow-[var(--shadow-lift)] transition hover:bg-white active:scale-95"
            >
              <Sparkles className="size-4 text-caramel" /> Coba {featured.name} dalam 3D
            </Link>
          </div>
          <motion.div
            aria-hidden
            className="w-28 drop-shadow-[0_24px_30px_rgba(0,0,0,0.35)] sm:w-48 lg:w-56"
            animate={{ y: [0, -8, 0], rotate: [-2, 2, -2] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ProductArt descriptor={getExperience(featured.experienceId)} className="w-full" />
          </motion.div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative z-10 -mt-6 sm:-mt-7">
          <label className="mx-auto flex max-w-xl items-center gap-3 rounded-full border border-espresso/70 bg-white px-5 py-3 shadow-[var(--shadow-soft)] focus-within:ring-[3px] focus-within:ring-ring/30">
            <span className="sr-only">Cari menu</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari menu favorit…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            {query ? (
              <button type="button" onClick={() => setQuery('')} aria-label="Hapus pencarian" className="text-muted-foreground">
                <X className="size-4" />
              </button>
            ) : (
              <Search className="size-[18px] shrink-0" strokeWidth={2.6} aria-hidden />
            )}
          </label>
        </div>

        <div className="mt-5 max-w-xl">
          <ActiveOrderPill />
        </div>

        <h2 className="mt-7 text-center text-xl font-semibold sm:text-left">Kategori</h2>
        <CategoryRail categories={CATEGORIES} value={filter} onChange={setFilter} />

        <section aria-labelledby="menu-heading" className="mt-6">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 id="menu-heading" className="text-base font-semibold">
              {filter === 'all' ? 'Semua menu' : filter === 'favorites' ? 'Favoritmu' : CATEGORIES.find((c) => c.id === filter)?.label}
            </h2>
            <span className="text-xs text-muted-foreground" aria-live="polite">
              {list.length} menu
            </span>
          </div>
          {list.length ? (
            <motion.ul layout className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </motion.ul>
          ) : (
            <div className="grid place-items-center rounded-3xl border border-dashed border-latte py-14 text-center text-sm text-muted-foreground">
              {filter === 'favorites' ? (
                <>
                  <Heart className="mb-2 size-6" /> Belum ada favorit. Ketuk ikon hati pada menu.
                </>
              ) : (
                <>Tidak ada menu untuk “{query}”.</>
              )}
            </div>
          )}
        </section>
        <p className="mt-10 text-center text-[11px] text-muted-foreground">Data menu, harga & kalori adalah data contoh (demo).</p>
      </main>
      <CartBar />
    </div>
  );
}
