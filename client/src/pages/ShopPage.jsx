import { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { getAllProducts } from '../api/products';
import { BRAND } from '../config/brand';

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    getAllProducts()
      .then((data) => {
        if (!ignore) {
          setProducts(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <section className="mb-10 pb-8 border-b border-[#E4DDD3]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A7B4F] mb-2">
          Curated Horology
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171614] tracking-tight">
          {BRAND.name} Timepieces
        </h1>
        <p className="text-sm sm:text-base text-[#5C5852] mt-2 max-w-2xl">
          {BRAND.tagline} Explore crafted watches across Minimal, Classic, Chronograph, Smart, Adventure, and Luxury collections.
        </p>
      </section>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-80 rounded-2xl bg-[#F1EBE1] animate-pulse border border-[#E4DDD3]"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
