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
        <div className="h-96 rounded-xl bg-[#EFE9DF] border border-[#1F1B16]/8" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl font-medium text-[#1F1B16] mb-2">
          Timepiece not found
        </h1>
        <p className="text-sm text-[#5E554A] mb-6">
          The watch you requested is unavailable or has been moved
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center rounded-lg bg-[#1F1B16] text-[#F7F4EE] px-6 py-2.5 text-sm font-medium hover:bg-[#B84A24] transition-colors duration-150"
        >
          Back to Timepieces
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#7B7266] mb-6">
        <Link to="/shop" className="hover:text-[#B84A24] transition-colors duration-150">
          Timepieces
        </Link>
        <span>/</span>
        <span>{product.category}</span>
        <span>/</span>
        <span className="text-[#1F1B16] font-medium truncate">{product.name}</span>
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
            <p className="text-xs font-medium text-[#8C6D42]">
              {product.brand} &bull; {product.category}
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1F1B16] mt-1">
              {product.name}
            </h1>

            {selectedVariant && (
              <div className="mt-4 flex items-baseline gap-3 tabular-nums">
                <span className="text-3xl font-semibold text-[#1F1B16]">
                  {formatINR(selectedVariant.price)}
                </span>
                {selectedVariant.mrp > selectedVariant.price && (
                  <>
                    <span className="text-base text-[#7B7266] line-through">
                      {formatINR(selectedVariant.mrp)}
                    </span>
                    <span className="text-xs font-medium text-[#B84A24] bg-[#B84A24]/10 px-2 py-0.5 rounded-md">
                      {selectedVariant.discount}% off
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="border-t border-[#1F1B16]/10 pt-5">
            <VariantSelector
              variants={product.variants}
              selectedVariant={selectedVariant}
              onVariantChange={setSelectedVariant}
            />
          </div>

          {selectedVariant && (
            <div className="bg-[#FDFBF7] border border-[#1F1B16]/10 rounded-xl p-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#7B7266] block">Dial</span>
                <span className="font-medium text-[#1F1B16]">{selectedVariant.dialColor}</span>
              </div>
              <div>
                <span className="text-[#7B7266] block">Case Size</span>
                <span className="font-medium text-[#1F1B16]">{selectedVariant.caseSize}</span>
              </div>
              <div>
                <span className="text-[#7B7266] block">Strap</span>
                <span className="font-medium text-[#1F1B16]">
                  {selectedVariant.strapColor} {selectedVariant.strapMaterial}
                </span>
              </div>
              <div>
                <span className="text-[#7B7266] block">Finish</span>
                <span className="font-medium text-[#1F1B16]">{selectedVariant.finish}</span>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={!selectedVariant?.inStock}
              onClick={handleAdd}
              className={`flex-1 py-3 px-6 rounded-lg text-sm font-medium transition-[background-color,transform] duration-150 ${
                !selectedVariant?.inStock
                  ? 'bg-[#EFE9DF] text-[#7B7266] cursor-not-allowed border border-[#1F1B16]/10'
                  : addedFeedback
                  ? 'bg-[#1E6B47] text-[#FDFBF7]'
                  : 'bg-[#1F1B16] text-[#F7F4EE] hover:bg-[#B84A24] active:scale-[0.98] cursor-pointer'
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
              className="py-3 px-5 rounded-lg border border-[#1F1B16]/20 text-sm font-medium text-[#1F1B16] hover:bg-[#EFE9DF] transition-colors duration-150 cursor-pointer"
            >
              View Bag
            </button>
          </div>

          {product.description && (
            <div className="border-t border-[#1F1B16]/10 pt-5">
              <h2 className="text-sm font-semibold text-[#1F1B16] mb-2">
                Horological notes
              </h2>
              <p className="text-sm text-[#5E554A] leading-relaxed">{product.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
