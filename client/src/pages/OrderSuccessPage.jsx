import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/storeContextValue';
import { formatINR } from '../utils/currency';
import { getProductImageUrl } from '../utils/imageHelper';

export default function OrderSuccessPage() {
  const navigate = useNavigate();
  const { latestOrder, continueShoppingReset } = useStore();

  const handleContinueShopping = () => {
    continueShoppingReset();
    navigate('/shop');
  };

  const handleDownloadReceipt = () => {
    if (!latestOrder) return;
    const lines = [
      'CHRONOVA WATCH BOUTIQUE — ORDER RECEIPT',
      '=======================================',
      `Order ID: ${latestOrder.orderId}`,
      `Date: ${latestOrder.orderDate} at ${latestOrder.orderTime}`,
      `Payment Method: ${latestOrder.paymentMethod}`,
      `Amount Paid: ${formatINR(latestOrder.amountPaid)}`,
      `Estimated Delivery: ${latestOrder.estimatedDelivery}`,
      '',
      'Delivery Address:',
      `${latestOrder.deliveryAddress.fullName} (+91 ${latestOrder.deliveryAddress.mobile})`,
      `${latestOrder.deliveryAddress.house}, ${latestOrder.deliveryAddress.street}`,
      `${latestOrder.deliveryAddress.city}, ${latestOrder.deliveryAddress.state} - ${latestOrder.deliveryAddress.pinCode}`,
      '',
      'Items:',
      ...latestOrder.items.map(
        (item) =>
          `- ${item.brand} ${item.name} (${item.dialColor}, ${item.caseSize}, ${item.strapColor} ${item.strapMaterial}) x${item.quantity} = ${formatINR(item.lineTotal)}`
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${latestOrder.orderId}-receipt.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!latestOrder) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-[#E4DDD3] rounded-2xl p-10">
          <h1 className="font-editorial text-3xl font-semibold text-[#171614]">
            No recent order found
          </h1>
          <p className="text-sm text-[#5C5852] mt-2">
            Start exploring our timepieces to place a new order.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex rounded-full bg-[#171614] text-[#FAF7F2] px-7 py-3 text-sm font-semibold hover:bg-[#C85A32] transition-colors"
          >
            Browse Watches
          </Link>
        </div>
      </div>
    );
  }

  const addr = latestOrder.deliveryAddress;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <div className="bg-white border border-[#E4DDD3] rounded-2xl p-6 sm:p-10 space-y-8">
        {/* Animated Confirmation Header */}
        <div className="text-center space-y-3">
          <div
            data-testid="success-check-indicator"
            className="animate-check-pop w-16 h-16 rounded-full bg-[#2D6A4F]/15 border border-[#2D6A4F]/30 text-[#2D6A4F] mx-auto flex items-center justify-center"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2D6A4F]">
            Step 05 &bull; Payment Complete
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171614]">
            Order Confirmed
          </h1>
          <p className="text-sm text-[#5C5852] max-w-md mx-auto">
            Thank you for choosing CHRONOVA. Your mock order has been recorded and scheduled for insured dispatch.
          </p>
        </div>

        {/* Order Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-[#FAF7F2] border border-[#E4DDD3] p-5 text-sm tabular-nums">
          <div>
            <span className="text-xs text-[#5C5852] block">Order ID</span>
            <span data-testid="order-id" className="font-mono font-bold text-[#171614]">
              {latestOrder.orderId}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#5C5852] block">Amount Paid</span>
            <span data-testid="order-amount-paid" className="font-bold text-[#171614] text-base">
              {formatINR(latestOrder.amountPaid)}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#5C5852] block">Payment Method</span>
            <span data-testid="order-payment-method" className="font-medium text-[#171614]">
              {latestOrder.paymentMethod}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#5C5852] block">Order Date &amp; Time</span>
            <span data-testid="order-datetime" className="font-medium text-[#171614]">
              {latestOrder.orderDate} &bull; {latestOrder.orderTime}
            </span>
          </div>
          <div className="sm:col-span-2 pt-2 border-t border-[#E4DDD3]">
            <span className="text-xs text-[#5C5852] block">Estimated Delivery</span>
            <span data-testid="order-estimated-delivery" className="font-semibold text-[#2D6A4F]">
              {latestOrder.estimatedDelivery}
            </span>
          </div>
        </div>

        {/* Delivery Address Snapshot */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#171614]">
            Delivery Address
          </h2>
          <div
            data-testid="order-delivery-address"
            className="rounded-xl border border-[#E4DDD3] p-4 text-sm text-[#5C5852]"
          >
            <p className="font-semibold text-[#171614]">{addr.fullName}</p>
            <p className="mt-0.5">
              {addr.house}, {addr.street}, {addr.city}, {addr.state} — {addr.pinCode}
            </p>
            <p className="mt-0.5 text-xs">Mobile: +91 {addr.mobile}</p>
          </div>
        </div>

        {/* Purchased Items Snapshot */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#171614]">
            Items Ordered ({latestOrder.items.length})
          </h2>
          <div className="divide-y divide-[#E4DDD3] border border-[#E4DDD3] rounded-xl overflow-hidden">
            {latestOrder.items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="p-4 flex items-center gap-4 bg-white"
              >
                <img
                  src={getProductImageUrl(item.image)}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/placeholder.svg';
                  }}
                  className="w-14 h-14 rounded-lg object-cover bg-[#F6F2EB] border border-[#E4DDD3] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9A7B4F]">
                    {item.brand}
                  </p>
                  <p className="text-sm font-semibold text-[#171614] truncate">{item.name}</p>
                  <p className="text-xs text-[#5C5852] truncate">
                    {item.dialColor} &bull; {item.strapColor} {item.strapMaterial} &bull; {item.caseSize} &bull; Qty {item.quantity}
                  </p>
                </div>
                <div className="text-sm font-bold text-[#171614] tabular-nums shrink-0">
                  {formatINR(item.lineTotal)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={handleContinueShopping}
            className="flex-1 py-3.5 px-6 rounded-xl bg-[#171614] text-[#FAF7F2] text-sm font-semibold hover:bg-[#C85A32] transition-colors cursor-pointer"
          >
            Continue Shopping
          </button>
          <button
            type="button"
            onClick={handleDownloadReceipt}
            className="py-3.5 px-5 rounded-xl border border-[#E4DDD3] text-sm font-semibold text-[#171614] hover:border-[#171614] transition-colors cursor-pointer"
          >
            Download Receipt
          </button>
        </div>
      </div>
    </div>
  );
}
