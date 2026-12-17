export default function QuantityStepper({
  quantity,
  itemName,
  onIncrement,
  onDecrement,
}) {
  return (
    <div
      className="inline-flex items-center rounded-xl border border-[#E4DDD3] bg-[#FAF7F2]"
      role="group"
      aria-label={`Quantity controls for ${itemName}`}
    >
      <button
        type="button"
        onClick={onDecrement}
        disabled={quantity <= 1}
        aria-label={`Decrease quantity of ${itemName}`}
        className={`w-9 h-9 flex items-center justify-center text-base font-semibold rounded-l-xl transition-colors ${
          quantity <= 1
            ? 'text-[#5C5852]/40 cursor-not-allowed'
            : 'text-[#171614] hover:bg-[#F1EBE1] cursor-pointer'
        }`}
      >
        −
      </button>
      <span
        data-testid="item-quantity"
        className="tabular-nums w-9 text-center text-sm font-semibold text-[#171614]"
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        aria-label={`Increase quantity of ${itemName}`}
        className="w-9 h-9 flex items-center justify-center text-base font-semibold text-[#171614] hover:bg-[#F1EBE1] rounded-r-xl transition-colors cursor-pointer"
      >
        +
      </button>
    </div>
  );
}
