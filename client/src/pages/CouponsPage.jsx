import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/storeContextValue';
import { partitionCoupons } from '../domain/coupons';
import { formatINR } from '../utils/currency';
import CouponCard from '../components/CouponCard';

export default function CouponsPage() {
  const navigate = useNavigate();
  const {
    coupons,
    bagItems,
    pricing,
    appliedCoupon,
    applyCouponByCode,
    removeCoupon,
  } = useStore();

  const [manualCode, setManualCode] = useState('');
  const [validationError, setValidationError] = useState(null);

  const { available, unavailable, bestOfferCode } = useMemo(
    () => partitionCoupons(coupons, pricing.merchandiseSubtotal),
    [coupons, pricing.merchandiseSubtotal]
  );

  const handleApplyCode = (codeToApply) => {
    const result = applyCouponByCode(codeToApply);
    if (!result.valid) {
      setValidationError(result.error);
      return;
    }
    setValidationError(null);
    navigate('/bag');
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    handleApplyCode(manualCode);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-6 border-b border-[#E4DDD3]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A7B4F]">
            Step 03 &bull; Exclusive Offers
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171614] mt-1">
            Apply a Coupon
          </h1>
          <p className="text-sm text-[#5C5852] mt-1">
            Current merchandise subtotal:{' '}
            <strong className="text-[#171614] tabular-nums">
              {formatINR(pricing.merchandiseSubtotal)}
            </strong>{' '}
            (one coupon per order)
          </p>
        </div>

        <Link
          to="/bag"
          className="text-sm font-semibold text-[#171614] hover:text-[#C85A32] transition-colors"
        >
          &larr; Back to Bag
        </Link>
      </div>

      {bagItems.length === 0 && (
        <div className="mb-6 rounded-2xl border border-[#E4DDD3] bg-[#F1EBE1]/70 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-sm">
          <span>Your bag is currently empty. Add a watch to unlock available coupons.</span>
          <Link
            to="/shop"
            className="font-semibold text-[#C85A32] hover:underline shrink-0"
          >
            Browse Watches &rarr;
          </Link>
        </div>
      )}

      {/* Manual Code Entry */}
      <form
        onSubmit={handleManualSubmit}
        noValidate
        className="bg-white border border-[#E4DDD3] rounded-2xl p-4 sm:p-5 mb-8"
      >
        <label
          htmlFor="manual-coupon-input"
          className="text-xs font-semibold uppercase tracking-[0.14em] text-[#171614] block mb-2.5"
        >
          Enter Coupon Code
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="manual-coupon-input"
            type="text"
            value={manualCode}
            onChange={(e) => {
              setManualCode(e.target.value.toUpperCase());
              if (validationError) setValidationError(null);
            }}
            placeholder="e.g. WELCOME200 or TIME15"
            className="flex-1 rounded-xl border border-[#E4DDD3] bg-[#FAF7F2] px-4 py-2.5 text-sm font-mono uppercase tracking-wider text-[#171614] placeholder:normal-case placeholder:font-sans placeholder:tracking-normal focus:outline-none focus:border-[#171614]"
          />
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#171614] text-[#FAF7F2] text-sm font-semibold hover:bg-[#C85A32] transition-colors cursor-pointer shrink-0"
          >
            Apply Code
          </button>
        </div>

        {validationError && (
          <p role="alert" className="mt-2.5 text-xs font-semibold text-[#9A3412]">
            {validationError}
          </p>
        )}
      </form>

      {/* Available Coupons */}
      <section aria-labelledby="available-coupons-heading" className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2
            id="available-coupons-heading"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171614]"
          >
            Available ({available.length})
          </h2>
        </div>

        {available.length > 0 ? (
          <div className="space-y-4">
            {available.map((coupon) => (
              <CouponCard
                key={coupon.code}
                coupon={coupon}
                isAvailable
                isApplied={appliedCoupon?.code === coupon.code}
                isBestOffer={bestOfferCode === coupon.code}
                onApply={handleApplyCode}
                onRemove={removeCoupon}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E4DDD3] bg-white p-6 text-sm text-[#5C5852]">
            No coupons are currently eligible for this subtotal. Review the unavailable offers below to see how much more to add.
          </div>
        )}
      </section>

      {/* Unavailable Coupons */}
      <section aria-labelledby="unavailable-coupons-heading">
        <h2
          id="unavailable-coupons-heading"
          className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C5852] mb-4"
        >
          Unavailable ({unavailable.length})
        </h2>

        <div className="space-y-4">
          {unavailable.map((coupon) => (
            <CouponCard
              key={coupon.code}
              coupon={coupon}
              isAvailable={false}
              isApplied={false}
              onApply={handleApplyCode}
              onRemove={removeCoupon}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
