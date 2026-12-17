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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-6 border-b border-[#1F1B16]/10">
        <div>
          <div className="flex items-center gap-2.5 text-xs font-medium text-[#8C6D42] mb-1">
            <span className="w-6 h-px bg-[#B84A24]" aria-hidden="true" />
            <span>Step 3 of 5</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1F1B16]">
            Apply a Coupon
          </h1>
          <p className="text-sm text-[#5E554A] mt-1">
            Merchandise subtotal:{' '}
            <strong className="font-semibold text-[#1F1B16] tabular-nums">
              {formatINR(pricing.merchandiseSubtotal)}
            </strong>{' '}
            &bull; One coupon per order
          </p>
        </div>

        <Link
          to="/bag"
          className="text-sm font-medium text-[#1F1B16] hover:text-[#B84A24] transition-colors duration-150"
        >
          &larr; Back to Bag
        </Link>
      </div>

      {bagItems.length === 0 && (
        <div className="mb-6 rounded-xl border border-[#1F1B16]/10 bg-[#EFE9DF]/70 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-sm">
          <span>Your bag is empty. Add a watch to unlock available offers</span>
          <Link
            to="/shop"
            className="font-medium text-[#B84A24] hover:underline shrink-0"
          >
            Browse Watches &rarr;
          </Link>
        </div>
      )}

      {/* Manual Code Entry */}
      <form
        onSubmit={handleManualSubmit}
        noValidate
        className="bg-[#FDFBF7] border border-[#1F1B16]/10 rounded-xl p-4 sm:p-5 mb-8"
      >
        <label
          htmlFor="manual-coupon-input"
          className="text-sm font-semibold text-[#1F1B16] block mb-2.5"
        >
          Enter coupon code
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
            placeholder="WELCOME200"
            className="flex-1 rounded-lg border border-[#1F1B16]/12 bg-[#F7F4EE] px-4 py-2.5 text-sm font-mono uppercase text-[#1F1B16] placeholder:normal-case placeholder:font-sans placeholder:text-[#7B7266] focus:outline-none focus:border-[#1F1B16]"
          />
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-[#1F1B16] text-[#F7F4EE] text-sm font-medium hover:bg-[#B84A24] transition-colors duration-150 cursor-pointer shrink-0"
          >
            Apply Code
          </button>
        </div>

        {validationError && (
          <p role="alert" className="mt-2.5 text-xs font-medium text-[#B91C1C]">
            {validationError}
          </p>
        )}
      </form>

      {/* Available Coupons */}
      <section aria-labelledby="available-coupons-heading" className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2
            id="available-coupons-heading"
            className="text-sm font-semibold text-[#1F1B16]"
          >
            Available offers ({available.length})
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
          <div className="rounded-xl border border-[#1F1B16]/10 bg-[#FDFBF7] p-6 text-sm text-[#5E554A]">
            No coupons are eligible for this subtotal yet. Review unavailable offers below to see how much more to add
          </div>
        )}
      </section>

      {/* Unavailable Coupons */}
      <section aria-labelledby="unavailable-coupons-heading">
        <h2
          id="unavailable-coupons-heading"
          className="text-sm font-semibold text-[#5E554A] mb-4"
        >
          Unavailable offers ({unavailable.length})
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
