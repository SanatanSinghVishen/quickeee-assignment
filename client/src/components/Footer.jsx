import { Link } from 'react-router-dom';
import { BRAND } from '../config/brand';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-[#1F1B16]/10 bg-[#EFE9DF]/65 text-[#5E554A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-[#1F1B16]/10">
          <div className="space-y-3">
            <Link to="/shop" className="inline-flex items-center gap-2.5">
              <img src="/favicon.svg" alt={BRAND.name} className="w-7 h-7 rounded-md" />
              <span className="font-editorial text-xl font-semibold tracking-[0.04em] text-[#1F1B16]">
                {BRAND.name}
              </span>
            </Link>
            <p className="text-sm leading-relaxed max-w-sm">
              {BRAND.tagline} {BRAND.description}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#1F1B16] mb-3">
              Boutique
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/shop" className="hover:text-[#B84A24] transition-colors duration-150">
                  All Timepieces
                </Link>
              </li>
              <li>
                <Link to="/bag" className="hover:text-[#B84A24] transition-colors duration-150">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/coupons" className="hover:text-[#B84A24] transition-colors duration-150">
                  Offers &amp; Coupons
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#1F1B16] mb-3">
              Boutique standards
            </h3>
            <ul className="space-y-2 text-sm">
              <li>Free delivery above ₹999</li>
              <li>2-year movement warranty</li>
              <li>30-day insured craftsmanship returns</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p className="text-[#1F1B16] font-medium">
            Made with ❤️ by {BRAND.authorName}
          </p>
          <p>© {new Date().getFullYear()} {BRAND.name} Watch Boutique &bull; Prices in INR</p>
        </div>
      </div>
    </footer>
  );
}
