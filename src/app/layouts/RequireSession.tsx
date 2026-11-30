import { Navigate, useLocation } from 'react-router-dom';
import { useSessionStore } from '@/stores/sessionStore';

/** Checkout needs to know where the order goes (table or takeaway). */
export function RequireSession({ children }: { children: React.ReactNode }) {
  const session = useSessionStore((s) => s.session);
  const location = useLocation();
  if (!session) return <Navigate to="/" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}
