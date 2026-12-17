import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { BRAND } from '../config/brand';

export default function Navbar({ bagCount = 0 }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isCatalogActive =
    location.pathname.startsWith('/shop') || location.pathname.startsWith('/products');
  const isBagActive = location.pathname.startsWith('/bag');
  const isCouponsActive = location.pathname.startsWith('/coupons');

  const navLinkClass = (active) =>
    `text-sm font-medium transition-colors duration-150 ${
      active ? 'text-[#C85A32]' : 'text-[#5C5852] hover:text-[#171614]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4DDD3] bg-[#FAF7F2]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <Link to="/shop" className="flex items-center gap-3 group shrink-0">
          <img
            src="/favicon.svg"
            alt={`${BRAND.name} mark`}
            className="w-9 h-9 rounded-lg transition-transform duration-200 group-hover:scale-105"
          />
          <div className="leading-none">
            <span className="font-editorial text-2xl font-semibold tracking-[0.14em] text-[#171614] block">
              {BRAND.name}
            </span>
            <span className="text-[10px] tracking-[0.12em] uppercase text-[#5C5852] hidden sm:block mt-0.5">
              {BRAND.tagline}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          <Link to="/shop" className={navLinkClass(isCatalogActive)}>
            Timepieces
          </Link>
          <Link to="/coupons" className={navLinkClass(isCouponsActive)}>
            Offers &amp; Coupons
          </Link>
          <Link to="/bag" className={navLinkClass(isBagActive)}>
            Shopping Bag
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <Link
            to="/bag"
            aria-label={`Shopping bag, ${bagCount} items`}
            className="inline-flex items-center gap-2 rounded-full border border-[#E4DDD3] bg-white px-4 py-2 text-sm font-medium text-[#171614] hover:border-[#171614] transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span className="hidden sm:inline">Bag</span>
            <span
              data-testid="bag-count-badge"
              className="tabular-nums min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#171614] text-[#FAF7F2] text-xs font-semibold inline-flex items-center justify-center"
            >
              {bagCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg border border-[#E4DDD3] bg-white text-[#171614] hover:bg-[#F1EBE1] transition-colors"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 6h16" />
                <path d="M4 12h16" />
                <path d="M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E4DDD3] bg-[#FAF7F2] px-4 py-3 space-y-1">
          <Link
            to="/shop"
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
              isCatalogActive ? 'bg-[#F1EBE1] text-[#C85A32]' : 'text-[#171614]'
            }`}
          >
            Timepieces
          </Link>
          <Link
            to="/coupons"
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
              isCouponsActive ? 'bg-[#F1EBE1] text-[#C85A32]' : 'text-[#171614]'
            }`}
          >
            Offers &amp; Coupons
          </Link>
          <Link
            to="/bag"
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
              isBagActive ? 'bg-[#F1EBE1] text-[#C85A32]' : 'text-[#171614]'
            }`}
          >
            Shopping Bag ({bagCount})
          </Link>
        </div>
      )}
    </header>
  );
}
