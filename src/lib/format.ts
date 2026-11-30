const idr = new Intl.NumberFormat('id-ID');

/** Format an integer rupiah amount, e.g. 32000 → "Rp 32.000". */
export const rp = (n: number) => `Rp ${idr.format(Math.round(n))}`;

export const timeOf = (iso: string) =>
  new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

export const shortId = (id: string) => id.slice(-6).toUpperCase();
