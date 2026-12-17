import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/storeContextValue';
import { formatINR } from '../utils/currency';
import CartItem from '../components/CartItem';
import PriceBreakdown from '../components/PriceBreakdown';

export default function BagPage() {
  const navigate = useNavigate();
  const {
    bagItems,
    pricing,
    appliedCoupon,
    couponNotice,
    dismissCouponNotice,
    lastRemovedItem,
    undoRemove,
    incrementQuantity,
    decrementQuantity,
    removeFromBag,
    changeItemVariant,
    removeCoupon,
  } = useStore();

  if (bagItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        {lastRemovedItem && (
          <div className="mb-6 rounded-xl border border-[#1F1B16]/10 bg-[#FDFBF7] px-4 py-3 flex items-center justify-between gap-3 text-sm">
            <span className="text-[#1F1B16]">
              Removed <strong className="font-semibold">{lastRemovedItem.name}</strong> from your bag
            </span>
            <button
              type="button"
              onClick={undoRemove}
              className="font-medium text-[#B84A24] hover:underline shrink-0 cursor-pointer"
            >
              Undo
            </button>
          </div>
        )}

        <div className="bg-[#FDFBF7] border border-[#1F1B16]/10 rounded-xl p-10 text-center">
          <div className="w-14 h-14 rounded-lg bg-[#EFE9DF] border border-[#1F1B16]/8 mx-auto mb-5 flex items-center justify-center text-[#5E554A]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </div>
          <h1 className="font-editorial text-3xl font-medium text-[#1F1B16]">
            Your shopping bag is empty
          </h1>
          <p className="text-sm text-[#5E554A] mt-2 max-w-md mx-auto">
            Explore our curated watch collection across minimal, classic, chronograph, smart, adventure, and luxury lines
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#1F1B16] text-[#F7F4EE] px-6 py-3 text-sm font-medium hover:bg-[#B84A24] transition-colors duration-150"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-6 border-b border-[#1F1B16]/10">
        <div>
          <div className="flex items-center gap-2.5 text-xs font-medium text-[#8C6D42] mb-1">
            <span className="w-6 h-px bg-[#B84A24]" aria-hidden="true" />
            <span>Step 2 of 5</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1F1B16]">
            Shopping Bag ({pricing.itemCount} {pricing.itemCount === 1 ? 'watch' : 'watches'})
          </h1>
        </div>
        <Link
          to="/shop"
          className="text-sm font-medium text-[#1F1B16] hover:text-[#B84A24] transition-colors duration-150"
        >
          &larr; Continue Shopping
        </Link>
      </div>

      {/* Notices */}
      {couponNotice && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-[#B84A24]/30 bg-[#B84A24]/8 px-4 py-3 flex items-center justify-between gap-3 text-sm text-[#1F1B16]"
        >
          <span>{couponNotice}</span>
          <button
            type="button"
            onClick={dismissCouponNotice}
            className="text-xs font-medium text-[#B84A24] hover:underline shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {lastRemovedItem && (
        <div className="mb-5 rounded-xl border border-[#1F1B16]/10 bg-[#FDFBF7] px-4 py-3 flex items-center justify-between gap-3 text-sm">
          <span className="text-[#1F1B16]">
            Removed <strong className="font-semibold">{lastRemovedItem.name}</strong> from your bag
          </span>
          <button
            type="button"
            onClick={undoRemove}
            className="font-medium text-[#B84A24] hover:underline shrink-0 cursor-pointer"
          >
            Undo
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Items & Delivery Progress */}
        <div className="lg:col-span-8 space-y-4">
          {/* Free Delivery Threshold Banner */}
          <div
            data-testid="delivery-threshold-banner"
            className={`rounded-xl border p-4 text-sm font-medium ${
              pricing.isFreeDelivery
                ? 'bg-[#1E6B47]/8 border-[#1E6B47]/20 text-[#1E6B47]'
                : 'bg-[#EFE9DF] border-[#1F1B16]/8 text-[#1F1B16]'
            }`}
          >
            {pricing.isFreeDelivery ? (
              <span>Free delivery unlocked on this order</span>
            ) : (
              <span>
                Add <strong className="font-semibold tabular-nums">{formatINR(pricing.amountForFreeDelivery)}</strong> more for free delivery
                (standard fee ₹49 on orders up to ₹999)
              </span>
            )}
          </div>

          {bagItems.map((item) => (
            <CartItem
              key={item.key}
              item={item}
              onIncrement={incrementQuantity}
              onDecrement={decrementQuantity}
              onRemove={removeFromBag}
              onVariantChange={changeItemVariant}
            />
          ))}
        </div>

        {/* Right: Coupons & Price Breakdown */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          {/* Coupon Box */}
          <div className="bg-[#FDFBF7] border border-[#1F1B16]/10 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="text-sm font-semibold text-[#1F1B16]">
                Coupons &amp; offers
              </h2>
              <Link
                to="/coupons"
                className="text-xs font-medium text-[#B84A24] hover:underline"
              >
                {appliedCoupon ? 'Change' : 'View all'}
              </Link>
            </div>

            {appliedCoupon ? (
              <div className="mt-2 rounded-lg border border-[#1E6B47]/25 bg-[#1E6B47]/6 p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-mono font-semibold text-[#1F1B16]">
                    {appliedCoupon.code} applied
                  </div>
                  <div className="text-xs text-[#1E6B47] font-medium mt-0.5 tabular-nums">
                    Saving {formatINR(pricing.couponDiscount)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  aria-label={`Remove coupon ${appliedCoupon.code}`}
                  className="text-xs font-medium text-[#B91C1C] hover:underline shrink-0 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <Link
                to="/coupons"
                className="mt-2 flex items-center justify-between rounded-lg border border-dashed border-[#8C6D42]/60 bg-[#F7F4EE] px-4 py-3 text-sm font-medium text-[#1F1B16] hover:bg-[#EFE9DF] transition-colors duration-150"
              >
                <span>Apply a coupon code</span>
                <span className="text-[#B84A24] font-medium">Browse &rarr;</span>
              </Link>
            )}
          </div>

          {/* Price Breakdown Card */}
          <div className="bg-[#FDFBF7] border border-[#1F1B16]/10 rounded-xl p-5 space-y-5">
            <PriceBreakdown pricing={pricing} appliedCoupon={appliedCoupon} />

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-3 px-6 rounded-lg bg-[#1F1B16] text-[#F7F4EE] font-medium text-sm hover:bg-[#B84A24] active:scale-[0.98] transition-[background-color,transform] duration-150 cursor-pointer tabular-nums"
            >
              Proceed to Checkout &bull; {formatINR(pricing.finalPayable)}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
