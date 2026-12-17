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
    <div className="bg-[#FDFBF7] border border-[#1F1B16]/10 rounded-xl p-5 sm:p-6 space-y-5">
      <h2 className="text-lg font-semibold text-[#1F1B16]">
        Order summary
      </h2>

      <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
        {items.map((item) => (
          <div
            key={item.key}
            className="flex items-center gap-3 pb-3 border-b border-[#1F1B16]/8 last:border-0 last:pb-0"
          >
            <img
              src={getProductImageUrl(item.image)}
              alt={item.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/placeholder.svg';
              }}
              className="w-12 h-12 rounded-lg object-cover bg-[#F6F2EB] border border-[#1F1B16]/8 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[#1F1B16] truncate">{item.name}</p>
              <p className="text-xs text-[#5E554A] truncate">
                {item.variant.dialColor} &bull; {item.variant.caseSize} &bull; Qty {item.quantity}
              </p>
            </div>
            <div className="text-sm font-semibold text-[#1F1B16] tabular-nums shrink-0">
              {formatINR(item.unitPrice * item.quantity)}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-[#1F1B16]/10 pt-4">
        <PriceBreakdown pricing={pricing} appliedCoupon={appliedCoupon} />
      </div>

      {/* Desktop Pay Button */}
      <div className="hidden lg:block pt-1">
        <button
          type="button"
          onClick={onPay}
          disabled={isPayDisabled || isProcessing}
          className={`w-full py-3 px-6 rounded-lg text-sm font-medium transition-[background-color,transform] duration-150 flex items-center justify-center gap-2 tabular-nums ${
            isPayDisabled || isProcessing
              ? 'bg-[#EFE9DF] text-[#7B7266] cursor-not-allowed'
              : 'bg-[#1F1B16] text-[#F7F4EE] hover:bg-[#B84A24] active:scale-[0.98] cursor-pointer'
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
