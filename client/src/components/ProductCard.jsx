import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getProductImageUrl } from '../utils/imageHelper';
import { formatINR } from '../utils/currency';
import { useStore } from '../context/storeContextValue';

export default function ProductCard({ product }) {
  const { addToBag, wishlistIds, toggleWishlist } = useStore();
  const variants = product.variants || [];
  const [selectedVariantId, setSelectedVariantId] = useState(variants[0]?.id || null);
  const [justAdded, setJustAdded] = useState(false);

  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0] || null;

  if (!activeVariant) return null;

  const isWishlisted = wishlistIds.includes(product.id);
  const imageUrl = getProductImageUrl(activeVariant.images?.[0]);

  const handleAddToBag = () => {
    if (!activeVariant.inStock) return;
    const res = addToBag(product.id, activeVariant.id, 1);
    if (res.added) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1200);
    }
  };

  return (
    <article
      data-testid={`product-card-${product.id}`}
      className="bg-white border border-[#E4DDD3] rounded-2xl overflow-hidden transition-all duration-200 hover:border-[#9A7B4F] hover:shadow-md flex flex-col h-full"
    >
      {/* Top Row: Brand, Badge & Wishlist */}
      <div className="px-4 pt-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852] truncate">
            {product.brand}
          </span>
          {product.badge && (
            <span className="text-[10px] font-semibold uppercase tracking-wider bg-[#F1EBE1] text-[#171614] px-2 py-0.5 rounded-full border border-[#E4DDD3] shrink-0">
              {product.badge}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={isWishlisted}
          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
            isWishlisted
              ? 'border-[#C85A32] bg-[#C85A32]/10 text-[#C85A32]'
              : 'border-[#E4DDD3] bg-[#FAF7F2] text-[#5C5852] hover:text-[#171614]'
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill={isWishlisted ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </button>
      </div>

      {/* Product Image */}
      <Link
        to={`/products/${product.slug}`}
        className="group relative flex items-center justify-center p-4 bg-[#F6F2EB] mx-4 mt-3 rounded-xl aspect-square overflow-hidden"
      >
        <img
          src={imageUrl}
          alt={`${product.brand} ${product.name} — ${activeVariant.dialColor} dial, ${activeVariant.strapColor} ${activeVariant.strapMaterial} strap`}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/placeholder.svg';
          }}
          className="w-full h-full object-cover rounded-lg transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        {!activeVariant.inStock && (
          <span className="absolute bottom-2.5 left-2.5 text-[10px] font-semibold uppercase tracking-wider bg-[#171614]/85 text-[#FAF7F2] px-2.5 py-1 rounded-full">
            Out of Stock
          </span>
        )}
      </Link>

      {/* Details & Variant Controls */}
      <div className="p-4 pt-3.5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider font-semibold text-[#9A7B4F]">
          <span>{product.category}</span>
          {product.rating && (
            <span className="text-[#5C5852] normal-case tracking-normal font-medium">
              ★ {product.rating.toFixed(1)}
            </span>
          )}
        </div>

        <Link to={`/products/${product.slug}`} className="mt-1 block">
          <h3 className="font-editorial text-xl font-semibold text-[#171614] hover:text-[#C85A32] transition-colors truncate">
            {product.name}
          </h3>
        </Link>

        {/* Functional Variant Selector */}
        <div className="mt-2.5 space-y-1.5">
          <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label={`Variants for ${product.name}`}>
            {variants.map((variant) => {
              const isSelected = variant.id === activeVariant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  aria-label={`${variant.dialColor} (${variant.caseSize}, ${variant.strapMaterial})${variant.inStock ? '' : ' - Out of stock'}`}
                  aria-pressed={isSelected}
                  title={`${variant.dialColor} • ${variant.caseSize} • ${variant.strapMaterial}`}
                  className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full border text-[11px] font-medium transition-all ${
                    isSelected
                      ? 'border-[#171614] bg-[#F1EBE1] text-[#171614]'
                      : 'border-[#E4DDD3] bg-white text-[#5C5852] hover:border-[#9A7B4F]'
                  } ${!variant.inStock ? 'opacity-60' : ''}`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-[#171614]/20 shrink-0"
                    style={{ backgroundColor: variant.colorHex || '#171614' }}
                  />
                  <span className="truncate max-w-[96px]">{variant.dialColor}</span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#5C5852] truncate">
            {activeVariant.caseSize} &bull; {activeVariant.strapColor} {activeVariant.strapMaterial}
          </p>
        </div>

        {/* Pricing */}
        <div className="mt-3 pt-2 flex items-baseline gap-2 tabular-nums flex-wrap">
          <span className="text-lg font-bold text-[#171614]">
            {formatINR(activeVariant.price)}
          </span>
          {activeVariant.mrp > activeVariant.price && (
            <span className="text-xs text-[#5C5852] line-through">
              {formatINR(activeVariant.mrp)}
            </span>
          )}
          {activeVariant.discount > 0 && (
            <span className="text-xs font-semibold text-[#C85A32]">
              {activeVariant.discount}% off
            </span>
          )}
        </div>

        {/* Add to Bag Action */}
        <div className="mt-auto pt-4 flex items-center gap-2">
          <button
            type="button"
            disabled={!activeVariant.inStock}
            onClick={handleAddToBag}
            className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all ${
              !activeVariant.inStock
                ? 'bg-[#F1EBE1] text-[#5C5852] cursor-not-allowed border border-[#E4DDD3]'
                : justAdded
                ? 'bg-[#2D6A4F] text-white'
                : 'bg-[#171614] text-[#FAF7F2] hover:bg-[#C85A32] cursor-pointer'
            }`}
          >
            {!activeVariant.inStock
              ? 'Out of Stock'
              : justAdded
              ? 'Added to Bag ✓'
              : 'Add to Bag'}
          </button>
          <Link
            to={`/products/${product.slug}`}
            className="py-2.5 px-3 rounded-xl border border-[#E4DDD3] text-xs font-semibold text-[#171614] hover:border-[#171614] transition-colors shrink-0"
            aria-label={`View details for ${product.name}`}
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
