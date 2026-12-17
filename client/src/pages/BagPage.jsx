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
          <div className="mb-6 rounded-xl border border-[#E4DDD3] bg-white px-4 py-3 flex items-center justify-between gap-3 text-sm">
            <span className="text-[#171614]">
              Removed <strong>{lastRemovedItem.name}</strong> from your bag.
            </span>
            <button
              type="button"
              onClick={undoRemove}
              className="font-semibold text-[#C85A32] hover:underline shrink-0 cursor-pointer"
            >
              Undo
            </button>
          </div>
        )}

        <div className="bg-white border border-[#E4DDD3] rounded-2xl p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-[#F1EBE1] border border-[#E4DDD3] mx-auto mb-5 flex items-center justify-center text-[#171614]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </div>
          <h1 className="font-editorial text-3xl font-semibold text-[#171614]">
            Your shopping bag is empty
          </h1>
          <p className="text-sm text-[#5C5852] mt-2 max-w-md mx-auto">
            Explore our curated watch collection across minimal, classic, chronograph, smart, adventure, and luxury lines.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[#171614] text-[#FAF7F2] px-7 py-3 text-sm font-semibold hover:bg-[#C85A32] transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-6 border-b border-[#E4DDD3]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A7B4F]">
            Step 02 &bull; Review Selection
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171614] mt-1">
            Shopping Bag ({pricing.itemCount} {pricing.itemCount === 1 ? 'watch' : 'watches'})
          </h1>
        </div>
        <Link
          to="/shop"
          className="text-sm font-semibold text-[#171614] hover:text-[#C85A32] transition-colors"
        >
          &larr; Continue Shopping
        </Link>
      </div>

      {/* Notices */}
      {couponNotice && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-[#C85A32]/30 bg-[#C85A32]/10 px-4 py-3 flex items-center justify-between gap-3 text-sm text-[#171614]"
        >
          <span>{couponNotice}</span>
          <button
            type="button"
            onClick={dismissCouponNotice}
            className="text-xs font-semibold text-[#C85A32] hover:underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {lastRemovedItem && (
        <div className="mb-5 rounded-xl border border-[#E4DDD3] bg-white px-4 py-3 flex items-center justify-between gap-3 text-sm">
          <span className="text-[#171614]">
            Removed <strong>{lastRemovedItem.name}</strong> from your bag.
          </span>
          <button
            type="button"
            onClick={undoRemove}
            className="font-semibold text-[#C85A32] hover:underline shrink-0 cursor-pointer"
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
            className={`rounded-2xl border p-4 text-sm font-medium ${
              pricing.isFreeDelivery
                ? 'bg-[#2D6A4F]/10 border-[#2D6A4F]/25 text-[#2D6A4F]'
                : 'bg-[#F1EBE1] border-[#E4DDD3] text-[#171614]'
            }`}
          >
            {pricing.isFreeDelivery ? (
              <span>You&apos;ve unlocked free delivery on this order.</span>
            ) : (
              <span>
                Add <strong>{formatINR(pricing.amountForFreeDelivery)}</strong> more for free delivery
                (standard fee ₹49 on orders up to ₹999).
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
          <div className="bg-white border border-[#E4DDD3] rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#171614]">
                Coupons &amp; Offers
              </h2>
              <Link
                to="/coupons"
                className="text-xs font-semibold text-[#C85A32] hover:underline"
              >
                {appliedCoupon ? 'Change' : 'View All'}
              </Link>
            </div>

            {appliedCoupon ? (
              <div className="mt-2 rounded-xl border border-[#2D6A4F]/30 bg-[#2D6A4F]/5 p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-bold tracking-wider text-[#171614]">
                    {appliedCoupon.code} APPLIED
                  </div>
                  <div className="text-xs text-[#2D6A4F] font-medium mt-0.5">
                    Saving {formatINR(pricing.couponDiscount)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  aria-label={`Remove coupon ${appliedCoupon.code}`}
                  className="text-xs font-semibold text-[#9A3412] hover:underline shrink-0 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <Link
                to="/coupons"
                className="mt-2 flex items-center justify-between rounded-xl border border-dashed border-[#9A7B4F] bg-[#FAF7F2] px-4 py-3 text-sm font-medium text-[#171614] hover:bg-[#F1EBE1] transition-colors"
              >
                <span>Apply a coupon code</span>
                <span className="text-[#C85A32] font-semibold">Browse &rarr;</span>
              </Link>
            )}
          </div>

          {/* Price Breakdown Card */}
          <div className="bg-white border border-[#E4DDD3] rounded-2xl p-5 space-y-5">
            <PriceBreakdown pricing={pricing} appliedCoupon={appliedCoupon} />

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 px-6 rounded-xl bg-[#171614] text-[#FAF7F2] font-semibold text-sm hover:bg-[#C85A32] transition-colors cursor-pointer"
            >
              Proceed to Checkout &bull; {formatINR(pricing.finalPayable)}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
