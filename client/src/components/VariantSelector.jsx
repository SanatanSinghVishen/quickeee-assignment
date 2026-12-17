export default function VariantSelector({
  variants = [],
  selectedVariant,
  onVariantChange,
}) {
  if (!variants.length) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-[#1F1B16]">
          Watch configuration
        </span>
        {selectedVariant && (
          <span className="text-xs font-medium text-[#5E554A]">
            {selectedVariant.caseSize} &bull; {selectedVariant.finish}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {variants.map((variant) => {
          const isSelected = selectedVariant?.id === variant.id;
          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => onVariantChange(variant)}
              className={`text-left p-3 rounded-lg border transition-colors duration-150 cursor-pointer ${
                isSelected
                  ? 'border-[#1F1B16] bg-[#EFE9DF]/80 ring-1 ring-[#1F1B16]'
                  : 'border-[#1F1B16]/12 bg-[#FDFBF7] hover:border-[#1F1B16]/35'
              } ${!variant.inStock ? 'opacity-65' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-4 h-4 rounded-full border border-[#1F1B16]/20 shrink-0"
                    style={{ backgroundColor: variant.colorHex || '#1F1B16' }}
                  />
                  <span className="text-sm font-medium text-[#1F1B16] truncate">
                    {variant.dialColor}
                  </span>
                </div>
                {!variant.inStock && (
                  <span className="text-xs font-medium text-[#B91C1C] bg-[#FEE2E2] px-1.5 py-0.5 rounded-md">
                    Out of stock
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5E554A] mt-1 truncate">
                {variant.strapColor} {variant.strapMaterial} &bull; {variant.caseSize}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
