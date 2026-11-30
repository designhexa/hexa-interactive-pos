# Development Roadmap

Legend: ✅ done · 🟡 partial/simulated · ⬜ planned

## Phase 1 — Foundation + Customer Experience (this delivery)
- ✅ Migrate from the single-file JSX prototype to a modular TypeScript architecture (domain / services / stores / experience / features)
- ✅ Tailwind v4 design tokens (Cream #FAF8F3, Espresso #29241E, Caramel #C39248, Latte #E8DDCA) + shadcn/ui primitives
- ✅ **Experience Engine**: descriptors, GLB node contract, configurator bindings, animator, device tiers, AR, 2D art
- ✅ Customer flow: welcome → QR table `/t/:token` / scanner / manual / takeaway → menu → 3D detail + customisation → animated add-to-cart → cart → checkout → payment choice → live tracking
- ✅ AR placement (Quick Look / WebXR / Scene Viewer) with the configured model
- ✅ Order board for staff (v0.1 cashier dashboard ported), cross-tab real-time, v0.1 data migration
- ✅ 26 unit tests; production build; meshopt GLB pipeline
- ✅ Asset pipeline: contract, procedural detail textures, `assets:validate` (QA), `assets:optimize`, `docs/ASSET_GUIDE.md`
- 🟡 Photoreal models (procedural placeholders shipped; need a 3D artist or photogrammetry per SKU)
- 🟡 Real-time (same-browser only), QRIS (simulation), table tokens (static)

## Phase 2 — Backend, Cashier POS, Kitchen Display
- ⬜ Backend API (e.g. NestJS/Fastify + PostgreSQL) implementing `OrderRepository` over HTTP + WebSocket/SSE (swap `LocalOrderRepository`, no UI changes)
- ⬜ Signed, rotatable table QR tokens. Table sessions validated server-side
- ⬜ **Cashier POS** (tablet/desktop, reference layout): catalogue grid + order panel, dine-in/takeaway, table picker, discounts/vouchers, split bill, cash/EDC/QRIS
- ⬜ Payment gateway (Midtrans / Xendit QRIS) with signed webhooks. The client is never the source of truth for "paid"
- ⬜ Receipt preview + printing (ESC/POS via Web Bluetooth/USB or print server), e-receipt link
- ⬜ **Kitchen Display System**: station routing (bar/pastry), SLA timers, bump/recall
- ⬜ Table management: floor plan, occupancy, merge/move
- ⬜ Staff login (PIN for cashiers) + basic roles
- ⬜ E2E tests (Playwright) for customer ↔ cashier ↔ KDS

## Phase 3 — Back-office & 3D Asset Management
- ⬜ Product, category and modifier CRUD. Price history
- ⬜ 3D asset manager: GLB/USDZ upload, contract validation, automatic gltf-transform optimisation (meshopt + KTX2), visual binding editor, poster render for lists
- ⬜ Commission/produce photoreal GLBs per SKU (photogrammetry or Blender), target ≤ 1.5 MB per model with KTX2
- ⬜ Inventory: ingredients, recipes/BOM, auto-deduction per order, low-stock alerts, stock opname
- ⬜ RBAC (owner/manager/cashier/barista) + audit log for voids and discounts
- ⬜ Outlet settings: tax/service, payment methods, opening hours, multi-outlet

## Phase 4 — Insight & Scale
- ⬜ Sales analytics (hour/product/channel), shift reports, CSV/PDF export
- ⬜ 3D engagement analytics (rotate/AR → conversion), A/B tests on hero products
- ⬜ PWA offline mode for the cashier (queued orders), push notifications for "pesanan siap"
- ⬜ Loyalty / member accounts, multi-language (ID/EN)
- ⬜ Accessibility audit (WCAG 2.2 AA) and performance monitoring (Web Vitals, GPU tier telemetry)
