import { Check, Sparkles } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { hasWebGL } from '@/experience';
import { ROBOT_VARIANTS, getRobotVariant } from '@/experience/characters/buildRobot';
import { useCharacter } from '@/stores/characterStore';

export const RobotStage = lazy(() => import('@/experience/characters/RobotStage'));

export function RobotFallback({ id }: { id: string }) {
  const v = getRobotVariant(id);
  return (
    <svg viewBox="0 0 100 120" role="img" aria-label={v.name} className="h-full w-full">
      <circle cx="50" cy="26" r="4" fill={v.eye} /><rect x="48.5" y="26" width="3" height="10" fill={v.accent} />
      <ellipse cx="50" cy="52" rx="30" ry="24" fill={v.body} /><ellipse cx="50" cy="54" rx="22" ry="15" fill="#14110f" />
      <rect x="38" y="48" width="6" height="12" rx="3" fill={v.eye} /><rect x="56" y="48" width="6" height="12" rx="3" fill={v.eye} />
      <rect x="28" y="76" width="44" height="30" rx="20" fill={v.body} /><circle cx="50" cy="90" r="8" fill={v.accent} />
    </svg>
  );
}

export function RobotView({ id, interactive }: { id: string; interactive?: boolean }) {
  return hasWebGL() ? (
    <Suspense fallback={<RobotFallback id={id} />}><RobotStage id={id} interactive={interactive} /></Suspense>
  ) : <RobotFallback id={id} />;
}

export function CharacterPicker({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { id, choose } = useCharacter();
  const [sel, setSel] = useState(id ?? ROBOT_VARIANTS[0].id);
  const v = getRobotVariant(sel);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitle>Pilih karakter</DialogTitle>
        <DialogDescription>Pilih teman robotmu — ia akan menemanimu menjelajahi menu.</DialogDescription>
        <div className="h-64 rounded-3xl bg-cream/60"><RobotView id={sel} interactive /></div>
        <p className="text-center"><b>{v.name}</b><br /><span className="text-sm text-muted-foreground">{v.tagline}</span></p>
        <div role="radiogroup" aria-label="Karakter" className="grid grid-cols-3 gap-2">
          {ROBOT_VARIANTS.map((r) => (
            <button key={r.id} type="button" role="radio" aria-checked={sel === r.id} onClick={() => setSel(r.id)}
              className={`relative rounded-2xl border-2 p-2 text-[11px] font-semibold leading-tight transition ${sel === r.id ? 'border-espresso' : 'border-border'}`}>
              <span className="mx-auto mb-1 block size-9 rounded-full" style={{ background: `linear-gradient(135deg, ${r.body} 60%, ${r.accent} 60%)` }} />
              {r.name}
              {sel === r.id && <Check className="absolute right-1 top-1 size-3.5" />}
            </button>
          ))}
        </div>
        <Button size="xl" className="w-full" onClick={() => { choose(sel); onOpenChange(false); }}>
          <Sparkles className="size-5" /> Pilih {v.name}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
