import { useState, useEffect, useMemo } from 'react';
import ProductCard from '../components/ProductCard';
import { getAllProducts } from '../api/products';
import { WATCH_CATEGORIES } from '../api/mockData';
import { BRAND } from '../config/brand';
import { useStore } from '../context/storeContextValue';

const PRICE_RANGES = [
  { id: 'all', label: 'All prices', min: 0, max: Infinity },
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Editorial Hero */}
      <section className="mb-8 pb-8 border-b border-[#1F1B16]/10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2.5 text-xs font-medium text-[#8C6D42] mb-2">
            <span className="w-6 h-px bg-[#B84A24]" aria-hidden="true" />
            <span>Horological collection</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#1F1B16]">
            Timepieces Crafted for Every Moment
          </h1>
          <p className="text-sm sm:text-base text-[#5E554A] mt-2 max-w-2xl">
            {BRAND.tagline} Discover curated watches across six signature disciplines, from whisper-thin minimal dress pieces to 200M dive instruments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E554A] shrink-0">
          <span className="px-3 py-1.5 rounded-md bg-[#EFE9DF] border border-[#1F1B16]/8 font-medium text-[#1F1B16]">
            Free delivery above ₹999
          </span>
          <span className="px-3 py-1.5 rounded-md bg-[#FDFBF7] border border-[#1F1B16]/10 font-medium text-[#1F1B16]">
            2-year movement warranty
          </span>
        </div>
      </section>

      {/* Category Navigation */}
      <div
        role="tablist"
        aria-label="Watch categories"
        className="flex items-center gap-2 overflow-x-auto pb-2 mb-4"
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
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                active
                  ? 'bg-[#1F1B16] text-[#F7F4EE]'
                  : 'bg-[#FDFBF7] border border-[#1F1B16]/10 text-[#5E554A] hover:border-[#1F1B16]/30 hover:text-[#1F1B16]'
              }`}
            >
              {category === 'All' ? 'All Watches' : category}
            </button>
          );
        })}
      </div>

      {/* Search, Filters & Sort Controls */}
      <div className="bg-[#FDFBF7] border border-[#1F1B16]/10 rounded-xl p-4 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
            placeholder="Search watches"
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#1F1B16]/12 bg-[#F7F4EE] text-sm text-[#1F1B16] placeholder:text-[#7B7266] focus:outline-none focus:border-[#1F1B16] transition-colors duration-150"
          />
          <svg
            className="w-4 h-4 text-[#7B7266] absolute left-3 top-2.5 pointer-events-none"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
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
              className="px-3 py-2 rounded-lg border border-[#1F1B16]/12 bg-[#F7F4EE] text-sm text-[#1F1B16] focus:outline-none focus:border-[#1F1B16]"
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
              className="px-3 py-2 rounded-lg border border-[#1F1B16]/12 bg-[#F7F4EE] text-sm text-[#1F1B16] focus:outline-none focus:border-[#1F1B16]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount-desc">Highest Discount</option>
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1F1B16] px-3 py-2 rounded-lg border border-[#1F1B16]/12 bg-[#F7F4EE] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-[#B84A24]"
            />
            In stock only
          </label>

          <button
            type="button"
            onClick={() => setWishlistOnly((prev) => !prev)}
            aria-pressed={wishlistOnly}
            className={`px-3 py-2 rounded-lg border text-xs font-medium transition-colors duration-150 cursor-pointer ${
              wishlistOnly
                ? 'border-[#B84A24]/40 bg-[#B84A24]/10 text-[#B84A24]'
                : 'border-[#1F1B16]/12 bg-[#F7F4EE] text-[#1F1B16]'
            }`}
          >
            Saved ({wishlistIds.length})
          </button>
        </div>
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between mb-4 text-xs text-[#5E554A]">
        <span className="tabular-nums">
          Showing <strong className="font-semibold text-[#1F1B16]">{visibleProducts.length}</strong> of{' '}
          <strong className="font-semibold text-[#1F1B16]">{products.length}</strong> timepieces
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="font-medium text-[#B84A24] hover:underline cursor-pointer"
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
              className="h-[420px] rounded-xl bg-[#EFE9DF] border border-[#1F1B16]/8"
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
        <div className="text-center py-16 px-4 bg-[#FDFBF7] rounded-xl border border-[#1F1B16]/10">
          <h2 className="text-xl font-semibold text-[#1F1B16]">
            No timepieces match your selection
          </h2>
          <p className="text-sm text-[#5E554A] mt-2 max-w-md mx-auto">
            Try clearing your search query or adjusting the category and price filters
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 inline-flex items-center rounded-lg bg-[#1F1B16] text-[#F7F4EE] px-6 py-2.5 text-sm font-medium hover:bg-[#B84A24] transition-colors duration-150 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
