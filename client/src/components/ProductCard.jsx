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
      className="bg-[#FDFBF7] border border-[#1F1B16]/10 rounded-xl overflow-hidden transition-[border-color,box-shadow] duration-150 hover:border-[#1F1B16]/25 hover:shadow-[0_1px_2px_rgba(31,27,22,0.05)] flex flex-col h-full"
    >
      {/* Top Row: Brand, Badge & Wishlist */}
      <div className="px-4 pt-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-medium text-[#5E554A] truncate">
            {product.brand}
          </span>
          {product.badge && (
            <span className="text-xs font-medium bg-[#EFE9DF] text-[#1F1B16] px-2 py-0.5 rounded-md border border-[#1F1B16]/8 shrink-0">
              {product.badge}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={isWishlisted}
          className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors duration-150 shrink-0 cursor-pointer ${
            isWishlisted
              ? 'border-[#B84A24]/30 bg-[#B84A24]/10 text-[#B84A24]'
              : 'border-[#1F1B16]/10 bg-[#F7F4EE] text-[#7B7266] hover:text-[#1F1B16]'
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill={isWishlisted ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </button>
      </div>

      {/* Product Image */}
      <Link
        to={`/products/${product.slug}`}
        className="relative flex items-center justify-center p-3 bg-[#F6F2EB] mx-4 mt-3 rounded-lg aspect-square overflow-hidden"
      >
        <img
          src={imageUrl}
          alt={`${product.brand} ${product.name} — ${activeVariant.dialColor} dial, ${activeVariant.strapColor} ${activeVariant.strapMaterial} strap`}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/placeholder.svg';
          }}
          className="w-full h-full object-cover rounded-md"
          loading="lazy"
        />
        {!activeVariant.inStock && (
          <span className="absolute bottom-2 left-2 text-xs font-medium bg-[#1F1B16]/90 text-[#F7F4EE] px-2.5 py-1 rounded-md">
            Out of Stock
          </span>
        )}
      </Link>

      {/* Details & Variant Controls */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-[#8C6D42] font-medium">{product.category}</span>
          {product.rating && (
            <span className="inline-flex items-center gap-1 text-[#5E554A] tabular-nums">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="text-[#8C6D42]"
                aria-hidden="true"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              {product.rating.toFixed(1)}
            </span>
          )}
        </div>

        <Link to={`/products/${product.slug}`} className="mt-1 block">
          <h3 className="text-base font-semibold text-[#1F1B16] hover:text-[#B84A24] transition-colors duration-150 truncate">
            {product.name}
          </h3>
        </Link>

        {/* Functional Variant Selector */}
        <div className="mt-3 space-y-1.5">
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
                  className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md border text-xs font-medium transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'border-[#1F1B16] bg-[#EFE9DF] text-[#1F1B16]'
                      : 'border-[#1F1B16]/10 bg-[#FDFBF7] text-[#5E554A] hover:border-[#1F1B16]/30'
                  } ${!variant.inStock ? 'opacity-60' : ''}`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-[#1F1B16]/20 shrink-0"
                    style={{ backgroundColor: variant.colorHex || '#1F1B16' }}
                  />
                  <span className="truncate max-w-24">{variant.dialColor}</span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#7B7266] truncate">
            {activeVariant.caseSize} &bull; {activeVariant.strapColor} {activeVariant.strapMaterial}
          </p>
        </div>

        {/* Pricing */}
        <div className="mt-3 pt-2 flex items-baseline gap-2 tabular-nums flex-wrap">
          <span className="text-lg font-semibold text-[#1F1B16]">
            {formatINR(activeVariant.price)}
          </span>
          {activeVariant.mrp > activeVariant.price && (
            <span className="text-xs text-[#7B7266] line-through">
              {formatINR(activeVariant.mrp)}
            </span>
          )}
          {activeVariant.discount > 0 && (
            <span className="text-xs font-medium text-[#B84A24]">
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
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-[background-color,transform] duration-150 ${
              !activeVariant.inStock
                ? 'bg-[#EFE9DF] text-[#7B7266] cursor-not-allowed border border-[#1F1B16]/10'
                : justAdded
                ? 'bg-[#1E6B47] text-[#FDFBF7]'
                : 'bg-[#1F1B16] text-[#F7F4EE] hover:bg-[#B84A24] active:scale-[0.98] cursor-pointer'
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
            className="py-2.5 px-3 rounded-lg border border-[#1F1B16]/12 text-xs font-medium text-[#1F1B16] hover:border-[#1F1B16]/35 transition-colors duration-150 shrink-0"
            aria-label={`View details for ${product.name}`}
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
