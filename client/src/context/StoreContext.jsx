import { useEffect, useMemo, useState, useCallback } from 'react';
import { mockWatches } from '../api/mockData';
import { calculateBagPricing, hydrateBagItems } from '../domain/pricing';
import { MOCK_COUPONS, evaluateCoupon, validateCouponCode } from '../domain/coupons';
import { buildOrderSnapshot } from '../domain/orders';
import { StoreContext } from './storeContextValue';

const STORAGE_KEYS = {
  BAG: 'chronova_bag_v1',
  COUPON: 'chronova_coupon_v1',
  WISHLIST: 'chronova_wishlist_v1',
  ADDRESSES: 'chronova_addresses_v1',
  SELECTED_ADDRESS: 'chronova_selected_address_v1',
  LAST_PAYMENT_METHOD: 'chronova_last_payment_method_v1',
  LATEST_ORDER: 'chronova_latest_order_v1',
  ORDER_HISTORY: 'chronova_order_history_v1',
};

const DEFAULT_ADDRESSES = [
  {
    id: 'addr-default-1',
    label: 'Home',
    fullName: 'Sanatan Singh Vishen',
    mobile: '9876543210',
    house: 'Flat 402, Heritage Residency',
    street: 'Civil Lines, Seminary Hills',
    city: 'Nagpur',
    state: 'Maharashtra',
    pinCode: '440001',
  },
  {
    id: 'addr-default-2',
    label: 'Studio',
    fullName: 'Sanatan Singh Vishen',
    mobile: '9876543210',
    house: 'Floor 3, Chronova Co-work Hub',
    street: 'Indiranagar 100 Feet Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    pinCode: '560038',
  },
];

function readJsonStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, value) {
  try {
    if (value === null || value === undefined) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage quota errors safely
  }
}

