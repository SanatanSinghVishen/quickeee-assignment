export default function QuantityStepper({
  quantity,
  itemName,
  onIncrement,
  onDecrement,
}) {
  return (
    <div
      className="inline-flex items-center rounded-lg border border-[#1F1B16]/12 bg-[#F7F4EE]"
      role="group"
      aria-label={`Quantity controls for ${itemName}`}
    >
      <button
        type="button"
        onClick={onDecrement}
        disabled={quantity <= 1}
        aria-label={`Decrease quantity of ${itemName}`}
        className={`w-9 h-9 flex items-center justify-center text-base font-medium rounded-l-lg transition-colors duration-150 ${
          quantity <= 1
            ? 'text-[#7B7266]/40 cursor-not-allowed'
            : 'text-[#1F1B16] hover:bg-[#EFE9DF] cursor-pointer'
        }`}
      >
        −
      </button>
      <span
        data-testid="item-quantity"
        className="tabular-nums w-9 text-center text-sm font-medium text-[#1F1B16]"
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        aria-label={`Increase quantity of ${itemName}`}
        className="w-9 h-9 flex items-center justify-center text-base font-medium text-[#1F1B16] hover:bg-[#EFE9DF] rounded-r-lg transition-colors duration-150 cursor-pointer"
      >
        +
      </button>
    </div>
  );
}
