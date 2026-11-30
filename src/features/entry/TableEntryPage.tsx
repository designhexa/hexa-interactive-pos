import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { resolveTableToken } from '@/data/tables';
import { useSessionStore } from '@/stores/sessionStore';

/** Landing route printed in each table QR: /t/<token>. */
export default function TableEntryPage() {
  const { token = '' } = useParams();
  const table = resolveTableToken(token);
  const start = useSessionStore((s) => s.startDineIn);

  useEffect(() => {
    if (table) start(table, 'qr');
  }, [table, start]);

  if (table) return <Navigate to="/menu" replace />;
  return (
    <div className="grid min-h-svh place-items-center p-6 text-center">
      <div className="max-w-sm">
        <h1 className="text-2xl font-bold">Kode meja tidak dikenali</h1>
        <p className="mt-2 text-sm text-muted-foreground">QR “{token}” tidak valid atau sudah diganti. Minta bantuan staf, atau masukkan nomor meja secara manual.</p>
        <Button asChild className="mt-6">
          <Link to="/">Pilih meja</Link>
        </Button>
      </div>
    </div>
  );
}
