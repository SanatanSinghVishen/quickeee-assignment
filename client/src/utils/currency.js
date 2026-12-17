const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/**
 * Formats a numeric rupee amount in Indian numbering format (e.g. ₹1,299, ₹2,00,000).
 */
export function formatINR(amount) {
  const safeValue = Number.isFinite(Number(amount)) ? Math.round(Number(amount)) : 0;
  return inrFormatter.format(safeValue);
}
