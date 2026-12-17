/**
 * Dynamically computes integer discount percentage from MRP and selling price.
 * Formula: ((MRP - Selling Price) / MRP) * 100
 */
export function calculateDiscountPercent(mrp, sellingPrice) {
  if (!Number.isFinite(mrp) || mrp <= 0) return 0;
  if (!Number.isFinite(sellingPrice) || sellingPrice >= mrp || sellingPrice < 0) return 0;
  return Math.round(((mrp - sellingPrice) / mrp) * 100);
}
