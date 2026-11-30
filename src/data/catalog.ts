import type { Category, ModifierGroup, Product } from '@/domain/types';

/**
 * SAMPLE CATALOG (mock data). Phase 3 replaces this module with the Product
 * Management API; the shape is the contract the rest of the app depends on.
 * Products 1–5 are carried over from the v0.1 prototype with the same prices.
 */

export const CATEGORIES: Category[] = [
  { id: 'coffee', label: 'Coffee', iconProductId: 'caramel-macchiato-iced' },
  { id: 'non-coffee', label: 'Non Coffee', iconProductId: 'iced-matcha-latte' },
  { id: 'pastry', label: 'Pastry', iconProductId: 'butter-croissant' },
];

const opt = (id: string, label: string, priceDelta = 0) => ({ id, label, priceDelta });

export const MODIFIER_GROUPS: Record<string, ModifierGroup> = {
  size: {
    id: 'size',
    label: 'Ukuran',
    options: [opt('regular', 'Regular'), opt('large', 'Large', 6000)],
    defaultOptionId: 'regular',
  },
  ice: {
    id: 'ice',
    label: 'Es',
    options: [opt('normal', 'Normal Ice'), opt('less', 'Less Ice'), opt('none', 'No Ice')],
    defaultOptionId: 'normal',
  },
  sugar: {
    id: 'sugar',
    label: 'Gula',
    options: [opt('normal', 'Normal Sugar'), opt('less', 'Less Sugar'), opt('none', 'No Sugar')],
    defaultOptionId: 'normal',
  },
  milk: {
    id: 'milk',
    label: 'Susu',
    options: [opt('fresh', 'Fresh Milk'), opt('oat', 'Oat Milk', 5000)],
    defaultOptionId: 'fresh',
  },
  shot: {
    id: 'shot',
    label: 'Espresso',
    options: [opt('single', 'Single Shot'), opt('double', 'Double Shot', 6000)],
    defaultOptionId: 'single',
  },
  warm: {
    id: 'warm',
    label: 'Penyajian',
    options: [opt('room', 'Suhu ruang'), opt('warm', 'Dihangatkan')],
    defaultOptionId: 'room',
  },
};

export const PRODUCTS: Product[] = [
  {
    id: 'caramel-macchiato-iced',
    sku: 'RK-CF-001',
    name: 'Caramel Macchiato Iced',
    categoryId: 'coffee',
    basePrice: 32000,
    description: 'Espresso, susu segar dan caramel dengan es batu. Lapisan espresso dituang terakhir agar gradasinya cantik.',
    ingredients: ['Espresso blend Gayo', 'Susu segar', 'Saus caramel house-made', 'Es batu'],
    kcal: 240,
    tags: ['Signature', 'Best seller'],
    modifierGroupIds: ['size', 'ice', 'sugar', 'milk', 'shot'],
    experienceId: 'iced-caramel-macchiato',
    available: true,
  },
  {
    id: 'iced-matcha-latte',
    sku: 'RK-NC-001',
    name: 'Iced Matcha Latte',
    categoryId: 'non-coffee',
    basePrice: 35000,
    description: 'Matcha lembut berpadu dengan susu segar.',
    ingredients: ['Matcha ceremonial grade', 'Susu segar', 'Sirup gula tebu', 'Es batu'],
    kcal: 210,
    tags: [],
    modifierGroupIds: ['size', 'ice', 'sugar', 'milk'],
    experienceId: 'iced-matcha-latte',
    available: true,
  },
  {
    id: 'iced-chocolate',
    sku: 'RK-NC-002',
    name: 'Iced Chocolate',
    categoryId: 'non-coffee',
    basePrice: 30000,
    description: 'Cokelat kaya rasa dengan susu dan es.',
    ingredients: ['Dark chocolate 58%', 'Susu segar', 'Es batu'],
    kcal: 290,
    tags: [],
    modifierGroupIds: ['size', 'ice', 'sugar', 'milk'],
    experienceId: 'iced-chocolate',
    available: true,
  },
  {
    id: 'butter-croissant',
    sku: 'RK-PS-001',
    name: 'Butter Croissant',
    categoryId: 'pastry',
    basePrice: 24000,
    description: 'Pastry berlapis dengan aroma butter.',
    ingredients: ['Tepung protein tinggi', 'Butter Prancis', 'Ragi', 'Telur'],
    kcal: 310,
    tags: ['Fresh baked'],
    modifierGroupIds: ['warm'],
    experienceId: 'butter-croissant',
    available: true,
  },
  {
    id: 'iced-americano',
    sku: 'RK-CF-002',
    name: 'Iced Americano',
    categoryId: 'coffee',
    basePrice: 25000,
    description: 'Espresso dan air dingin yang menyegarkan.',
    ingredients: ['Espresso blend Gayo', 'Air mineral', 'Es batu'],
    kcal: 15,
    tags: [],
    modifierGroupIds: ['size', 'ice', 'sugar', 'shot'],
    experienceId: 'iced-americano',
    available: true,
  },
  {
    id: 'es-kopi-susu-aren',
    sku: 'RK-CF-003',
    name: 'Es Kopi Susu Aren',
    categoryId: 'coffee',
    basePrice: 28000,
    description: 'Kopi susu khas Ruang Kopi dengan gula aren cair dari Banten.',
    ingredients: ['Espresso blend Gayo', 'Susu segar', 'Gula aren cair', 'Es batu'],
    kcal: 220,
    tags: ['Signature'],
    modifierGroupIds: ['size', 'ice', 'sugar', 'milk', 'shot'],
    experienceId: 'es-kopi-susu-aren',
    available: true,
  },
  {
    id: 'hot-cappuccino',
    sku: 'RK-CF-004',
    name: 'Hot Cappuccino',
    categoryId: 'coffee',
    basePrice: 30000,
    description: 'Espresso dengan microfoam tebal dan latte art.',
    ingredients: ['Espresso blend Gayo', 'Susu segar', 'Microfoam'],
    kcal: 130,
    tags: ['Hot'],
    modifierGroupIds: ['size', 'sugar', 'milk', 'shot'],
    experienceId: 'hot-cappuccino',
    available: true,
  },
  {
    id: 'pain-au-chocolat',
    sku: 'RK-PS-002',
    name: 'Pain au Chocolat',
    categoryId: 'pastry',
    basePrice: 27000,
    description: 'Adonan croissant berlapis dengan dua batang dark chocolate.',
    ingredients: ['Adonan croissant', 'Dark chocolate batons', 'Butter'],
    kcal: 340,
    tags: ['Fresh baked'],
    modifierGroupIds: ['warm'],
    experienceId: 'pain-au-chocolat',
    available: true,
  },
];

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id);
