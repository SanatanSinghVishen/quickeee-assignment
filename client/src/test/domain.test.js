import { describe, it, expect } from 'vitest';
import {
  calculateDiscountPercent,
  calculateBagPricing,
  hydrateBagItems,
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_FEE,
} from '../domain/pricing';
import {
  MOCK_COUPONS,
  evaluateCoupon,
  validateCouponCode,
  partitionCoupons,
} from '../domain/coupons';
import {
  validateAddress,
  validateUpiId,
  formatCardNumber,
  detectCardBrand,
  passesLuhnCheck,
  validateCardExpiry,
  validateCardForm,
} from '../domain/validation';
import { buildOrderSnapshot } from '../domain/orders';

const sampleProduct = {
  id: 'chr-test-1',
  slug: 'test-watch',
  brand: 'Aether Atelier',
  name: 'Test Minimal',
  category: 'Minimal',
  variants: [
    {
      id: 'v-under-999',
      dialColor: 'Ivory',
      strapColor: 'Tan',
      strapMaterial: 'Leather',
      caseSize: '38mm',
      finish: 'Steel',
      mrp: 1299,
      price: 899,
      inStock: true,
      images: ['/placeholder.svg'],
    },
    {
      id: 'v-exact-999',
      dialColor: 'Slate',
      strapColor: 'Black',
      strapMaterial: 'Mesh',
      caseSize: '38mm',
      finish: 'Steel',
      mrp: 1499,
      price: 999,
      inStock: true,
      images: ['/placeholder.svg'],
    },
    {
      id: 'v-over-999',
      dialColor: 'Champagne',
      strapColor: 'Brown',
      strapMaterial: 'Leather',
      caseSize: '40mm',
      finish: 'Gold',
      mrp: 5999,
      price: 4499,
      inStock: true,
      images: ['/placeholder.svg'],
    },
    {
      id: 'v-oos',
      dialColor: 'Blue',
      strapColor: 'Navy',
      strapMaterial: 'Leather',
      caseSize: '40mm',
      finish: 'Steel',
      mrp: 5999,
      price: 4499,
      inStock: false,
      images: ['/placeholder.svg'],
    },
  ],
};

