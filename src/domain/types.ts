/* ===========================================================================
   Domain model — pure business types. No React, no Three.js in this layer.
=========================================================================== */

export type CategoryId = 'coffee' | 'non-coffee' | 'pastry';

export interface Category {
  id: CategoryId;
  label: string;
  /** Product used as the round category icon in the menu rail. */
  iconProductId: string;
}

export interface ModifierOption {
  id: string;
  label: string;
  /** Price difference in rupiah (integer). */
  priceDelta: number;
}

export interface ModifierGroup {
  id: string;
  label: string;
  /** Single choice; required groups always have a default. */
  options: ModifierOption[];
  defaultOptionId: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  categoryId: CategoryId;
  basePrice: number;
  description: string;
  ingredients: string[];
  /** Approximate energy, sample data. */
  kcal: number;
  tags: string[];
  modifierGroupIds: string[];
  /** Key into the Experience Engine registry (3D + 2D art). */
  experienceId: string;
  available: boolean;
}

export interface Selection {
  groupId: string;
  groupLabel: string;
  optionId: string;
  optionLabel: string;
  priceDelta: number;
}

export interface CartLine {
  lineId: string;
  productId: string;
  name: string;
  experienceId: string;
  basePrice: number;
  selections: Selection[];
  unitPrice: number;
  qty: number;
  note?: string;
}

export type ServiceMode = 'dine-in' | 'takeaway';

export interface TableInfo {
  id: string;
  label: string; // "04"
  area: string;
  seats: number;
}

export interface TableSession {
  mode: ServiceMode;
  table?: TableInfo;
  /** How the session started — QR token, manual code, or demo shortcut. */
  source: 'qr' | 'manual' | 'demo' | 'takeaway';
  startedAt: string;
}

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export type PaymentMethodId = 'pay-at-cashier' | 'qris-simulated';

export type PaymentStatus =
  | 'unpaid' // will be settled at the cashier
  | 'paid' // confirmed by staff (real, manual confirmation)
  | 'simulated-paid'; // demo only — no money moved

export interface PricingBreakdown {
  subtotal: number;
  discount: number;
  serviceCharge: number;
  tax: number;
  total: number;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  at: string;
  by: 'customer' | 'staff' | 'system';
}

export interface Order {
  id: string;
  number: string; // short human code, e.g. "A7F3Q2"
  createdAt: string;
  updatedAt: string;
  channel: 'customer-qr' | 'cashier';
  serviceMode: ServiceMode;
  table?: TableInfo;
  customerName?: string;
  lines: CartLine[];
  note: string;
  pricing: PricingBreakdown;
  payment: { method: PaymentMethodId; status: PaymentStatus; reference?: string };
  status: OrderStatus;
  history: OrderStatusEvent[];
  /** Set when an order was migrated from the v0.1 prototype storage. */
  legacy?: boolean;
}

export interface OutletSettings {
  name: string;
  shortName: string;
  taxRate: number; // PB1
  taxLabel: string;
  serviceChargeRate: number;
  currency: 'IDR';
}
