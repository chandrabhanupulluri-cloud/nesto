import type { Application, Product } from "../types/api";

const RATE_EPSILON = 1e-9;

export function productsForType(
  products: Product[],
  type: "VARIABLE" | "FIXED",
): Product[] {
  return products
    .filter((p) => p.type === type)
    .sort((a, b) => a.bestRate - b.bestRate || a.id - b.id);
}

export function bestProductsForType(
  products: Product[],
  type: "VARIABLE" | "FIXED",
): Product[] {
  const subset = productsForType(products, type);
  if (subset.length === 0) return [];
  const min = subset[0].bestRate;
  return subset.filter((p) => Math.abs(p.bestRate - min) < RATE_EPSILON);
}

export function isApplicationComplete(app: Application): boolean {
  const a = app.applicants[0];
  if (!a) return false;
  return Boolean(
    a.firstName?.trim() &&
      a.lastName?.trim() &&
      a.email?.trim() &&
      a.phone?.trim(),
  );
}

export function formatPercent(rate: number): string {
  return `${(rate * 100).toFixed(2)}%`;
}

export function formatTerm(term: Product["term"]): string {
  return term.replaceAll("_", " ").toLowerCase();
}