describe('Domain: Pricing Engine', () => {
  it('computes dynamic discount percentage accurately', () => {
    expect(calculateDiscountPercent(4999, 3499)).toBe(30);
    expect(calculateDiscountPercent(1299, 899)).toBe(31);
    expect(calculateDiscountPercent(1000, 1000)).toBe(0);
    expect(calculateDiscountPercent(0, 500)).toBe(0);
  });

  it('returns zeroes for an empty bag', () => {
    const pricing = calculateBagPricing([], null);
    expect(pricing.itemCount).toBe(0);
    expect(pricing.totalMrp).toBe(0);
    expect(pricing.merchandiseSubtotal).toBe(0);
    expect(pricing.deliveryFee).toBe(0);
    expect(pricing.finalPayable).toBe(0);
    expect(pricing.isCodEligible).toBe(false);
  });

  it('charges ₹49 delivery fee at or below ₹999 and calculates amount needed for free delivery', () => {
    const under = calculateBagPricing([{ variant: sampleProduct.variants[0], quantity: 1 }]);
    expect(under.merchandiseSubtotal).toBe(899);
    expect(under.deliveryFee).toBe(STANDARD_DELIVERY_FEE);
    expect(under.isFreeDelivery).toBe(false);
    expect(under.amountForFreeDelivery).toBe(101);
    expect(under.finalPayable).toBe(948);

    const exact = calculateBagPricing([{ variant: sampleProduct.variants[1], quantity: 1 }]);
    expect(exact.merchandiseSubtotal).toBe(FREE_DELIVERY_THRESHOLD);
    expect(exact.deliveryFee).toBe(STANDARD_DELIVERY_FEE);
    expect(exact.isFreeDelivery).toBe(false);
    expect(exact.amountForFreeDelivery).toBe(1);
    expect(exact.finalPayable).toBe(1048);
  });

  it('grants free delivery strictly above ₹999', () => {
    const items = [{ variant: sampleProduct.variants[0], quantity: 2 }]; // 1798
    const pricing = calculateBagPricing(items);
    expect(pricing.merchandiseSubtotal).toBe(1798);
    expect(pricing.deliveryFee).toBe(0);
    expect(pricing.isFreeDelivery).toBe(true);
    expect(pricing.amountForFreeDelivery).toBe(0);
    expect(pricing.finalPayable).toBe(1798);
  });

  it('enforces COD eligibility strictly below ₹5,000', () => {
    const under5k = calculateBagPricing([{ variant: sampleProduct.variants[2], quantity: 1 }]);
    expect(under5k.finalPayable).toBe(4499);
    expect(under5k.isCodEligible).toBe(true);

    const atOrAbove5k = calculateBagPricing([
      { variant: sampleProduct.variants[2], quantity: 1 },
      { variant: sampleProduct.variants[0], quantity: 1 },
    ]);
    expect(atOrAbove5k.finalPayable).toBe(5398);
    expect(atOrAbove5k.isCodEligible).toBe(false);
  });

  it('hydrates persisted cart items from authoritative catalogue prices and drops OOS items', () => {
    const raw = [
      { productId: 'chr-test-1', variantId: 'v-under-999', quantity: 2, unitPrice: 1 },
      { productId: 'chr-test-1', variantId: 'v-oos', quantity: 1 },
      { productId: 'missing', variantId: 'x', quantity: 1 },
    ];
    const hydrated = hydrateBagItems(raw, [sampleProduct]);
    expect(hydrated).toHaveLength(1);
    expect(hydrated[0].unitPrice).toBe(899);
    expect(hydrated[0].quantity).toBe(2);
  });
});

describe('Domain: Coupon Engine', () => {
  const fixedNow = new Date('2026-12-17T12:00:00');

  it('applies valid flat and percentage coupons with max cap', () => {
    const flat = evaluateCoupon(
      MOCK_COUPONS.find((c) => c.code === 'WELCOME200'),
      2500,
      fixedNow
    );
    expect(flat.valid).toBe(true);
    expect(flat.discount).toBe(200);

    const pctUncapped = evaluateCoupon(
      MOCK_COUPONS.find((c) => c.code === 'TIME15'),
      1600,
      fixedNow
    );
    expect(pctUncapped.valid).toBe(true);
    expect(pctUncapped.discount).toBe(240);

    const pctCapped = evaluateCoupon(
      MOCK_COUPONS.find((c) => c.code === 'TIME15'),
      5000,
      fixedNow
    );
    expect(pctCapped.valid).toBe(true);
    expect(pctCapped.discount).toBe(300);
  });

  it('never allows coupon discount to exceed merchandise subtotal', () => {
    const hugeFlat = {
      code: 'HUGE',
      discountType: 'flat',
      discountValue: 5000,
      minOrderValue: 500,
      expiryDate: '2027-12-31',
    };
    const res = evaluateCoupon(hugeFlat, 899, fixedNow);
    expect(res.valid).toBe(true);
    expect(res.discount).toBe(899);
  });

  it('rejects empty, invalid, expired, and insufficient-minimum codes with clear messages', () => {
    expect(validateCouponCode('', 2000, MOCK_COUPONS, fixedNow).error).toMatch(/enter a coupon/i);
    expect(validateCouponCode('FAKECODE', 2000, MOCK_COUPONS, fixedNow).error).toMatch(/invalid/i);
    expect(validateCouponCode('HERITAGE250', 2000, MOCK_COUPONS, fixedNow).error).toMatch(/expired/i);
    expect(validateCouponCode('CHRONO300', 4000, MOCK_COUPONS, fixedNow).error).toMatch(/Add ₹999 more/i);
  });

  it('partitions coupons into available and unavailable and finds best offer', () => {
    const { available, unavailable, bestOfferCode } = partitionCoupons(
      MOCK_COUPONS,
      2000,
      fixedNow
    );
    expect(available.map((c) => c.code)).toEqual(
      expect.arrayContaining(['TIME15', 'WELCOME200', 'FIRST100'])
    );
    expect(unavailable.map((c) => c.code)).toEqual(
      expect.arrayContaining(['CHRONO300', 'ELITE20', 'HERITAGE250'])
    );
    expect(bestOfferCode).toBe('TIME15');
  });
});

