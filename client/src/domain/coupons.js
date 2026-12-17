import { formatINR } from '../utils/currency';

export const MOCK_COUPONS = [
  {
    code: 'FIRST100',
    title: 'Flat ₹100 Off First Order',
    description: 'Enjoy ₹100 instant savings on everyday watches.',
    discountType: 'flat',
    discountValue: 100,
    maxDiscount: null,
    minOrderValue: 799,
    expiryDate: '2027-12-31',
    terms: 'Valid once per order on merchandise subtotal of ₹799 or above. Cannot be combined with other offers.',
  },
  {
    code: 'TIME15',
    title: '15% Off Up to ₹300',
    description: 'Save 15% on curated minimal, classic, and adventure timepieces.',
    discountType: 'percentage',
    discountValue: 15,
    maxDiscount: 300,
    minOrderValue: 1499,
    expiryDate: '2027-12-31',
    terms: '15% off up to ₹300 on orders of ₹1,499 or more. Discount calculated on merchandise subtotal.',
  },
  {
    code: 'WELCOME200',
    title: 'Flat ₹200 Off Boutique Welcome',
    description: 'Warm welcome offer for Chronova collectors.',
    discountType: 'flat',
    discountValue: 200,
    maxDiscount: null,
    minOrderValue: 1999,
    expiryDate: '2027-12-31',
    terms: 'Applies flat ₹200 discount on merchandise subtotal of ₹1,999 or more.',
  },
  {
    code: 'CHRONO300',
    title: 'Flat ₹300 Off Precision Picks',
    description: 'Extra ₹300 off chronographs, smartwatches, and heritage models.',
    discountType: 'flat',
    discountValue: 300,
    maxDiscount: null,
    minOrderValue: 4999,
    expiryDate: '2027-12-31',
    terms: 'Valid on merchandise subtotal of ₹4,999 or above. Single coupon per checkout.',
  },
  {
    code: 'ELITE20',
    title: '20% Off Up to ₹2,500',
    description: 'Collector privilege on luxury and signature chronometers.',
    discountType: 'percentage',
    discountValue: 20,
    maxDiscount: 2500,
    minOrderValue: 9999,
    expiryDate: '2027-12-31',
    terms: '20% off capped at ₹2,500 on orders of ₹9,999 or above.',
  },
  {
    code: 'HERITAGE250',
    title: 'Flat ₹250 Off Archive Sale',
    description: 'Seasonal archive promotion (expired).',
    discountType: 'flat',
    discountValue: 250,
    maxDiscount: null,
    minOrderValue: 1499,
    expiryDate: '2025-12-31',
    terms: 'Seasonal archive offer valid through 31 Dec 2025.',
  },
];

export function isCouponExpired(expiryDate, now = new Date()) {
  if (!expiryDate) return true;
  const endOfDay = new Date(`${expiryDate}T23:59:59`);
  if (Number.isNaN(endOfDay.getTime())) return true;
  return now.getTime() > endOfDay.getTime();
}

export function formatCouponExpiry(expiryDate) {
  const parsed = new Date(`${expiryDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return expiryDate;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Evaluates a single coupon against merchandise subtotal and current date.
 */
export function evaluateCoupon(coupon, merchandiseSubtotal, now = new Date()) {
  if (!coupon) {
    return { valid: false, discount: 0, reason: 'Coupon code is invalid.', missingAmount: 0 };
  }

  if (isCouponExpired(coupon.expiryDate, now)) {
    return {
      valid: false,
      discount: 0,
      reason: `Coupon expired on ${formatCouponExpiry(coupon.expiryDate)}.`,
      missingAmount: 0,
    };
  }

  const subtotal = Math.max(0, Number(merchandiseSubtotal) || 0);
  if (subtotal <= 0) {
    return {
      valid: false,
      discount: 0,
      reason: `Add ${formatINR(coupon.minOrderValue)} in watches to unlock this offer.`,
      missingAmount: coupon.minOrderValue,
    };
  }

  if (subtotal < coupon.minOrderValue) {
    const missing = coupon.minOrderValue - subtotal;
    return {
      valid: false,
      discount: 0,
      reason: `Add ${formatINR(missing)} more to unlock this offer.`,
      missingAmount: missing,
    };
  }

  let rawDiscount = 0;
  if (coupon.discountType === 'flat') {
    rawDiscount = coupon.discountValue;
  } else if (coupon.discountType === 'percentage') {
    rawDiscount = Math.round((subtotal * coupon.discountValue) / 100);
    if (Number.isFinite(coupon.maxDiscount) && coupon.maxDiscount > 0) {
      rawDiscount = Math.min(rawDiscount, coupon.maxDiscount);
    }
  } else {
    return {
      valid: false,
      discount: 0,
      reason: 'Coupon conditions not satisfied.',
      missingAmount: 0,
    };
  }

  const discount = Math.max(0, Math.min(rawDiscount, subtotal));

  return {
    valid: true,
    discount,
    reason: null,
    missingAmount: 0,
  };
}

/**
 * Validates manual coupon code entry.
 */
export function validateCouponCode(
  rawCode,
  merchandiseSubtotal,
  coupons = MOCK_COUPONS,
  now = new Date()
) {
  const normalized = String(rawCode || '').trim().toUpperCase();
  if (!normalized) {
    return { valid: false, coupon: null, discount: 0, error: 'Please enter a coupon code.' };
  }

  const match = coupons.find((c) => c.code.toUpperCase() === normalized);
  if (!match) {
    return {
      valid: false,
      coupon: null,
      discount: 0,
      error: `Coupon code "${normalized}" is invalid.`,
    };
  }

  const result = evaluateCoupon(match, merchandiseSubtotal, now);
  if (!result.valid) {
    return {
      valid: false,
      coupon: match,
      discount: 0,
      error: result.reason,
    };
  }

  return {
    valid: true,
    coupon: match,
    discount: result.discount,
    error: null,
  };
}

/**
 * Splits coupons into Available and Unavailable lists and identifies the best available offer.
 */
export function partitionCoupons(coupons = MOCK_COUPONS, merchandiseSubtotal = 0, now = new Date()) {
  const available = [];
  const unavailable = [];

  for (const coupon of coupons) {
    const evaluation = evaluateCoupon(coupon, merchandiseSubtotal, now);
    if (evaluation.valid) {
      available.push({
        ...coupon,
        calculatedDiscount: evaluation.discount,
      });
    } else {
      unavailable.push({
        ...coupon,
        reason: evaluation.reason,
        missingAmount: evaluation.missingAmount,
      });
    }
  }

  available.sort((a, b) => b.calculatedDiscount - a.calculatedDiscount);
  const bestOfferCode = available.length > 0 ? available[0].code : null;

  return {
    available,
    unavailable,
    bestOfferCode,
  };
}
