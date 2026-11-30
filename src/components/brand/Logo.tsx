import { cn } from '@/lib/utils';

export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <span
      className={cn(
        'inline-grid place-items-center rounded-xl px-2.5 py-2 text-[13px] font-extrabold leading-[0.9] tracking-tight',
        inverted ? 'bg-cream/15 text-cream' : 'bg-latte text-espresso',
        className,
      )}
      aria-label="Ruang Kopi"
    >
      <span aria-hidden>
        ruang
        <br />
        kopi.
      </span>
    </span>
  );
}
