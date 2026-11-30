import { CircleDashed } from 'lucide-react';
import { Navigate, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { STAFF_MODULES } from './modules';

export default function PlannedModulePage() {
  const { module } = useParams();
  const m = STAFF_MODULES.find((x) => x.slug === module);
  if (!m) return <Navigate to="/staff/orders" replace />;
  return (
    <div className="mx-auto max-w-2xl p-6 lg:p-10">
      <Badge variant="caramel">Direncanakan · Fase {m.phase}</Badge>
      <h1 className="mt-3 flex items-center gap-3 text-3xl font-bold">
        <m.icon className="size-7" /> {m.label}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">Modul ini belum diimplementasikan. Cakupan yang direncanakan:</p>
      <ul className="mt-5 space-y-2">
        {m.scope.map((s) => (
          <li key={s} className="flex items-start gap-3 rounded-2xl bg-white p-4 text-sm shadow-[var(--shadow-soft)]">
            <CircleDashed className="mt-0.5 size-4 shrink-0 text-caramel" /> {s}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs text-muted-foreground">Lihat ROADMAP.md untuk urutan & ketergantungan.</p>
    </div>
  );
}
