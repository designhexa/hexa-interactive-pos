# Architecture

```
src/
├─ app/                 App shell, router (route-level code splitting), layouts, guards
├─ components/
│  ├─ ui/               shadcn/ui primitives (Button, Badge, Dialog, RadioGroup, Tabs, Input…)
│  └─ brand/            Brand pieces: Logo, QuantityStepper, SimulatedBadge, PageTransition
├─ domain/              PURE business rules — no React, no Three.js
│  ├─ types.ts          Product, ModifierGroup, CartLine, Order, TableSession…
│  ├─ pricing.ts        selections → unit price, PB1/service/discount, merge keys
│  ├─ orderStatus.ts    status machine (pending → preparing → ready → completed | cancelled)
│  └─ payment.ts        payment methods (with `simulated` flag) and labels
├─ data/                Sample catalogue, outlet settings, table registry (replace with API in Phase 2/3)
├─ services/            Boundaries to the outside world
│  ├─ orderRepository   interface + LocalOrderRepository (localStorage + BroadcastChannel)
│  ├─ checkoutService   cart + session + payment → Order
│  ├─ paymentService    payment intent (QRIS = simulation)
│  └─ legacyMigration   v0.1 "orders" → v2 schema
├─ stores/              Zustand: cart (per tab), session (table, 6 h TTL), favourites, my orders, useOrders()
├─ experience/          HEXA EXPERIENCE ENGINE (below)
└─ features/            Screens, grouped by use case
   ├─ entry/            Welcome, /t/:token QR landing, /scan camera scanner
   ├─ menu/             Menu (hero, search, category rail, product cards)
   ├─ product/          3D detail + configurator, AR, pairing upsell
   ├─ cart/             Cart page, cart bar, useAddToCart (domain ⇄ engine glue)
   ├─ checkout/         Checkout, QRIS simulation dialog
   ├─ orders/           Live order tracking
   └─ staff/            Staff shell, order board (ported v0.1 cashier), planned modules
```

**Dependency rule:** `features → (stores, services, experience) → domain`. `domain` imports nothing from the app. `experience` never imports `domain`, `stores` or `services`. It knows nothing about prices or orders.

## HEXA Experience Engine (`src/experience`)

The engine keeps **3D viewing, product configuration, animation and business logic** apart.

| Layer | Files | Responsibility |
|---|---|---|
| core | `core/types.ts`, `core/contract.ts` | `ExperienceDescriptor`, `VisualState`, and the **GLB node/material contract** (`Glass`, `Liquid_Top`, `Ice_0..9`, `Drizzle`, `M_Liquid_Base`…) |
| assets | `assets/registry.ts`, `assets/procedural.ts` | One descriptor per SKU look (model URL, base look, stage preset, alt text, **bindings**). Procedural builders act as the runtime fallback and as the source for the baked GLBs |
| configuration | `resolveVisualState.ts`, `applyVisualState.ts` | Pure `(descriptor, chosen options) → VisualState` via `bindings["ice:less"] = { iceCount: 3 }`. Rig indexing and application tolerate missing nodes |
| animation | `useVisualAnimator.ts`, `flyToCart.tsx` | Damped transitions (colours, ice drop-in, size, shot depth, warmth). Fly-to-cart choreography + cart pulse |
| viewer | `ProductStage.tsx`, `StageRig.tsx`, `ProductModel.tsx`, `Steam.tsx` | R3F canvas, studio lighting from in-scene Lightformers (no HDRI download), contact shadow, CameraControls, GLB → procedural error boundary |
| quality | `deviceProfile.ts`, `optimizeForProfile.ts` | Low/mid/high tiers (memory, cores, pointer, Save-Data). Mid-range phones get DPR ≤ 1.5 and alpha glass instead of transmission. FPS governor lowers DPR. Rendering pauses off-screen or in a hidden tab |
| ar | `capability.ts`, `exportConfiguredModel.ts`, `ARDialog.tsx` | Detects Quick Look/WebXR/Scene Viewer and bakes the **current configuration** to a metric-scale GLB for `<model-viewer>` |
| art | `ProductArt.tsx` | 2D SVG output driven by the same `VisualState`. Used in lists, cart, the fly animation and the no-WebGL fallback |

The data flow for one tap on "Less Ice":

```
RadioPill → ProductDetail state {ice: 'less'}
   ├─ domain.resolveSelections → unitPrice  (price label)
   └─ experience.resolveVisualState → {iceCount: 3}
          → useVisualAnimator damps Ice_3…Ice_9 scale → 0 at 60 fps
```

### Replacing placeholders with photoreal models
Full brief for 3D artists: `docs/ASSET_GUIDE.md`. QA: `npm run assets:validate` (fails on missing nodes, wrong scale, over-budget).

1. Model in Blender at 1 unit = 5 cm. Name the nodes and materials as in `core/contract.ts`. Keep animated nodes (Liquid_Top, Ice_n) as **empty parents** of their meshes.
2. Export a GLB, then run `npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress ktx2` (Meshopt only, no Draco, so no decoder download from a CDN).
3. Save it as `public/models/<experience-id>.glb`. In dev mode, the console lists any contract nodes the model is missing.
4. Set `assetQuality: 'photoreal'` in the registry. Optionally add `iosModelUrl` with a pre-authored USDZ.

## Performance budget (mid-range Android, 4G)
- First paint JS ≈ **170 KB gz** (React vendor + app). Three.js (≈ 260 KB gz), R3F/Drei (≈ 110 KB gz) and model-viewer (≈ 110 KB gz) are separate lazy chunks. The 3D chunk is prefetched on hover/focus or 1.5 s after the menu loads.
- Placeholder GLBs: 20–56 KB each (meshopt).
- The menu uses SVG art only. No WebGL context exists until a product is opened.
