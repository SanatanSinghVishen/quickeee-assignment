export function generateOrderId(now = new Date()) {
  const year = now.getFullYear();
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `CHR-${year}-${randomDigits}`;
}

export function calculateEstimatedDelivery(orderDate = new Date()) {
  const estimate = new Date(orderDate.getTime());
  estimate.setDate(estimate.getDate() + 4);
  return estimate.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatOrderDate(orderDate = new Date()) {
  return orderDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatOrderTime(orderDate = new Date()) {
  return orderDate.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Builds an immutable order confirmation snapshot.
 * Deliberately excludes all sensitive payment fields (card numbers, CVV, expiry).
 */
export function buildOrderSnapshot({
  items = [],
  pricing,
  address,
  paymentMethodLabel,
  appliedCouponCode = null,
  now = new Date(),
}) {
  return {
    orderId: generateOrderId(now),
    createdAtIso: now.toISOString(),
    orderDate: formatOrderDate(now),
    orderTime: formatOrderTime(now),
    estimatedDelivery: calculateEstimatedDelivery(now),
    paymentMethod: paymentMethodLabel,
    appliedCouponCode,
    amountPaid: pricing.finalPayable,
    pricingSummary: {
      totalMrp: pricing.totalMrp,
      productDiscount: pricing.productDiscount,
      merchandiseSubtotal: pricing.merchandiseSubtotal,
      couponDiscount: pricing.couponDiscount,
      deliveryFee: pricing.deliveryFee,
      finalPayable: pricing.finalPayable,
    },
    deliveryAddress: {
      fullName: address.fullName,
      mobile: address.mobile,
      house: address.house,
      street: address.street,
      city: address.city,
      state: address.state,
      pinCode: address.pinCode,
    },
    items: items.map((item) => ({
      productId: item.productId,
      brand: item.brand,
      name: item.name,
      category: item.category,
      variantId: item.variantId,
      dialColor: item.variant.dialColor,
      strapColor: item.variant.strapColor,
      strapMaterial: item.variant.strapMaterial,
      caseSize: item.variant.caseSize,
      finish: item.variant.finish,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      unitMrp: item.unitMrp,
      lineTotal: item.unitPrice * item.quantity,
      image: item.image,
    })),
  };
}
