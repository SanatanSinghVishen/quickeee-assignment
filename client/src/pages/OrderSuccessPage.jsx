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
        <div className="bg-[#FDFBF7] border border-[#1F1B16]/10 rounded-xl p-10">
          <h1 className="font-editorial text-3xl font-medium text-[#1F1B16]">
            No recent order found
          </h1>
          <p className="text-sm text-[#5E554A] mt-2">
            Explore our watch collection to place a new order
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex rounded-lg bg-[#1F1B16] text-[#F7F4EE] px-6 py-3 text-sm font-medium hover:bg-[#B84A24] transition-colors duration-150"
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
      <div className="bg-[#FDFBF7] border border-[#1F1B16]/10 rounded-xl p-6 sm:p-10 space-y-8">
        {/* Animated Confirmation Header */}
        <div className="text-center space-y-3">
          <div
            data-testid="success-check-indicator"
            className="animate-check-pop w-14 h-14 rounded-full bg-[#1E6B47]/12 border border-[#1E6B47]/25 text-[#1E6B47] mx-auto flex items-center justify-center"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>

          <p className="text-xs font-medium text-[#1E6B47]">
            Step 5 of 5 &bull; Payment complete
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1F1B16]">
            Order Confirmed
          </h1>
          <p className="text-sm text-[#5E554A] max-w-md mx-auto">
            Thank you for choosing CHRONOVA. Your mock order has been recorded and scheduled for insured dispatch.
          </p>
        </div>

        {/* Order Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-[#F7F4EE] border border-[#1F1B16]/10 p-5 text-sm tabular-nums">
          <div>
            <span className="text-xs text-[#7B7266] block">Order ID</span>
            <span data-testid="order-id" className="font-mono font-semibold text-[#1F1B16]">
              {latestOrder.orderId}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#7B7266] block">Amount paid</span>
            <span data-testid="order-amount-paid" className="font-semibold text-[#1F1B16] text-base">
              {formatINR(latestOrder.amountPaid)}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#7B7266] block">Payment method</span>
            <span data-testid="order-payment-method" className="font-medium text-[#1F1B16]">
              {latestOrder.paymentMethod}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#7B7266] block">Order date &amp; time</span>
            <span data-testid="order-datetime" className="font-medium text-[#1F1B16]">
              {latestOrder.orderDate} &bull; {latestOrder.orderTime}
            </span>
          </div>
          <div className="sm:col-span-2 pt-3 border-t border-[#1F1B16]/8">
            <span className="text-xs text-[#7B7266] block">Estimated delivery</span>
            <span data-testid="order-estimated-delivery" className="font-medium text-[#1E6B47]">
              {latestOrder.estimatedDelivery}
            </span>
          </div>
        </div>

        {/* Delivery Address Snapshot */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-[#1F1B16]">
            Delivery address
          </h2>
          <div
            data-testid="order-delivery-address"
            className="rounded-lg border border-[#1F1B16]/10 bg-[#F7F4EE]/50 p-4 text-sm text-[#5E554A]"
          >
            <p className="font-medium text-[#1F1B16]">{addr.fullName}</p>
            <p className="mt-0.5">
              {addr.house}, {addr.street}, {addr.city}, {addr.state} — {addr.pinCode}
            </p>
            <p className="mt-0.5 text-xs tabular-nums">Mobile: +91 {addr.mobile}</p>
          </div>
        </div>

        {/* Purchased Items Snapshot */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-[#1F1B16]">
            Items ordered ({latestOrder.items.length})
          </h2>
          <div className="divide-y divide-[#1F1B16]/8 border border-[#1F1B16]/10 rounded-lg overflow-hidden">
            {latestOrder.items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="p-4 flex items-center gap-4 bg-[#FDFBF7]"
              >
                <img
                  src={getProductImageUrl(item.image)}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/placeholder.svg';
                  }}
                  className="w-14 h-14 rounded-lg object-cover bg-[#F6F2EB] border border-[#1F1B16]/8 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[#8C6D42]">
                    {item.brand}
                  </p>
                  <p className="text-sm font-medium text-[#1F1B16] truncate">{item.name}</p>
                  <p className="text-xs text-[#5E554A] truncate">
                    {item.dialColor} &bull; {item.strapColor} {item.strapMaterial} &bull; {item.caseSize} &bull; Qty {item.quantity}
                  </p>
                </div>
                <div className="text-sm font-semibold text-[#1F1B16] tabular-nums shrink-0">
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
            className="flex-1 py-3 px-6 rounded-lg bg-[#1F1B16] text-[#F7F4EE] text-sm font-medium hover:bg-[#B84A24] active:scale-[0.98] transition-[background-color,transform] duration-150 cursor-pointer"
          >
            Continue Shopping
          </button>
          <button
            type="button"
            onClick={handleDownloadReceipt}
            className="py-3 px-5 rounded-lg border border-[#1F1B16]/12 text-sm font-medium text-[#1F1B16] hover:border-[#1F1B16]/35 transition-colors duration-150 cursor-pointer"
          >
            Download Receipt
          </button>
        </div>
      </div>
    </div>
  );
}
