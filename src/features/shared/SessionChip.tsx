import { MapPin, ShoppingBasket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { sessionLabel, useSessionStore } from '@/stores/sessionStore';

export function SessionChip({ className, tone = 'light' }: { className?: string; tone?: 'light' | 'dark' }) {
  const session = useSessionStore((s) => s.session);
  const Icon = session?.mode === 'takeaway' ? ShoppingBasket : MapPin;
  return (
    <Link
      to="/"
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition',
        tone === 'light' ? 'bg-cream/15 text-cream backdrop-blur-md hover:bg-cream/25' : 'bg-[#f4e3bb] text-[#846025]',
        className,
      )}
      aria-label={`${sessionLabel(session)} — ubah`}
    >
      <Icon className="size-3" aria-hidden />
      {sessionLabel(session)}
    </Link>
  );
}
