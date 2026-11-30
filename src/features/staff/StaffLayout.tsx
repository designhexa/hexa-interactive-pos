import { Coffee, LogOut, ShieldAlert } from 'lucide-react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { OUTLET } from '@/data/outlet';
import { cn } from '@/lib/utils';
import { STAFF_MODULES } from './modules';

export default function StaffLayout() {
  const today = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <div className="min-h-svh bg-[#f7f5f0] lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="border-b border-border bg-white lg:sticky lg:top-0 lg:h-svh lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-3 px-5 py-4 lg:py-6">
          <Coffee className="size-6" />
          <div>
            <p className="font-bold leading-tight">{OUTLET.shortName}</p>
            <p className="text-xs text-muted-foreground">{today}</p>
          </div>
        </div>
        <nav aria-label="Modul staf" className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:px-0">
          {STAFF_MODULES.map((m) => (
            <NavLink
              key={m.slug}
              to={`/staff/${m.slug}`}
              className={({ isActive }) =>
                cn(
                  'flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition lg:rounded-none lg:px-6',
                  isActive ? 'bg-espresso-soft font-semibold text-cream' : 'text-muted-foreground hover:bg-latte-soft hover:text-espresso',
                )
              }
            >
              <m.icon className="size-[18px]" />
              <span>{m.label}</span>
              {m.status === 'planned' && (
                <Badge variant="muted" className="ml-auto hidden text-[9px] lg:inline-flex">
                  Fase {m.phase}
                </Badge>
              )}
            </NavLink>
          ))}
          <Link to="/menu" className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-destructive hover:bg-destructive/5 lg:mt-4 lg:rounded-none lg:px-6">
            <LogOut className="size-[18px]" /> Ke menu pelanggan
          </Link>
        </nav>
      </aside>
      <div className="min-w-0">
        <div className="flex items-center gap-2 border-b border-dashed border-caramel/40 bg-caramel/5 px-5 py-2 text-xs text-caramel-deep">
          <ShieldAlert className="size-4 shrink-0" />
          Mode demo: belum ada login staf / RBAC. Data tersimpan di browser ini (localStorage).
        </div>
        <Outlet />
      </div>
    </div>
  );
}
