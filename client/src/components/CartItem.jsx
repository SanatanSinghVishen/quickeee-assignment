import { Link } from 'react-router-dom';
import { getProductImageUrl } from '../utils/imageHelper';
import { formatINR } from '../utils/currency';
import QuantityStepper from './QuantityStepper';

export default function CartItem({
  item,
  onIncrement,
  onDecrement,
  onRemove,
  onVariantChange,
}) {
  const imageUrl = getProductImageUrl(item.image);
  const linePrice = item.unitPrice * item.quantity;
  const lineMrp = item.unitMrp * item.quantity;

  return (
    <article
      data-testid={`bag-item-${item.key}`}
      className="bg-white border border-[#E4DDD3] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
    >
      <Link
        to={`/products/${item.slug}`}
        className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-[#F6F2EB] p-2 shrink-0 flex items-center justify-center overflow-hidden border border-[#E4DDD3]"
      >
        <img
          src={imageUrl}
          alt={`${item.brand} ${item.name} — ${item.variant.dialColor}`}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/placeholder.svg';
          }}
          className="w-full h-full object-cover rounded-lg"
        />
      </Link>

      <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9A7B4F]">
              {item.brand}
            </p>
            <Link to={`/products/${item.slug}`}>
              <h3 className="font-editorial text-xl font-semibold text-[#171614] hover:text-[#C85A32] transition-colors truncate">
                {item.name}
              </h3>
            </Link>
            <p className="text-xs text-[#5C5852] mt-0.5">
              {item.variant.dialColor} &bull; {item.variant.strapColor} {item.variant.strapMaterial} &bull; {item.variant.caseSize} &bull; {item.variant.finish}
            </p>
          </div>

          <div className="sm:text-right tabular-nums shrink-0">
            <div className="text-lg font-bold text-[#171614]">{formatINR(linePrice)}</div>
            {lineMrp > linePrice && (
              <div className="flex sm:justify-end items-center gap-1.5 text-xs">
                <span className="text-[#5C5852] line-through">{formatINR(lineMrp)}</span>
                <span className="font-semibold text-[#C85A32]">
                  {item.discountPercent}% off
                </span>
              </div>
            )}
            <div className="text-[11px] text-[#5C5852] mt-0.5">
              {formatINR(item.unitPrice)} each
            </div>
          </div>
        </div>

        {/* Variant switcher + Quantity & Remove */}
        <div className="pt-3 border-t border-[#E4DDD3]/70 flex flex-wrap items-center justify-between gap-3">
          {item.availableVariants && item.availableVariants.length > 1 ? (
            <div className="flex items-center gap-2">
              <label
                htmlFor={`variant-select-${item.key}`}
                className="text-xs font-medium text-[#5C5852]"
              >
                Variant:
              </label>
              <select
                id={`variant-select-${item.key}`}
                aria-label={`Change variant for ${item.name}`}
                value={item.variantId}
                onChange={(e) => onVariantChange(item.key, e.target.value)}
                className="text-xs font-medium text-[#171614] bg-[#FAF7F2] border border-[#E4DDD3] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#171614]"
              >
                {item.availableVariants.map((variant) => (
                  <option
                    key={variant.id}
                    value={variant.id}
                    disabled={!variant.inStock}
                  >
                    {variant.dialColor} ({variant.caseSize}, {variant.strapColor})
                    {!variant.inStock ? ' — Out of stock' : ''}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <span className="text-xs text-[#5C5852]">
              Finish: <strong className="text-[#171614]">{item.variant.finish}</strong>
            </span>
          )}

          <div className="flex items-center gap-3 ml-auto">
            <QuantityStepper
              quantity={item.quantity}
              itemName={item.name}
              onIncrement={() => onIncrement(item.key)}
              onDecrement={() => onDecrement(item.key)}
            />
            <button
              type="button"
              onClick={() => onRemove(item.key)}
              aria-label={`Remove ${item.name} from bag`}
              className="text-xs font-semibold text-[#5C5852] hover:text-[#9A3412] px-2.5 py-2 rounded-lg hover:bg-[#FEE2E2]/50 transition-colors cursor-pointer"
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
