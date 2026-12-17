import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { BRAND } from '../config/brand';
import { useStore } from '../context/storeContextValue';

export default function Navbar() {
  const { pricing } = useStore();
  const bagCount = pricing.itemCount;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isCatalogActive =
    location.pathname.startsWith('/shop') || location.pathname.startsWith('/products');
  const isBagActive = location.pathname.startsWith('/bag');
  const isCouponsActive = location.pathname.startsWith('/coupons');

  const navLinkClass = (active) =>
    `text-sm font-medium transition-colors duration-150 ${
      active ? 'text-[#B84A24]' : 'text-[#5E554A] hover:text-[#1F1B16]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#1F1B16]/10 bg-[#F7F4EE]/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/shop" className="flex items-center gap-3 shrink-0">
          <img
            src="/favicon.svg"
            alt={`${BRAND.name} mark`}
            className="w-9 h-9 rounded-lg"
          />
          <div className="leading-tight">
            <span className="font-editorial text-2xl font-semibold tracking-[0.04em] text-[#1F1B16] block">
              {BRAND.name}
            </span>
            <span className="text-xs text-[#7B7266] hidden sm:block">
              {BRAND.tagline}
            </span>
          </div>
        </Link>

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

        <div className="flex items-center gap-3">
          <Link
            to="/bag"
            aria-label={`Shopping bag, ${bagCount} items`}
            className="inline-flex items-center gap-2 rounded-lg border border-[#1F1B16]/12 bg-[#FDFBF7] px-3 py-2 text-sm font-medium text-[#1F1B16] hover:border-[#1F1B16]/35 transition-colors duration-150"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-[#5E554A]"
              aria-hidden="true"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span className="hidden sm:inline">Bag</span>
            <span
              data-testid="bag-count-badge"
              className="tabular-nums min-w-6 h-6 px-1.5 rounded-md bg-[#1F1B16] text-[#F7F4EE] text-xs font-medium inline-flex items-center justify-center"
            >
              {bagCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg border border-[#1F1B16]/12 bg-[#FDFBF7] text-[#1F1B16] hover:bg-[#EFE9DF] transition-colors duration-150"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 6h16" />
                <path d="M4 12h16" />
                <path d="M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#1F1B16]/10 bg-[#F7F4EE] px-4 py-3 space-y-1">
          <Link
            to="/shop"
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
              isCatalogActive ? 'bg-[#EFE9DF] text-[#B84A24]' : 'text-[#1F1B16]'
            }`}
          >
            Timepieces
          </Link>
          <Link
            to="/coupons"
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
              isCouponsActive ? 'bg-[#EFE9DF] text-[#B84A24]' : 'text-[#1F1B16]'
            }`}
          >
            Offers &amp; Coupons
          </Link>
          <Link
            to="/bag"
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
              isBagActive ? 'bg-[#EFE9DF] text-[#B84A24]' : 'text-[#1F1B16]'
            }`}
          >
            Shopping Bag ({bagCount})
          </Link>
        </div>
      )}
    </header>
  );
}
