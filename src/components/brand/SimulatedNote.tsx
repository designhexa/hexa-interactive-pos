import { FlaskConical } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

/** Consistent marker for anything that is a simulation, not a real integration. */
export function SimulatedBadge({ children = 'Simulasi', className }: { children?: React.ReactNode; className?: string }) {
  return (
    <Badge variant="simulated" className={className}>
      <FlaskConical aria-hidden /> {children}
    </Badge>
  );
}

export function SimulatedNote({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn('flex gap-2 rounded-2xl border border-dashed border-caramel-deep/40 bg-caramel/5 p-3 text-xs leading-relaxed text-caramel-deep', className)}>
      <FlaskConical className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
