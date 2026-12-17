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
      className={`rounded-xl border p-5 transition-colors duration-150 ${
        isApplied
          ? 'border-[#1E6B47] bg-[#1E6B47]/5'
          : isAvailable
          ? 'border-[#1F1B16]/10 bg-[#FDFBF7] hover:border-[#1F1B16]/25'
          : 'border-[#1F1B16]/8 bg-[#EFE9DF]/60 opacity-85'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2 flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center px-3 py-1 rounded-md border border-dashed border-[#1F1B16]/30 bg-[#F7F4EE] font-mono text-xs font-semibold text-[#1F1B16]">
              {coupon.code}
            </span>

            {isBestOffer && isAvailable && (
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-[#B84A24] text-[#FDFBF7]">
                Best Offer
              </span>
            )}

            {isApplied && (
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-[#1E6B47] text-[#FDFBF7]">
                Applied
              </span>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="text-xs font-medium text-[#5E554A] hover:text-[#1F1B16] underline cursor-pointer"
            >
              {copied ? 'Copied' : 'Copy code'}
            </button>
          </div>

          <div>
            <h3 className="text-base font-semibold text-[#1F1B16]">
              {coupon.title}
            </h3>
            <p className="text-sm text-[#5E554A] mt-0.5">{coupon.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#7B7266] pt-1 tabular-nums">
            <span>Min order: {formatINR(coupon.minOrderValue)}</span>
            <span>Expires: {formatCouponExpiry(coupon.expiryDate)}</span>
            {isAvailable && coupon.calculatedDiscount > 0 && (
              <span className="font-medium text-[#1E6B47]">
                Save {formatINR(coupon.calculatedDiscount)}
              </span>
            )}
          </div>

          {!isAvailable && coupon.reason && (
            <p className="text-xs font-medium text-[#B91C1C] bg-[#FEE2E2]/60 border border-[#FECACA] rounded-lg px-3 py-1.5 inline-block">
              {coupon.reason}
            </p>
          )}

          {coupon.terms && (
            <div>
              <button
                type="button"
                onClick={() => setTermsOpen((prev) => !prev)}
                className="text-xs font-medium text-[#5E554A] hover:text-[#1F1B16] underline cursor-pointer"
              >
                {termsOpen ? 'Hide terms' : 'View terms'}
              </button>
              {termsOpen && (
                <p className="text-xs text-[#5E554A] mt-2 leading-relaxed bg-[#F7F4EE] border border-[#1F1B16]/10 rounded-lg p-3">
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
              className="px-4 py-2 rounded-lg border border-[#B91C1C]/40 text-xs font-medium text-[#B91C1C] hover:bg-[#FEE2E2]/50 transition-colors duration-150 cursor-pointer"
            >
              Remove
            </button>
          ) : (
            <button
              type="button"
              disabled={!isAvailable}
              onClick={() => onApply(coupon.code)}
              className={`px-5 py-2.5 rounded-lg text-xs font-medium transition-colors duration-150 ${
                isAvailable
                  ? 'bg-[#1F1B16] text-[#F7F4EE] hover:bg-[#B84A24] cursor-pointer'
                  : 'bg-[#EFE9DF] text-[#7B7266] cursor-not-allowed'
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
