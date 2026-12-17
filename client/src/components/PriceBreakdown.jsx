import { formatINR } from '../utils/currency';

export default function PriceBreakdown({
  pricing,
  appliedCoupon = null,
  heading = 'Price Breakdown',
}) {
  return (
    <div className="space-y-3 text-sm tabular-nums">
      <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#171614]">
        {heading}
      </h2>

      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between text-[#5C5852]">
          <span>Total MRP</span>
          <span data-testid="price-total-mrp" className="text-[#171614]">
            {formatINR(pricing.totalMrp)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#5C5852]">
          <span>Product Discount</span>
          <span data-testid="price-product-discount" className="text-[#2D6A4F] font-medium">
            − {formatINR(pricing.productDiscount)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#171614] font-medium pt-2 border-t border-[#E4DDD3]/70">
          <span>Merchandise Subtotal</span>
          <span data-testid="price-subtotal">{formatINR(pricing.merchandiseSubtotal)}</span>
        </div>

        <div className="flex items-center justify-between text-[#5C5852]">
          <span>
            Coupon Discount
            {appliedCoupon ? ` (${appliedCoupon.code})` : ''}
          </span>
          <span
            data-testid="price-coupon-discount"
            className={pricing.couponDiscount > 0 ? 'text-[#2D6A4F] font-medium' : 'text-[#5C5852]'}
          >
            {pricing.couponDiscount > 0 ? `− ${formatINR(pricing.couponDiscount)}` : formatINR(0)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#5C5852]">
          <span>Delivery Fee</span>
          <span
            data-testid="price-delivery-fee"
            className={pricing.isFreeDelivery ? 'text-[#2D6A4F] font-semibold' : 'text-[#171614]'}
          >
            {pricing.isFreeDelivery ? 'FREE' : formatINR(pricing.deliveryFee)}
          </span>
        </div>
      </div>

      <div className="pt-3 border-t border-[#E4DDD3] flex items-center justify-between text-base font-bold text-[#171614]">
        <span>Amount Payable</span>
        <span data-testid="price-final-payable" className="text-xl">
          {formatINR(pricing.finalPayable)}
        </span>
      </div>

      {pricing.totalSavings > 0 && (
        <div
          data-testid="price-total-savings"
          className="rounded-xl bg-[#2D6A4F]/10 border border-[#2D6A4F]/20 px-3 py-2 text-xs font-semibold text-[#2D6A4F]"
        >
          You&apos;re saving {formatINR(pricing.totalSavings)} on this order
        </div>
      )}
    </div>
  );
}
