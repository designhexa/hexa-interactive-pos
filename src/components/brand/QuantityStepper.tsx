import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = 'md',
  label = 'Jumlah',
  className,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md';
  label?: string;
  className?: string;
}) {
  const btn = cn(
    'grid place-items-center rounded-full transition active:scale-90 disabled:opacity-35',
    size === 'sm' ? 'size-7' : 'size-9',
  );
  return (
    <div role="group" aria-label={label} className={cn('inline-flex items-center gap-1 rounded-full bg-latte-soft p-1', className)}>
      <button type="button" className={cn(btn, 'border border-espresso/30')} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Kurangi">
        <Minus className="size-3.5" />
      </button>
      <output aria-live="polite" className={cn('min-w-7 text-center font-semibold tabular-nums', size === 'sm' ? 'text-sm' : 'text-base')}>
        {value}
      </output>
      <button type="button" className={cn(btn, 'bg-espresso text-cream')} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Tambah">
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
