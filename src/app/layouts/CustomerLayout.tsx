import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';

export function CustomerLayout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return (
    <div className="min-h-svh bg-background">
      <Outlet />
    </div>
  );
}
