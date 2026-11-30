# HEXA Interactive POS — Ruang Kopi

Interactive 3D menu & POS for coffee shops. React 19 · Vite 7 · TypeScript · Tailwind v4 · shadcn/ui · React Three Fiber/Drei · Three.js · Framer Motion · Zustand · React Router 7 · Lucide.

```bash
npm install
npm run dev            # http://localhost:5173
npm test               # 26 unit tests (domain, services, experience engine)
npm run build          # type-check + production build
npm run assets:models    # re-bake placeholder GLBs (with baked detail textures) into public/models
npm run assets:validate  # QA every GLB: contract nodes, real-world scale, budget
npm run assets:optimize -- in.glb out.glb   # weld/dedup/meshopt for a new model
```

**Try the full loop:** open `/` → pick a table (or open `/t/RK04-5FA4` as if you scanned the QR on table 04) → open a product, rotate/zoom it and change options → add to cart → checkout → place the order. Then open `/staff/orders` **in another tab** and advance the status. The customer's tracking page updates live.

## What is real, what is simulated

| Feature | Status | Notes |
|---|---|---|
| 3D viewer (rotate 360°, pinch/wheel zoom, keyboard, auto-rotate) | ✅ Real | R3F + camera-controls, lazy-loaded, paused when off-screen |
| GLB loading + live configurator | ✅ Real | `useGLTF` + meshopt; options animate named nodes and materials |
| **Photoreal product models** | ⚠️ **Placeholder** | GLBs are *baked from procedural shapes* with procedural detail textures (`npm run assets:models`). They look polished but are **not photographic**. A validated pipeline for real models is ready: see `docs/ASSET_GUIDE.md` (brief for a 3D artist, `assets:optimize`, `assets:validate`) |
| AR placement | ✅ Real, device-dependent | `<model-viewer>`: iOS Quick Look, Android WebXR (ARCore), Scene Viewer fallback. Exports *your configuration* to GLB on the device. Desktop shows a 3D preview + "not supported" |
| QR table entry `/t/:token` | ✅ Real routing / ⚠️ static tokens | Tokens are hard-coded and unsigned. Production tokens must be signed by the backend |
| In-app QR scanner `/scan` | ✅ Real where supported | Native `BarcodeDetector` (Chrome/Android). Falls back to the phone camera app or manual entry |
| Cart, pricing, PB1 tax | ✅ Real logic | Integer rupiah, PB1 10% applied after discount and service charge (see `src/domain/pricing.ts`) |
| Orders & real-time tracking | ⚠️ **Simulated backend** | `localStorage` + `BroadcastChannel`: live across tabs in **one browser**, not across devices |
| "Bayar di kasir" | ✅ Real flow | Staff confirms with **Tandai lunas** |
| QRIS | ⚠️ **Simulation** | The fake QR is labelled and can't be scanned. "Lunas (simulasi)" never means money moved |
| Staff auth / RBAC | ❌ None yet | The staff area is open (a demo banner says so) |
| Cashier POS, KDS, tables, products, inventory, analytics, staff, settings | 🗺️ Planned | Placeholders with scope in `/staff/*`. See ROADMAP.md |

Orders saved by the v0.1 prototype (`localStorage["orders"]`) are migrated automatically on first load.

![Customer flow](docs/mobile-flow.png)

See **ARCHITECTURE.md** for the structure and the Experience Engine, and **ROADMAP.md** for phases.

## Deploy (Vercel)
1. vercel.com → **Add New → Project** → import `designhexa/hexa-interactive-pos` (Vercel's GitHub app needs access to this private repo).
2. Production branch: `main`. Framework preset: Vite (already set in `vercel.json`). No environment variables are required.
3. Only `main` is deployed (`git.deploymentEnabled`); other branches and PRs do not create previews. `vercel.json` provides the SPA fallback (so `/menu`, `/t/:token`, `/staff/orders` work on refresh), long-lived caching for hashed assets and GLBs, and a Permissions-Policy that allows camera (QR scan) and AR.

> The deployed demo still uses the simulated backend: orders live in each visitor's own browser (see "What is real, what is simulated"). Do not present it to customers as a live ordering system until Phase 2.
