import type { Product } from "./types";

/** "Start from a sample bakery list": typical Kerala wholesale bakery items. */
const rows: [string, string, string, number, number, number][] = [
  ["Milk Bread 400g", "Bread", "packet", 40, 33, 120],
  ["Sandwich Bread 600g", "Bread", "packet", 55, 46, 80],
  ["Brown Bread 400g", "Bread", "packet", 45, 37, 60],
  ["Sweet Bun", "Buns", "piece", 10, 7, 300],
  ["Cream Bun", "Buns", "piece", 15, 11, 200],
  ["Burger Bun (6)", "Buns", "packet", 60, 48, 70],
  ["Plum Cake 250g", "Cakes", "piece", 95, 78, 40],
  ["Tea Cake 200g", "Cakes", "piece", 60, 47, 60],
  ["Butter Rusk 300g", "Rusks", "packet", 70, 56, 90],
  ["Milk Rusk 200g", "Rusks", "packet", 45, 35, 110],
  ["Black Forest 1kg", "Cakes", "piece", 320, 250, 12],
  ["Puffs (Egg)", "Snacks", "piece", 18, 12, 150],
];

export const SAMPLE_PRODUCTS: Product[] = rows.map(([name, category, unit, wr, pr, quantity]) => ({
  name,
  category,
  unit,
  wholesaleRate: wr * 100,
  purchaseRate: pr * 100,
  batchNo: "",
  quantity,
  expiryDate: null,
}));
