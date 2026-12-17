import { Link } from 'react-router-dom';
import { getProductImageUrl } from '../utils/imageHelper';
import { formatINR } from '../utils/currency';

export default function ProductCard({ product }) {
  const firstVariant = product.variants?.[0];
  if (!firstVariant) return null;

  const imageUrl = getProductImageUrl(firstVariant.images?.[0]);

  return (
    <Link to={`/products/${product.slug}`} className="group block h-full">
      <article className="bg-white border border-[#E4DDD3] rounded-2xl overflow-hidden transition-all duration-200 hover:border-[#9A7B4F] hover:shadow-md flex flex-col h-full">
        <div className="p-4 pb-0 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C5852]">
            {product.brand}
          </span>
          {product.badge && (
            <span className="text-[10px] font-semibold uppercase tracking-wider bg-[#F1EBE1] text-[#171614] px-2.5 py-0.5 rounded-full border border-[#E4DDD3]">
              {product.badge}
            </span>
          )}
        </div>

        <div className="flex items-center justify-center p-6 bg-[#FAF7F2]/60 m-4 rounded-xl aspect-square">
          <img
            src={imageUrl}
            alt={`${product.brand} ${product.name} watch`}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/placeholder.svg';
            }}
            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </div>

        <div className="px-5 pb-5 pt-1 mt-auto space-y-2">
          <div className="text-[11px] uppercase tracking-wider text-[#9A7B4F] font-semibold">
            {product.category}
          </div>
          <h3 className="font-editorial text-xl font-semibold text-[#171614] group-hover:text-[#C85A32] transition-colors truncate">
            {product.name}
          </h3>
          <p className="text-xs text-[#5C5852] truncate">
            {firstVariant.dialColor} &bull; {firstVariant.caseSize} &bull; {firstVariant.strapMaterial}
          </p>

          <div className="flex items-baseline gap-2 pt-1 tabular-nums flex-wrap">
            <span className="text-lg font-bold text-[#171614]">
              {formatINR(firstVariant.price)}
            </span>
            {firstVariant.mrp > firstVariant.price && (
              <span className="text-xs text-[#5C5852] line-through">
                {formatINR(firstVariant.mrp)}
              </span>
            )}
            {firstVariant.discount > 0 && (
              <span className="text-xs font-semibold text-[#C85A32]">
                {firstVariant.discount}% off
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}
