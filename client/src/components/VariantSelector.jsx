export default function VariantSelector({
  variants = [],
  selectedVariant,
  onVariantChange,
}) {
  if (!variants.length) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-[#171614]">
          Watch Configuration
        </span>
        {selectedVariant && (
          <span className="text-xs font-medium text-[#5C5852]">
            {selectedVariant.caseSize} &bull; {selectedVariant.finish}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {variants.map((variant) => {
          const isSelected = selectedVariant?.id === variant.id;
          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => onVariantChange(variant)}
              className={`text-left p-3 rounded-xl border transition-all duration-150 ${
                isSelected
                  ? 'border-[#171614] bg-[#F1EBE1]/70 ring-1 ring-[#171614]'
                  : 'border-[#E4DDD3] bg-white hover:border-[#9A7B4F]'
              } ${!variant.inStock ? 'opacity-65' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-4 h-4 rounded-full border border-[#171614]/20 shrink-0"
                    style={{ backgroundColor: variant.colorHex || '#171614' }}
                  />
                  <span className="text-sm font-medium text-[#171614] truncate">
                    {variant.dialColor}
                  </span>
                </div>
                {!variant.inStock && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9A3412] bg-[#FEE2E2] px-1.5 py-0.5 rounded">
                    Out of stock
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5C5852] mt-1 truncate">
                {variant.strapColor} {variant.strapMaterial} &bull; {variant.caseSize}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
