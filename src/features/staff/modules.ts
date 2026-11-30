import { BarChart3, Boxes, ChefHat, ClipboardList, Cuboid, LayoutGrid, MonitorSmartphone, Settings, Users } from 'lucide-react';

export interface StaffModule {
  slug: string;
  label: string;
  icon: typeof ClipboardList;
  phase: 1 | 2 | 3 | 4;
  status: 'live' | 'planned';
  scope: string[];
}

/** Single source for the staff sidebar and the roadmap placeholders. */
export const STAFF_MODULES: StaffModule[] = [
  {
    slug: 'orders',
    label: 'Pesanan',
    icon: ClipboardList,
    phase: 1,
    status: 'live',
    scope: ['Antrean pesanan dari QR meja', 'Ubah status Menunggu → Diproses → Siap → Selesai', 'Konfirmasi pembayaran di kasir'],
  },
  {
    slug: 'pos',
    label: 'Kasir POS',
    icon: MonitorSmartphone,
    phase: 2,
    status: 'planned',
    scope: ['Katalog + panel order (layout tablet/desktop)', 'Dine-in & takeaway, pilih meja', 'Diskon, voucher, split bill', 'Pembayaran tunai/EDC/QRIS via gateway', 'Pratinjau & cetak struk (ESC/POS / Web Bluetooth)'],
  },
  {
    slug: 'kitchen',
    label: 'Kitchen Display',
    icon: ChefHat,
    phase: 2,
    status: 'planned',
    scope: ['Tiket per stasiun (bar / pastry)', 'Timer SLA & warna prioritas', 'Bump / recall, mode layar sentuh', 'Real-time via WebSocket'],
  },
  {
    slug: 'tables',
    label: 'Meja & QR',
    icon: LayoutGrid,
    phase: 2,
    status: 'planned',
    scope: ['Denah meja & status okupansi', 'Generate & rotasi token QR bertanda tangan', 'Cetak QR siap tempel', 'Gabung / pindah meja'],
  },
  {
    slug: 'products',
    label: 'Produk & Aset 3D',
    icon: Cuboid,
    phase: 3,
    status: 'planned',
    scope: ['CRUD produk, kategori, modifier & harga', 'Upload GLB/USDZ, validasi kontrak node', 'Optimasi otomatis (Draco/Meshopt, KTX2)', 'Editor binding visual per opsi'],
  },
  {
    slug: 'inventory',
    label: 'Inventori',
    icon: Boxes,
    phase: 3,
    status: 'planned',
    scope: ['Bahan baku & resep (BOM)', 'Pengurangan stok otomatis per order', 'Stok minimum & notifikasi', 'Stock opname & penerimaan barang'],
  },
  {
    slug: 'analytics',
    label: 'Laporan',
    icon: BarChart3,
    phase: 4,
    status: 'planned',
    scope: ['Penjualan harian/jam/produk', 'Engagement 3D → konversi', 'Ekspor CSV / PDF', 'Rekap shift kasir'],
  },
  {
    slug: 'staff',
    label: 'Staf & Peran',
    icon: Users,
    phase: 3,
    status: 'planned',
    scope: ['Login staf & PIN kasir', 'RBAC: owner, manager, kasir, barista', 'Audit log aksi sensitif (void, diskon)'],
  },
  {
    slug: 'settings',
    label: 'Pengaturan Outlet',
    icon: Settings,
    phase: 3,
    status: 'planned',
    scope: ['Profil outlet, jam operasional', 'Pajak (PB1) & service charge', 'Metode pembayaran aktif', 'Multi-outlet'],
  },
];
