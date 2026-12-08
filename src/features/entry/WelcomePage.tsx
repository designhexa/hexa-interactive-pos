import { motion } from 'framer-motion';
import { ArrowRight, Bot, LayoutDashboard, QrCode, ShoppingBasket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { SimulatedNote } from '@/components/brand/SimulatedNote';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { OUTLET } from '@/data/outlet';
import { TABLES, resolveTableToken } from '@/data/tables';
import { CharacterPicker, RobotView } from '@/features/characters/CharacterPicker';
import { useCharacter } from '@/stores/characterStore';
import { sessionLabel, useSessionStore } from '@/stores/sessionStore';

export default function WelcomePage() {
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/menu';
  const { session, startDineIn, startTakeaway } = useSessionStore();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const charId = useCharacter((c) => c.id);
  const [pickerOpen, setPickerOpen] = useState(false);
  useEffect(() => { if (!charId) setPickerOpen(true); }, [charId]);

  const enter = (input: string, source: 'manual' | 'demo') => {
    const t = resolveTableToken(input);
    if (!t) {
      setError('Nomor/kode meja tidak ditemukan.');
      return;
    }
    startDineIn(t, source);
    navigate(from, { replace: true });
  };

  return (
    <div className="min-h-svh">
      <section className="hero-gradient curve-br relative overflow-hidden px-6 pb-14 pt-[max(1.5rem,env(safe-area-inset-top))] text-cream">
        <div className="mx-auto flex max-w-xl items-center justify-between">
          <Logo inverted />
          <Link to="/staff" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-cream/85 hover:bg-cream/15">
            <LayoutDashboard className="size-4" /> Staf (demo)
          </Link>
        </div>
        <div className="mx-auto mt-8 grid max-w-xl grid-cols-[1fr_auto] items-end gap-4">
          <div>
            <p className="text-sm text-cream/75">Selamat datang di</p>
            <h1 className="mt-1 text-4xl font-bold leading-[1.05]">{OUTLET.name}</h1>
            <p className="mt-3 text-sm text-cream/75">Pindai QR di mejamu untuk mulai memesan — tanpa antre, langsung dari ponsel.</p>
          </div>
          <motion.div className="h-44 w-36" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }}>
            <RobotView id={charId ?? 'hexa-semangat'} />
          </motion.div>
        </div>
      </section>

      <main className="mx-auto max-w-xl space-y-6 px-5 py-8">
        <Button size="xl" variant="outline" className="w-full" onClick={() => setPickerOpen(true)}>
          <Bot className="size-5" /> {charId ? 'Ganti karakter' : 'Pilih karakter'}
        </Button>
        <CharacterPicker open={pickerOpen} onOpenChange={setPickerOpen} />
        {session && (
          <Button size="xl" className="w-full" onClick={() => navigate(from)}>
            Lanjutkan · {sessionLabel(session)} <ArrowRight className="ml-auto size-5" />
          </Button>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <Button asChild size="xl" variant={session ? 'outline' : 'default'} className="w-full">
            <Link to="/scan">
              <QrCode className="size-5" /> Pindai QR meja
            </Link>
          </Button>
          <Button
            size="xl"
            variant="outline"
            className="w-full"
            onClick={() => {
              startTakeaway();
              navigate(from, { replace: true });
            }}
          >
            <ShoppingBasket className="size-5" /> Takeaway
          </Button>
        </div>

        <form
          className="rounded-3xl bg-white p-5 shadow-[var(--shadow-soft)]"
          onSubmit={(e) => {
            e.preventDefault();
            enter(code, 'manual');
          }}
        >
          <label htmlFor="table-code" className="text-sm font-semibold">
            Atau masukkan nomor meja
          </label>
          <div className="mt-2 flex gap-2">
            <Input
              id="table-code"
              inputMode="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setError(null);
              }}
              placeholder="mis. 04 atau RK04-XXXX"
              aria-invalid={!!error}
              aria-describedby={error ? 'table-error' : undefined}
            />
            <Button type="submit" disabled={!code.trim()}>
              Masuk
            </Button>
          </div>
          {error && (
            <p id="table-error" role="alert" className="mt-2 text-xs text-destructive">
              {error}
            </p>
          )}
        </form>

        <section aria-labelledby="demo-tables">
          <h2 id="demo-tables" className="text-sm font-semibold">
            Demo: buka sebagai meja
          </h2>
          <div className="mt-3 grid grid-cols-6 gap-2">
            {TABLES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => enter(t.token, 'demo')}
                className="rounded-2xl border border-border bg-white py-2.5 text-sm font-semibold transition hover:border-espresso active:scale-95"
                title={`${t.area} · ${t.seats} kursi · QR /t/${t.token}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <SimulatedNote className="mt-3">
            Token QR meja masih statis di aplikasi (contoh URL: /t/{TABLES[3].token}). Di produksi token diterbitkan & ditandatangani backend dan dapat dirotasi.
          </SimulatedNote>
        </section>
      </main>
    </div>
  );
}
