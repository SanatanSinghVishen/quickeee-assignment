import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ProductGallery from '../components/ProductGallery';
import VariantSelector from '../components/VariantSelector';
import { getProductBySlug } from '../api/products';
import { formatINR } from '../utils/currency';
import { useStore } from '../context/storeContextValue';

export default function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToBag } = useStore();
  const [product, setProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    let ignore = false;
    getProductBySlug(slug)
      .then((data) => {
        if (!ignore) {
          setProduct(data);
          setSelectedVariant(data.variants?.[0] || null);
          setError(null);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!ignore) {
          setError('Watch not found');
          setLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, [slug]);

  const handleAdd = () => {
    if (!product || !selectedVariant || !selectedVariant.inStock) return;
    const res = addToBag(product.id, selectedVariant.id, 1);
    if (res.added) {
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 1500);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="h-96 rounded-2xl bg-[#F1EBE1] animate-pulse" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl font-semibold text-[#171614] mb-2">
          Timepiece not found
        </h1>
        <p className="text-sm text-[#5C5852] mb-6">
          The watch you requested is unavailable or has been moved.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center rounded-full bg-[#171614] text-[#FAF7F2] px-6 py-2.5 text-sm font-medium hover:bg-[#C85A32] transition-colors"
        >
          Back to Timepieces
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5C5852] mb-6">
        <Link to="/shop" className="hover:text-[#C85A32]">
          Timepieces
        </Link>
        <span>/</span>
        <span>{product.category}</span>
        <span>/</span>
        <span className="text-[#171614] font-medium truncate">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
        <div className="md:col-span-7">
          <ProductGallery
            images={selectedVariant?.images || []}
            productName={product.name}
          />
        </div>

        <div className="md:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A7B4F]">
              {product.brand} &bull; {product.category}
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171614] mt-1">
              {product.name}
            </h1>

            {selectedVariant && (
              <div className="mt-4 flex items-baseline gap-3 tabular-nums">
                <span className="text-3xl font-bold text-[#171614]">
                  {formatINR(selectedVariant.price)}
                </span>
                {selectedVariant.mrp > selectedVariant.price && (
                  <>
                    <span className="text-base text-[#5C5852] line-through">
                      {formatINR(selectedVariant.mrp)}
                    </span>
                    <span className="text-xs font-semibold text-[#C85A32] bg-[#C85A32]/10 px-2 py-0.5 rounded-full">
                      {selectedVariant.discount}% off
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="border-t border-[#E4DDD3] pt-5">
            <VariantSelector
              variants={product.variants}
              selectedVariant={selectedVariant}
              onVariantChange={setSelectedVariant}
            />
          </div>

          {selectedVariant && (
            <div className="bg-white border border-[#E4DDD3] rounded-xl p-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#5C5852] block">Dial</span>
                <span className="font-semibold text-[#171614]">{selectedVariant.dialColor}</span>
              </div>
              <div>
                <span className="text-[#5C5852] block">Case Size</span>
                <span className="font-semibold text-[#171614]">{selectedVariant.caseSize}</span>
              </div>
              <div>
                <span className="text-[#5C5852] block">Strap</span>
                <span className="font-semibold text-[#171614]">
                  {selectedVariant.strapColor} {selectedVariant.strapMaterial}
                </span>
              </div>
              <div>
                <span className="text-[#5C5852] block">Finish</span>
                <span className="font-semibold text-[#171614]">{selectedVariant.finish}</span>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={!selectedVariant?.inStock}
              onClick={handleAdd}
              className={`flex-1 py-3.5 px-6 rounded-xl text-sm font-semibold transition-all ${
                !selectedVariant?.inStock
                  ? 'bg-[#F1EBE1] text-[#5C5852] cursor-not-allowed border border-[#E4DDD3]'
                  : addedFeedback
                  ? 'bg-[#2D6A4F] text-white'
                  : 'bg-[#171614] text-[#FAF7F2] hover:bg-[#C85A32] cursor-pointer'
              }`}
            >
              {!selectedVariant?.inStock
                ? 'Currently Out of Stock'
                : addedFeedback
                ? 'Added to Bag ✓'
                : 'Add to Shopping Bag'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/bag')}
              className="py-3.5 px-5 rounded-xl border border-[#171614] text-sm font-semibold text-[#171614] hover:bg-[#F1EBE1] transition-colors cursor-pointer"
            >
              View Bag
            </button>
          </div>

          {product.description && (
            <div className="border-t border-[#E4DDD3] pt-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#171614] mb-2">
                Horological Notes
              </h2>
              <p className="text-sm text-[#5C5852] leading-relaxed">{product.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
