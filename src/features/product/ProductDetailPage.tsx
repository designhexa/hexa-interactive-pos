import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Box, Check, Flame, Heart, Plus } from 'lucide-react';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { QuantityStepper } from '@/components/brand/QuantityStepper';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CATEGORIES, MODIFIER_GROUPS, productById } from '@/data/catalog';
import { resolveSelections, unitPrice } from '@/domain/pricing';
import { ARDialog, getExperience, hasWebGL, ProductArt, ProductStage, resolveVisualState } from '@/experience';
import { useAddToCart } from '@/features/cart/useAddToCart';
import { CartButton } from '@/features/shared/CartButton';
import { rp } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useFavorites } from '@/stores/favoritesStore';
import { ModifierPicker } from './components/ModifierPicker';
import { PairingRail } from './components/PairingRail';

export default function ProductDetailPage() {
  const { productId = '' } = useParams();
  const product = productById(productId);
  if (!product) return <Navigate to="/menu" replace />;
  // Remount per product so local configuration resets (v0.1 reset qty on select).
  return <ProductDetail key={product.id} productId={product.id} />;
}

function ProductDetail({ productId }: { productId: string }) {
  const product = productById(productId)!;
  const navigate = useNavigate();
  const descriptor = getExperience(product.experienceId);
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');
  const [arOpen, setArOpen] = useState(false);
  const [added, setAdded] = useState(0);
  const addBtnDesktop = useRef<HTMLButtonElement>(null);
  const addBtnMobile = useRef<HTMLButtonElement>(null);
  const addToCart = useAddToCart();
  const fav = useFavorites((s) => s.ids.includes(product.id));
  const toggleFav = useFavorites((s) => s.toggle);
  const webgl = useMemo(hasWebGL, []);

  // Business: price. Experience: visuals. Both derive from the same selections.
  const selections = useMemo(() => resolveSelections(product, MODIFIER_GROUPS, chosen), [product, chosen]);
  const price = unitPrice(product.basePrice, selections);
  const chosenOptions = useMemo(() => selections.map((s) => ({ groupId: s.groupId, optionId: s.optionId })), [selections]);
  const visual = useMemo(() => resolveVisualState(descriptor, chosenOptions), [descriptor, chosenOptions]);
  const category = CATEGORIES.find((c) => c.id === product.categoryId);

  const onAdd = () => {
    // Fly from whichever add button is actually visible.
    const origin = addBtnDesktop.current?.offsetParent ? addBtnDesktop.current : addBtnMobile.current;
    addToCart(product, { chosen, qty, note, origin });
    setQty(1);
    setNote('');
    setAdded((n) => n + 1);
  };

  const arButton = (
    <Button variant="glass" size="sm" onClick={() => setArOpen(true)} className="h-9">
      <Box className="size-4" /> Lihat di meja (AR)
    </Button>
  );

  return (
    <div className="pb-36 lg:pb-12">
      <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[1.15fr_1fr] lg:gap-10 lg:px-6 lg:pt-6">
        {/* Stage */}
        <div className="relative lg:sticky lg:top-6 lg:self-start">
          <div className="stage-gradient curve-br relative h-[54svh] min-h-[340px] overflow-hidden lg:h-[min(78svh,720px)] lg:rounded-[32px]">
            {webgl ? (
              <Suspense fallback={<StageFallback descriptor={descriptor} visual={visual} loading />}>
                <ProductStage descriptor={descriptor} chosen={chosenOptions} className="absolute inset-0" actions={arButton} />
              </Suspense>
            ) : (
              <StageFallback descriptor={descriptor} visual={visual} />
            )}
            <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4 pt-[max(1rem,env(safe-area-inset-top))]">
              <Button variant="glass" size="icon" onClick={() => (history.length > 1 ? navigate(-1) : navigate('/menu'))} aria-label="Kembali">
                <ArrowLeft className="size-5" />
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="glass"
                  size="icon"
                  onClick={() => toggleFav(product.id)}
                  aria-pressed={fav}
                  aria-label={fav ? 'Hapus dari favorit' : 'Tambah ke favorit'}
                >
                  <Heart className={cn('size-5', fav && 'fill-cream')} />
                </Button>
                <CartButton />
              </div>
            </div>
          </div>
        </div>

        {/* Configuration */}
        <div className="px-5 pt-6 lg:px-0 lg:pt-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-caramel-deep">{category?.label} · Signature menu</p>
              <h1 className="mt-1.5 text-[28px] font-bold leading-tight sm:text-4xl">{product.name}</h1>
            </div>
            <motion.p key={price} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="shrink-0 whitespace-nowrap pt-7 text-xl font-bold tabular-nums sm:text-2xl" aria-live="polite">
              {rp(price)}
            </motion.p>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {product.tags.map((t) => (
              <Badge key={t} variant="caramel">
                {t}
              </Badge>
            ))}
            <Badge variant="muted">
              <Flame /> ± {product.kcal} kkal
            </Badge>
          </div>

          <Tabs defaultValue="desc" className="mt-5">
            <TabsList>
              <TabsTrigger value="desc">Deskripsi</TabsTrigger>
              <TabsTrigger value="ingredients">Komposisi</TabsTrigger>
            </TabsList>
            <TabsContent value="desc">
              <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p>
            </TabsContent>
            <TabsContent value="ingredients">
              <ul className="flex flex-wrap gap-1.5">
                {product.ingredients.map((i) => (
                  <li key={i} className="rounded-full bg-latte-soft px-3 py-1 text-xs">
                    {i}
                  </li>
                ))}
              </ul>
            </TabsContent>
          </Tabs>

          <div className="mt-5 space-y-5">
            {product.modifierGroupIds.map((gid) => (
              <ModifierPicker
                key={gid}
                group={MODIFIER_GROUPS[gid]}
                value={selections.find((s) => s.groupId === gid)!.optionId}
                onChange={(optionId) => setChosen((c) => ({ ...c, [gid]: optionId }))}
              />
            ))}
          </div>

          <label className="mt-6 block">
            <span className="text-sm font-semibold">
              Catatan untuk barista <span className="font-normal text-muted-foreground">(opsional)</span>
            </span>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={120} placeholder="Contoh: es dipisah" className="mt-2 min-h-16" />
          </label>

          {/* Desktop add bar (mobile uses the sticky bar below) */}
          <div className="mt-6 hidden items-center gap-3 lg:flex">
            <QuantityStepper value={qty} onChange={setQty} />
            <Button ref={addBtnDesktop} size="xl" className="flex-1" onClick={onAdd}>
              Tambah ke Keranjang · {rp(price * qty)}
            </Button>
          </div>
          <AddedToast count={added} />

          <PairingRail exclude={product.id} />
        </div>
      </div>

      {/* Mobile sticky add bar */}
      <div className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-cream/90 px-4 pt-3 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <QuantityStepper value={qty} onChange={setQty} />
          <Button ref={addBtnMobile} size="lg" className="h-13 flex-1 text-[15px]" onClick={onAdd}>
            <Plus className="size-4" /> Tambah · {rp(price * qty)}
          </Button>
        </div>
      </div>

      {arOpen && (
        <Suspense fallback={null}>
          <ARDialog open={arOpen} onOpenChange={setArOpen} descriptor={descriptor} state={visual} productName={product.name} />
        </Suspense>
      )}
    </div>
  );
}

