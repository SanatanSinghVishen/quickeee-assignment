import { useState, useEffect, useMemo } from 'react';
import ProductCard from '../components/ProductCard';
import { getAllProducts } from '../api/products';
import { WATCH_CATEGORIES } from '../api/mockData';
import { BRAND } from '../config/brand';
import { useStore } from '../context/storeContextValue';

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-5000', label: 'Under ₹5,000', min: 0, max: 4999 },
  { id: '5000-15000', label: '₹5,000 – ₹15,000', min: 5000, max: 15000 },
  { id: 'above-15000', label: 'Above ₹15,000', min: 15001, max: Infinity },
];

export default function ShopPage() {
  const { wishlistIds } = useStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPriceRange, setSelectedPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(false);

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

  const visibleProducts = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.id === selectedPriceRange) || PRICE_RANGES[0];
    const query = searchQuery.trim().toLowerCase();

    const filtered = products.filter((watch) => {
      const primaryVariant = watch.variants?.[0];
      if (!primaryVariant) return false;

      if (selectedCategory !== 'All' && watch.category !== selectedCategory) {
        return false;
      }

      const hasVariantInRange = watch.variants.some(
        (v) => v.price >= range.min && v.price <= range.max
      );
      if (!hasVariantInRange) return false;

      if (inStockOnly && !watch.variants.some((v) => v.inStock)) {
        return false;
      }

      if (wishlistOnly && !wishlistIds.includes(watch.id)) {
        return false;
      }

      if (query) {
        const haystack = [
          watch.name,
          watch.brand,
          watch.category,
          watch.description,
          ...watch.variants.flatMap((v) => [
            v.dialColor,
            v.strapMaterial,
            v.strapColor,
            v.finish,
          ]),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.variants[0].price - b.variants[0].price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.variants[0].price - a.variants[0].price);
    } else if (sortBy === 'discount-desc') {
      sorted.sort((a, b) => b.variants[0].discount - a.variants[0].discount);
    }
    return sorted;
  }, [
    products,
    selectedCategory,
    selectedPriceRange,
    sortBy,
    searchQuery,
    inStockOnly,
    wishlistOnly,
    wishlistIds,
  ]);

  const clearFilters = () => {
    setSelectedCategory('All');
    setSelectedPriceRange('all');
    setSortBy('featured');
    setSearchQuery('');
    setInStockOnly(false);
    setWishlistOnly(false);
  };

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedPriceRange !== 'all' ||
    sortBy !== 'featured' ||
    searchQuery.trim() !== '' ||
    inStockOnly ||
    wishlistOnly;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Editorial Hero */}
      <section className="mb-8 pb-7 border-b border-[#E4DDD3] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A7B4F] mb-2">
            Horological Collection
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171614] tracking-tight">
            Timepieces Crafted for Every Moment
          </h1>
          <p className="text-sm sm:text-base text-[#5C5852] mt-2 max-w-2xl">
            {BRAND.tagline} Discover curated watches across six signature disciplines—from whisper-thin minimal dress pieces to 200M dive instruments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5852] shrink-0">
          <span className="px-3 py-1.5 rounded-full bg-[#F1EBE1] border border-[#E4DDD3] font-medium text-[#171614]">
            Free Delivery Above ₹999
          </span>
          <span className="px-3 py-1.5 rounded-full bg-white border border-[#E4DDD3] font-medium text-[#171614]">
            2-Year Movement Warranty
          </span>
        </div>
      </section>

      {/* Category Navigation */}
      <div
        role="tablist"
        aria-label="Watch categories"
        className="flex items-center gap-2 overflow-x-auto pb-2 mb-5"
      >
        {['All', ...WATCH_CATEGORIES].map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[#171614] text-[#FAF7F2]'
                  : 'bg-white border border-[#E4DDD3] text-[#5C5852] hover:border-[#171614] hover:text-[#171614]'
              }`}
            >
              {category === 'All' ? 'All Watches' : category}
            </button>
          );
        })}
      </div>

      {/* Search, Filters & Sort Controls */}
      <div className="bg-white border border-[#E4DDD3] rounded-2xl p-4 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <label htmlFor="watch-search" className="sr-only">
            Search watches
          </label>
          <input
            id="watch-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by watch, brand, dial, or strap..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#E4DDD3] bg-[#FAF7F2] text-sm text-[#171614] placeholder:text-[#5C5852] focus:outline-none focus:border-[#171614]"
          />
          <svg
            className="w-4 h-4 text-[#5C5852] absolute left-3 top-2.5 pointer-events-none"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* Filters & Sort */}
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="price-filter" className="sr-only">
              Filter by price
            </label>
            <select
              id="price-filter"
              aria-label="Filter by price"
              value={selectedPriceRange}
              onChange={(e) => setSelectedPriceRange(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E4DDD3] bg-[#FAF7F2] text-sm text-[#171614] focus:outline-none focus:border-[#171614]"
            >
              {PRICE_RANGES.map((range) => (
                <option key={range.id} value={range.id}>
                  {range.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sort-watches" className="sr-only">
              Sort watches
            </label>
            <select
              id="sort-watches"
              aria-label="Sort watches"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E4DDD3] bg-[#FAF7F2] text-sm text-[#171614] focus:outline-none focus:border-[#171614]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount-desc">Highest Discount</option>
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#171614] px-3 py-2 rounded-xl border border-[#E4DDD3] bg-[#FAF7F2] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-[#C85A32]"
            />
            In stock only
          </label>

          <button
            type="button"
            onClick={() => setWishlistOnly((prev) => !prev)}
            aria-pressed={wishlistOnly}
            className={`px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
              wishlistOnly
                ? 'border-[#C85A32] bg-[#C85A32]/10 text-[#C85A32]'
                : 'border-[#E4DDD3] bg-[#FAF7F2] text-[#171614]'
            }`}
          >
            Saved ({wishlistIds.length})
          </button>
        </div>
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between mb-5 text-xs text-[#5C5852]">
        <span className="tabular-nums">
          Showing <strong className="text-[#171614]">{visibleProducts.length}</strong> of{' '}
          <strong className="text-[#171614]">{products.length}</strong> timepieces
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="font-semibold text-[#C85A32] hover:underline"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Loading Skeleton / Product Grid / Empty State */}
      {loading ? (
        <div data-testid="catalogue-loading" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
            <div
              key={idx}
              className="h-[420px] rounded-2xl bg-[#F1EBE1] animate-pulse border border-[#E4DDD3]"
            />
          ))}
        </div>
      ) : visibleProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-white rounded-2xl border border-[#E4DDD3]">
          <h2 className="font-editorial text-2xl font-semibold text-[#171614]">
            No timepieces match your selection
          </h2>
          <p className="text-sm text-[#5C5852] mt-1.5 max-w-md mx-auto">
            Try clearing your search query or adjusting the category and price filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 inline-flex items-center rounded-full bg-[#171614] text-[#FAF7F2] px-6 py-2.5 text-sm font-semibold hover:bg-[#C85A32] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
