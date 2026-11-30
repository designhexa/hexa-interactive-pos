# Panduan Aset 3D (GLB) — untuk 3D artist

Model yang ada di `public/models/` adalah **placeholder prosedural** (dibuat dari kode, bukan fotorealistis). Dokumen ini menjelaskan cara menggantinya dengan model fotorealistis tanpa mengubah kode.

## 1. Alur singkat
```
Blender / photogrammetry  →  export GLB  →  npm run assets:optimize  →  npm run assets:validate
        →  simpan sebagai public/models/<experience-id>.glb  →  set assetQuality: 'photoreal' di registry
```
`<experience-id>` ada di `src/experience/assets/registry.ts`, misalnya `iced-caramel-macchiato`, `hot-cappuccino`, `butter-croissant`.

## 2. Aturan wajib
| Aturan | Nilai |
|---|---|
| Skala | **1 unit = 5 cm**. Gelas minuman ≈ 2,6 unit (13 cm). Pivot di tengah dasar objek (y = 0 di meja) |
| Arah | Y ke atas. Hadap depan bebas (kamera berputar 360°) |
| Format | GLB 2.0, PBR metallic-roughness |
| Kompresi mesh | `EXT_meshopt_compression` (jangan Draco: butuh unduhan decoder tambahan) |
| Tekstur | Maks 2048 px, pangkat dua. Ideal 1024 px, KTX2 |
| Ukuran file | ≤ 1,5 MB (target 600 KB–1 MB) |
| Segitiga | ≤ 60.000 (target 20–40 rb) |
| Animasi | Tidak dipakai |

## 3. Kontrak nama node dan material
Konfigurator mencari objek **berdasarkan nama**. Nama harus persis sama (huruf besar/kecil berpengaruh).

**Gelas dingin** (`iced-cup`)
| Node | Fungsi |
|---|---|
| `Glass` | Gelas (material `M_Glass`, transmission/alpha) |
| `Liquid_Base` | Lapisan susu / bawah (material `M_Liquid_Base`) → warna berubah saat pilih Oat Milk |
| `Liquid_Mid` | Lapisan peralihan (opsional, `M_Liquid_Mid`) |
| `Liquid_Top` | Lapisan espresso / matcha. **Harus node kosong (empty) sebagai induk mesh**, pivotnya di permukaan cairan. Skala-Y-nya dianimasikan saat Double Shot (`M_Liquid_Top`) |
| `Ice_0` … `Ice_9` | Es batu, masing-masing **empty** sebagai induk mesh (`M_Ice`). Diskalakan ke 0 saat pilih Less/No Ice |
| `Drizzle` | Grup saus (caramel / gula aren / cokelat) di dinding gelas (`M_Accent`). Disembunyikan bila tidak berlaku |
| `Straw` | Sedotan (opsional) |

**Cangkir panas** (`hot-mug`): `Vessel`, `Plate`, `Liquid_Top` (`M_Liquid_Top`), `Liquid_Base` (`M_Liquid_Base`), `Foam` (latte art, `M_Foam`).

**Pastry** (`croissant`, `pain-au-chocolat`): `Pastry` (induk), material `M_Crust`; pain au chocolat juga butuh node `Chocolate` dengan material `M_Chocolate`. Piring (`Plate`) opsional.

> **Penting:** konfigurator mewarnai material lewat `material.color`. Beri tekstur base color yang **netral/abu-abu** (detail saja) bila ingin warna tetap mengikuti pilihan pelanggan. Tekstur base color berwarna penuh akan dikalikan dengan warna tersebut. Untuk menonaktifkan pewarnaan pada sebuah material, jangan beri nama sesuai kontrak (misalnya `M_Plate`).

Daftar lengkap ada di `src/experience/core/contract.ts` (`NODE`, `MATERIAL`, `REQUIRED_NODES`).

## 4. Tips Blender
1. Atur Scene Units: Unit Scale `0.05`, lalu model dalam satuan Blender = unit game.
2. Beri nama objek dan material persis sesuai tabel. Pastikan `Liquid_Top` dan `Ice_n` berupa **Empty** yang menjadi parent mesh-nya.
3. Cairan: bentuk mesh mengikuti bagian dalam gelas (sisakan celah ≈ 1 mm agar tidak z-fighting).
4. Bake: ambient occlusion ke tekstur, dan normal map dari mesh high-poly (remah croissant, busa).
5. Export: `File → Export → glTF 2.0 (.glb)`, centang *+Y Up*, *Apply Modifiers*, *Materials: Export*. Jangan aktifkan Draco.

## 5. Optimasi dan validasi
```bash
npm run assets:optimize -- raw/croissant.glb public/models/butter-croissant.glb
# tekstur KTX2 (disarankan untuk model fotorealistis, butuh toktx terpasang):
npx @gltf-transform/cli ktx2 public/models/butter-croissant.glb public/models/butter-croissant.glb --slots "baseColorTexture" --mode etc1s
npx @gltf-transform/cli ktx2 public/models/butter-croissant.glb public/models/butter-croissant.glb --slots "normalTexture,occlusionRoughnessMetalnessTexture" --mode uastc

npm run assets:validate                                   # semua model terdaftar
npm run assets:validate -- path/model.glb iced-cup        # satu file
```
Validator memeriksa: node wajib, material yang digerakkan konfigurator, skala nyata (cm), jumlah segitiga, ukuran file, ukuran tekstur, dan penggunaan Draco/animasi. Exit code 1 jika ada pelanggaran.

Saat `npm run dev`, console browser juga mencantumkan node kontrak yang hilang pada model yang dimuat.

## 6. Sumber model fotorealistis
- **Photogrammetry / scan**: foto produk asli dari 40–80 sudut, diproses dengan RealityCapture, Polycam atau Meshroom, lalu retopology + bake di Blender.
- **3D artist / studio**: berikan dokumen ini dan `src/experience/core/contract.ts` sebagai brief. Minta satu model per SKU.
- **Pustaka aset berlisensi**: periksa lisensi untuk penggunaan komersial dan pastikan nama node disesuaikan.

Setelah model terpasang, ubah `assetQuality` menjadi `'photoreal'` pada deskriptor di registry. iOS Quick Look memakai USDZ yang dibuat otomatis di perangkat, atau isi `iosModelUrl` jika ada USDZ buatan sendiri.
