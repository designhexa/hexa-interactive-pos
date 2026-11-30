import { Skeleton } from '@/components/ui/skeleton';

export function RouteFallback() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 p-5" aria-busy="true" aria-label="Memuat halaman">
      <Skeleton className="h-56 rounded-[28px]" />
      <Skeleton className="h-6 w-1/2" />
      <Skeleton className="h-24" />
    </div>
  );
}