describe('Domain: Validation & Order Snapshot', () => {
  it('validates Indian delivery addresses', () => {
    const ok = validateAddress({
      fullName: 'Aarav Sharma',
      mobile: '9876543210',
      house: '402, Amber Residency',
      street: 'MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560001',
    });
    expect(ok.valid).toBe(true);

    const bad = validateAddress({
      fullName: 'A',
      mobile: '12345',
      house: '',
      street: '',
      city: '',
      state: '',
      pinCode: '01234',
    });
    expect(bad.valid).toBe(false);
    expect(Object.keys(bad.errors)).toEqual(
      expect.arrayContaining(['fullName', 'mobile', 'house', 'street', 'city', 'state', 'pinCode'])
    );
  });

  it('validates UPI IDs', () => {
    expect(validateUpiId('sanatan@okicici').valid).toBe(true);
    expect(validateUpiId('fail@upi').valid).toBe(true);
    expect(validateUpiId('invalid-upi').valid).toBe(false);
    expect(validateUpiId('').valid).toBe(false);
  });

  it('formats card numbers, detects Visa/Mastercard/RuPay, checks Luhn & expiry', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111');
    expect(detectCardBrand('4111111111111111')).toBe('Visa');
    expect(detectCardBrand('5500000000000004')).toBe('Mastercard');
    expect(detectCardBrand('6070950000000002')).toBe('RuPay');
    expect(passesLuhnCheck('4111111111111111')).toBe(true);
    expect(passesLuhnCheck('4111111111111112')).toBe(false);

    const now = new Date('2026-12-17T12:00:00');
    expect(validateCardExpiry('11/26', now).valid).toBe(false);
    expect(validateCardExpiry('12/28', now).valid).toBe(true);

    const cardCheck = validateCardForm(
      {
        holderName: 'Sanatan Vishen',
        number: '4111 1111 1111 1111',
        expiry: '12/28',
        cvv: '123',
      },
      now
    );
    expect(cardCheck.valid).toBe(true);
    expect(cardCheck.brand).toBe('Visa');
  });

  it('creates an immutable order snapshot with zero sensitive card fields', () => {
    const pricing = calculateBagPricing([{ variant: sampleProduct.variants[2], quantity: 1 }]);
    const snapshot = buildOrderSnapshot({
      items: [
        {
          productId: sampleProduct.id,
          brand: sampleProduct.brand,
          name: sampleProduct.name,
          category: sampleProduct.category,
          variantId: sampleProduct.variants[2].id,
          variant: sampleProduct.variants[2],
          unitPrice: 4499,
          unitMrp: 5999,
          image: '/placeholder.svg',
          quantity: 1,
        },
      ],
      pricing,
      address: {
        fullName: 'Sanatan Vishen',
        mobile: '9876543210',
        house: '12',
        street: 'Park Lane',
        city: 'Pune',
        state: 'Maharashtra',
        pinCode: '411001',
      },
      paymentMethodLabel: 'Visa •••• 1111',
    });

    expect(snapshot.orderId).toMatch(/^CHR-\d{4}-\d{6}$/);
    expect(snapshot.amountPaid).toBe(4499);
    const json = JSON.stringify(snapshot);
    expect(json).not.toContain('4111111111111111');
    expect(json).not.toContain('12/28');
    expect(json).not.toContain('"cvv"');
  });
});
