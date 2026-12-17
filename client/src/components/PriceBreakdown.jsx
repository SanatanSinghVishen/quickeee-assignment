import { formatINR } from '../utils/currency';

export default function PriceBreakdown({
  pricing,
  appliedCoupon = null,
  heading = 'Price breakdown',
}) {
  return (
    <div className="space-y-3 text-sm tabular-nums">
      <h2 className="text-sm font-semibold text-[#1F1B16]">
        {heading}
      </h2>

      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between text-[#5E554A]">
          <span>Total MRP</span>
          <span data-testid="price-total-mrp" className="text-[#1F1B16]">
            {formatINR(pricing.totalMrp)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#5E554A]">
          <span>Product discount</span>
          <span data-testid="price-product-discount" className="text-[#1E6B47] font-medium">
            − {formatINR(pricing.productDiscount)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#1F1B16] font-medium pt-2 border-t border-[#1F1B16]/8">
          <span>Merchandise subtotal</span>
          <span data-testid="price-subtotal">{formatINR(pricing.merchandiseSubtotal)}</span>
        </div>

        <div className="flex items-center justify-between text-[#5E554A]">
          <span>
            Coupon discount
            {appliedCoupon ? ` (${appliedCoupon.code})` : ''}
          </span>
          <span
            data-testid="price-coupon-discount"
            className={pricing.couponDiscount > 0 ? 'text-[#1E6B47] font-medium' : 'text-[#7B7266]'}
          >
            {pricing.couponDiscount > 0 ? `− ${formatINR(pricing.couponDiscount)}` : formatINR(0)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#5E554A]">
          <span>Delivery fee</span>
          <span
            data-testid="price-delivery-fee"
            className={pricing.isFreeDelivery ? 'text-[#1E6B47] font-semibold' : 'text-[#1F1B16]'}
          >
            {pricing.isFreeDelivery ? 'FREE' : formatINR(pricing.deliveryFee)}
          </span>
        </div>
      </div>

      <div className="pt-3 border-t border-[#1F1B16]/10 flex items-center justify-between text-base font-semibold text-[#1F1B16]">
        <span>Amount payable</span>
        <span data-testid="price-final-payable" className="text-xl">
          {formatINR(pricing.finalPayable)}
        </span>
      </div>

      {pricing.totalSavings > 0 && (
        <div
          data-testid="price-total-savings"
          className="rounded-lg bg-[#1E6B47]/10 border border-[#1E6B47]/20 px-3 py-2 text-xs font-medium text-[#1E6B47]"
        >
          You&apos;re saving {formatINR(pricing.totalSavings)} on this order
        </div>
      )}
    </div>
  );
}
