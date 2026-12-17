import { useState } from 'react';
import { formatINR } from '../utils/currency';
import { formatCouponExpiry } from '../domain/coupons';

export default function CouponCard({
  coupon,
  isAvailable,
  isApplied,
  isBestOffer = false,
  onApply,
  onRemove,
}) {
  const [termsOpen, setTermsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(coupon.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // Clipboard unavailable in restricted browser contexts
    }
  };

  return (
    <article
      data-testid={`coupon-card-${coupon.code}`}
      className={`rounded-2xl border p-5 transition-all ${
        isApplied
          ? 'border-[#2D6A4F] bg-[#2D6A4F]/5'
          : isAvailable
          ? 'border-[#E4DDD3] bg-white hover:border-[#9A7B4F]'
          : 'border-[#E4DDD3] bg-[#F1EBE1]/55 opacity-85'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2 flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center px-3 py-1 rounded-lg border border-dashed border-[#171614]/40 bg-[#FAF7F2] font-mono text-xs font-bold tracking-wider text-[#171614]">
              {coupon.code}
            </span>

            {isBestOffer && isAvailable && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#C85A32] text-white">
                Best Offer
              </span>
            )}

            {isApplied && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#2D6A4F] text-white">
                Applied
              </span>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="text-[11px] font-medium text-[#5C5852] hover:text-[#171614] underline cursor-pointer"
            >
              {copied ? 'Copied' : 'Copy code'}
            </button>
          </div>

          <div>
            <h3 className="font-editorial text-xl font-semibold text-[#171614]">
              {coupon.title}
            </h3>
            <p className="text-sm text-[#5C5852] mt-0.5">{coupon.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C5852] pt-1">
            <span>Min order: {formatINR(coupon.minOrderValue)}</span>
            <span>Expires: {formatCouponExpiry(coupon.expiryDate)}</span>
            {isAvailable && coupon.calculatedDiscount > 0 && (
              <span className="font-semibold text-[#2D6A4F]">
                Save {formatINR(coupon.calculatedDiscount)}
              </span>
            )}
          </div>

          {!isAvailable && coupon.reason && (
            <p className="text-xs font-semibold text-[#9A3412] bg-[#FEE2E2]/60 border border-[#FECACA] rounded-lg px-3 py-1.5 inline-block">
              {coupon.reason}
            </p>
          )}

          {coupon.terms && (
            <div>
              <button
                type="button"
                onClick={() => setTermsOpen((prev) => !prev)}
                className="text-xs font-medium text-[#5C5852] hover:text-[#171614] underline cursor-pointer"
              >
                {termsOpen ? 'Hide terms' : 'View terms'}
              </button>
              {termsOpen && (
                <p className="text-xs text-[#5C5852] mt-1.5 leading-relaxed bg-[#FAF7F2] border border-[#E4DDD3] rounded-lg p-2.5">
                  {coupon.terms}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-end">
          {isApplied ? (
            <button
              type="button"
              onClick={onRemove}
              className="px-4 py-2 rounded-xl border border-[#9A3412] text-xs font-semibold text-[#9A3412] hover:bg-[#FEE2E2]/50 transition-colors cursor-pointer"
            >
              Remove
            </button>
          ) : (
            <button
              type="button"
              disabled={!isAvailable}
              onClick={() => onApply(coupon.code)}
              className={`px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                isAvailable
                  ? 'bg-[#171614] text-[#FAF7F2] hover:bg-[#C85A32] cursor-pointer'
                  : 'bg-[#E4DDD3] text-[#5C5852] cursor-not-allowed'
              }`}
            >
              Apply
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
