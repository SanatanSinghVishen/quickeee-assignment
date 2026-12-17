import { evaluateCoupon } from './coupons';

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 49;
export const COD_MAX_AMOUNT = 5000;

/**
 * Dynamically computes integer discount percentage from MRP and selling price.
 * Formula: ((MRP - Selling Price) / MRP) * 100
 */
export function calculateDiscountPercent(mrp, sellingPrice) {
  if (!Number.isFinite(mrp) || mrp <= 0) return 0;
  if (!Number.isFinite(sellingPrice) || sellingPrice >= mrp || sellingPrice < 0) return 0;
  return Math.round(((mrp - sellingPrice) / mrp) * 100);
}

/**
 * Resolves persisted bag items against the authoritative product catalogue.
 * Never trusts client-stored prices; drops missing or out-of-stock variants.
 */
export function hydrateBagItems(rawItems = [], catalogue = []) {
  if (!Array.isArray(rawItems) || !Array.isArray(catalogue)) return [];

  const hydrated = [];
  const seenKeys = new Set();

  for (const entry of rawItems) {
    if (!entry || !entry.productId || !entry.variantId) continue;

    const product = catalogue.find((p) => p.id === entry.productId);
    if (!product) continue;

    const variant = product.variants?.find((v) => v.id === entry.variantId);
    if (!variant || !variant.inStock) continue;

    const key = `${product.id}::${variant.id}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    const parsedQty = Number(entry.quantity);
    const quantity = Number.isFinite(parsedQty) && parsedQty >= 1 ? Math.floor(parsedQty) : 1;

    hydrated.push({
      key,
      productId: product.id,
      slug: product.slug,
      brand: product.brand,
      name: product.name,
      category: product.category,
      variantId: variant.id,
      variant,
      availableVariants: product.variants,
      unitMrp: variant.mrp,
      unitPrice: variant.price,
      discountPercent: calculateDiscountPercent(variant.mrp, variant.price),
      image: variant.images?.[0] || '/placeholder.svg',
      quantity,
    });
  }

  return hydrated;
}

/**
 * Deterministic pricing engine shared by Shopping Bag, Coupons, Checkout, and Order creation.
 */
export function calculateBagPricing(items = [], appliedCoupon = null, now = new Date()) {
  if (!Array.isArray(items) || items.length === 0) {
    return {
      itemCount: 0,
      totalMrp: 0,
      productDiscount: 0,
      merchandiseSubtotal: 0,
      couponDiscount: 0,
      appliedCouponValid: false,
      appliedCouponReason: null,
      deliveryFee: 0,
      isFreeDelivery: false,
      amountForFreeDelivery: 0,
      finalPayable: 0,
      totalSavings: 0,
      isCodEligible: false,
    };
  }

  let itemCount = 0;
  let totalMrp = 0;
  let merchandiseSubtotal = 0;

  for (const item of items) {
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const unitMrp = Math.max(0, Number(item.unitMrp ?? item.variant?.mrp ?? 0));
    const unitPrice = Math.max(0, Number(item.unitPrice ?? item.variant?.price ?? 0));

    itemCount += qty;
    totalMrp += unitMrp * qty;
    merchandiseSubtotal += unitPrice * qty;
  }

  const productDiscount = Math.max(0, totalMrp - merchandiseSubtotal);

  let couponDiscount = 0;
  let appliedCouponValid = false;
  let appliedCouponReason = null;

  if (appliedCoupon) {
    const evaluation = evaluateCoupon(appliedCoupon, merchandiseSubtotal, now);
    if (evaluation.valid) {
      couponDiscount = evaluation.discount;
      appliedCouponValid = true;
    } else {
      appliedCouponReason = evaluation.reason;
    }
  }

  const isFreeDelivery = merchandiseSubtotal > FREE_DELIVERY_THRESHOLD;
  const deliveryFee = isFreeDelivery ? 0 : STANDARD_DELIVERY_FEE;
  const amountForFreeDelivery = isFreeDelivery
    ? 0
    : Math.max(1, FREE_DELIVERY_THRESHOLD + 1 - merchandiseSubtotal);

  const finalPayable = Math.max(0, merchandiseSubtotal - couponDiscount + deliveryFee);
  const totalSavings = productDiscount + couponDiscount;
  const isCodEligible = finalPayable > 0 && finalPayable < COD_MAX_AMOUNT;

  return {
    itemCount,
    totalMrp,
    productDiscount,
    merchandiseSubtotal,
    couponDiscount,
    appliedCouponValid,
    appliedCouponReason,
    deliveryFee,
    isFreeDelivery,
    amountForFreeDelivery,
    finalPayable,
    totalSavings,
    isCodEligible,
  };
}
