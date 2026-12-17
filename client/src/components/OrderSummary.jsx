import { formatINR } from '../utils/currency';
import { getProductImageUrl } from '../utils/imageHelper';
import PriceBreakdown from './PriceBreakdown';

export default function OrderSummary({
  items,
  pricing,
  appliedCoupon,
  payButtonLabel,
  isPayDisabled,
  isProcessing,
  onPay,
}) {
  return (
    <div className="bg-white border border-[#E4DDD3] rounded-2xl p-5 sm:p-6 space-y-5">
      <h2 className="font-editorial text-2xl font-semibold text-[#171614]">
        Order Summary
      </h2>

      <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
        {items.map((item) => (
          <div
            key={item.key}
            className="flex items-center gap-3 pb-3 border-b border-[#E4DDD3]/60 last:border-0 last:pb-0"
          >
            <img
              src={getProductImageUrl(item.image)}
              alt={item.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/placeholder.svg';
              }}
              className="w-12 h-12 rounded-lg object-cover bg-[#F6F2EB] border border-[#E4DDD3] shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#171614] truncate">{item.name}</p>
              <p className="text-[11px] text-[#5C5852] truncate">
                {item.variant.dialColor} &bull; {item.variant.caseSize} &bull; Qty {item.quantity}
              </p>
            </div>
            <div className="text-sm font-semibold text-[#171614] tabular-nums shrink-0">
              {formatINR(item.unitPrice * item.quantity)}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-[#E4DDD3] pt-4">
        <PriceBreakdown pricing={pricing} appliedCoupon={appliedCoupon} />
      </div>

      {/* Desktop Pay Button */}
      <div className="hidden lg:block pt-1">
        <button
          type="button"
          onClick={onPay}
          disabled={isPayDisabled || isProcessing}
          className={`w-full py-3.5 px-6 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
            isPayDisabled || isProcessing
              ? 'bg-[#E4DDD3] text-[#5C5852] cursor-not-allowed'
              : 'bg-[#171614] text-[#FAF7F2] hover:bg-[#C85A32] cursor-pointer'
          }`}
        >
          {isProcessing ? (
            <>
              <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              Processing Payment...
            </>
          ) : (
            payButtonLabel
          )}
        </button>
      </div>
    </div>
  );
}