function StageFallback({ descriptor, visual, loading }: { descriptor: ReturnType<typeof getExperience>; visual: ReturnType<typeof resolveVisualState>; loading?: boolean }) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <ProductArt descriptor={descriptor} state={visual} className={cn('w-[46%] max-w-64 drop-shadow-2xl', loading && 'animate-pulse')} title={descriptor.alt} />
      {!loading && (
        <p className="absolute bottom-4 rounded-full bg-espresso/30 px-3 py-1 text-[11px] text-cream backdrop-blur">Perangkat tidak mendukung WebGL — menampilkan ilustrasi.</p>
      )}
    </div>
  );
}

function AddedToast({ count }: { count: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!count) return;
    setShown(count);
    const t = window.setTimeout(() => setShown(0), 2600);
    return () => window.clearTimeout(t);
  }, [count]);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-40 flex justify-center lg:bottom-8">
      <AnimatePresence>
        {shown > 0 && (
          <motion.div
            key={shown}
            initial={{ y: 16, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="pointer-events-auto flex items-center gap-3 rounded-full bg-espresso py-2 pl-3 pr-2 text-sm text-cream shadow-[var(--shadow-lift)]"
          >
            <span className="grid size-6 place-items-center rounded-full bg-caramel">
              <Check className="size-3.5" />
            </span>
            Ditambahkan ke keranjang
            <Link to="/cart" className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-espresso">
              Lihat
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