export function StoreProvider({ children }) {
  const [rawBagItems, setRawBagItems] = useState(() =>
    readJsonStorage(STORAGE_KEYS.BAG, [])
  );
  const [appliedCouponCode, setAppliedCouponCode] = useState(() => {
    const initialItems = hydrateBagItems(readJsonStorage(STORAGE_KEYS.BAG, []), mockWatches);
    const savedCode = readJsonStorage(STORAGE_KEYS.COUPON, null);
    if (!savedCode) return null;
    const coupon = MOCK_COUPONS.find((c) => c.code === savedCode);
    const basePricing = calculateBagPricing(initialItems, coupon);
    return basePricing.appliedCouponValid ? savedCode : null;
  });
  const [couponNotice, setCouponNotice] = useState(null);
  const [wishlistIds, setWishlistIds] = useState(() =>
    readJsonStorage(STORAGE_KEYS.WISHLIST, [])
  );
  const [addresses, setAddresses] = useState(() => {
    const saved = readJsonStorage(STORAGE_KEYS.ADDRESSES, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_ADDRESSES;
  });
  const [selectedAddressId, setSelectedAddressId] = useState(() => {
    const savedId = readJsonStorage(STORAGE_KEYS.SELECTED_ADDRESS, null);
    return savedId || DEFAULT_ADDRESSES[0].id;
  });
  const [lastPaymentMethod, setLastPaymentMethod] = useState(() =>
    readJsonStorage(STORAGE_KEYS.LAST_PAYMENT_METHOD, 'upi')
  );
  const [latestOrder, setLatestOrder] = useState(() =>
    readJsonStorage(STORAGE_KEYS.LATEST_ORDER, null)
  );
  const [orderHistory, setOrderHistory] = useState(() =>
    readJsonStorage(STORAGE_KEYS.ORDER_HISTORY, [])
  );
  const [lastRemovedItem, setLastRemovedItem] = useState(null);

  const bagItems = useMemo(
    () => hydrateBagItems(rawBagItems, mockWatches),
    [rawBagItems]
  );

  const appliedCoupon = useMemo(() => {
    if (!appliedCouponCode) return null;
    return MOCK_COUPONS.find((c) => c.code === appliedCouponCode) || null;
  }, [appliedCouponCode]);

  const pricing = useMemo(
    () => calculateBagPricing(bagItems, appliedCoupon),
    [bagItems, appliedCoupon]
  );

  const effectiveAppliedCoupon = pricing.appliedCouponValid ? appliedCoupon : null;

  const revalidateCouponForItems = useCallback(
    (nextRawItems) => {
      if (!appliedCouponCode) return;
      const hydrated = hydrateBagItems(nextRawItems, mockWatches);
      if (hydrated.length === 0) {
        setAppliedCouponCode(null);
        setCouponNotice(null);
        return;
      }
      const coupon = MOCK_COUPONS.find((c) => c.code === appliedCouponCode);
      const nextPricing = calculateBagPricing(hydrated, null);
      const evaluation = evaluateCoupon(coupon, nextPricing.merchandiseSubtotal);
      if (!evaluation.valid) {
        setAppliedCouponCode(null);
        setCouponNotice(`${appliedCouponCode} was removed: ${evaluation.reason}`);
      } else {
        setCouponNotice(null);
      }
    },
    [appliedCouponCode]
  );

  useEffect(() => {
    const compact = bagItems.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
    }));
    writeJsonStorage(STORAGE_KEYS.BAG, compact);
  }, [bagItems]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.COUPON, effectiveAppliedCoupon?.code || null);
  }, [effectiveAppliedCoupon]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.WISHLIST, wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.ADDRESSES, addresses);
  }, [addresses]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.SELECTED_ADDRESS, selectedAddressId);
  }, [selectedAddressId]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.LAST_PAYMENT_METHOD, lastPaymentMethod);
  }, [lastPaymentMethod]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.LATEST_ORDER, latestOrder);
  }, [latestOrder]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.ORDER_HISTORY, orderHistory);
  }, [orderHistory]);

  const addToBag = useCallback(
    (productId, variantId, quantity = 1) => {
      const product = mockWatches.find((p) => p.id === productId);
      const variant = product?.variants?.find((v) => v.id === variantId);
      if (!product || !variant || !variant.inStock) {
        return { added: false, reason: 'Selected watch variant is out of stock.' };
      }

      const safeQty = Math.max(1, Math.floor(Number(quantity) || 1));
      setCouponNotice(null);
      setRawBagItems((prev) => {
        const idx = prev.findIndex(
          (entry) => entry.productId === productId && entry.variantId === variantId
        );
        const next =
          idx >= 0
            ? prev.map((entry, i) =>
                i === idx ? { ...entry, quantity: entry.quantity + safeQty } : entry
              )
            : [...prev, { productId, variantId, quantity: safeQty }];
        return next;
      });
      return { added: true };
    },
    []
  );

  const incrementQuantity = useCallback(
    (itemKey) => {
      const next = rawBagItems.map((entry) =>
        `${entry.productId}::${entry.variantId}` === itemKey
          ? { ...entry, quantity: entry.quantity + 1 }
          : entry
      );
      setRawBagItems(next);
      revalidateCouponForItems(next);
    },
    [rawBagItems, revalidateCouponForItems]
  );

  const decrementQuantity = useCallback(
    (itemKey) => {
      const next = rawBagItems.map((entry) =>
        `${entry.productId}::${entry.variantId}` === itemKey
          ? { ...entry, quantity: Math.max(1, entry.quantity - 1) }
          : entry
      );
      setRawBagItems(next);
      revalidateCouponForItems(next);
    },
    [rawBagItems, revalidateCouponForItems]
  );

  const removeFromBag = useCallback(
    (itemKey) => {
      const removed = bagItems.find((item) => item.key === itemKey) || null;
      if (removed) {
        setLastRemovedItem({
          productId: removed.productId,
          variantId: removed.variantId,
          quantity: removed.quantity,
          name: removed.name,
        });
      }
      const next = rawBagItems.filter(
        (entry) => `${entry.productId}::${entry.variantId}` !== itemKey
      );
      setRawBagItems(next);
      revalidateCouponForItems(next);
    },
    [bagItems, rawBagItems, revalidateCouponForItems]
  );

  const undoRemove = useCallback(() => {
    if (!lastRemovedItem) return;
    addToBag(lastRemovedItem.productId, lastRemovedItem.variantId, lastRemovedItem.quantity);
    setLastRemovedItem(null);
  }, [lastRemovedItem, addToBag]);

  const changeItemVariant = useCallback(
    (oldKey, newVariantId) => {
      const current = rawBagItems.find(
        (entry) => `${entry.productId}::${entry.variantId}` === oldKey
      );
      if (!current) return;

      const product = mockWatches.find((p) => p.id === current.productId);
      const targetVariant = product?.variants?.find((v) => v.id === newVariantId);
      if (!targetVariant || !targetVariant.inStock) return;

      const newKey = `${current.productId}::${newVariantId}`;
      if (newKey === oldKey) return;

      const existingSameTarget = rawBagItems.find(
        (entry) => `${entry.productId}::${entry.variantId}` === newKey
      );

      const next = existingSameTarget
        ? rawBagItems
            .filter((entry) => `${entry.productId}::${entry.variantId}` !== oldKey)
            .map((entry) =>
              `${entry.productId}::${entry.variantId}` === newKey
                ? { ...entry, quantity: entry.quantity + current.quantity }
                : entry
            )
        : rawBagItems.map((entry) =>
            `${entry.productId}::${entry.variantId}` === oldKey
              ? { ...entry, variantId: newVariantId }
              : entry
          );

      setRawBagItems(next);
      revalidateCouponForItems(next);
    },
    [rawBagItems, revalidateCouponForItems]
  );

  const applyCouponByCode = useCallback(
    (rawCode) => {
      const result = validateCouponCode(rawCode, pricing.merchandiseSubtotal, MOCK_COUPONS);
      if (result.valid && result.coupon) {
        setAppliedCouponCode(result.coupon.code);
        setCouponNotice(null);
      }
      return result;
    },
    [pricing.merchandiseSubtotal]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCouponCode(null);
    setCouponNotice(null);
  }, []);

  const toggleWishlist = useCallback((productId) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const selectedAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null,
    [addresses, selectedAddressId]
  );

  const addAddress = useCallback((addressData) => {
    const newId = `addr-${Date.now()}`;
    const newAddress = { ...addressData, id: newId };
    setAddresses((prev) => [newAddress, ...prev]);
    setSelectedAddressId(newId);
    return newAddress;
  }, []);

  const updateAddress = useCallback((addressId, addressData) => {
    setAddresses((prev) =>
      prev.map((addr) => (addr.id === addressId ? { ...addr, ...addressData, id: addressId } : addr))
    );
  }, []);

  const completeMockOrder = useCallback(
    ({ address, paymentMethodLabel }) => {
      const snapshot = buildOrderSnapshot({
        items: bagItems,
        pricing,
        address: address || selectedAddress,
        paymentMethodLabel,
        appliedCouponCode: effectiveAppliedCoupon?.code || null,
      });
      setLatestOrder(snapshot);
      setOrderHistory((prev) => [snapshot, ...prev.slice(0, 9)]);
      return snapshot;
    },
    [bagItems, pricing, selectedAddress, effectiveAppliedCoupon]
  );

  const continueShoppingReset = useCallback(() => {
    setRawBagItems([]);
    setAppliedCouponCode(null);
    setCouponNotice(null);
    setLastRemovedItem(null);
  }, []);

  const value = {
    catalogue: mockWatches,
    coupons: MOCK_COUPONS,
    bagItems,
    pricing,
    appliedCoupon: effectiveAppliedCoupon,
    couponNotice,
    dismissCouponNotice: () => setCouponNotice(null),
    lastRemovedItem,
    undoRemove,
    wishlistIds,
    toggleWishlist,
    addToBag,
    incrementQuantity,
    decrementQuantity,
    removeFromBag,
    changeItemVariant,
    applyCouponByCode,
    removeCoupon,
    addresses,
    selectedAddress,
    selectedAddressId: selectedAddress?.id || null,
    selectAddress: setSelectedAddressId,
    addAddress,
    updateAddress,
    lastPaymentMethod,
    setLastPaymentMethod,
    latestOrder,
    orderHistory,
    completeMockOrder,
    continueShoppingReset,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
