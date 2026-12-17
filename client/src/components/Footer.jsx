import { Link } from 'react-router-dom';
import { BRAND } from '../config/brand';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-[#E4DDD3] bg-[#F1EBE1]/70 text-[#5C5852]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-[#E4DDD3]">
          <div className="space-y-3">
            <Link to="/shop" className="inline-flex items-center gap-2.5">
              <img src="/favicon.svg" alt={BRAND.name} className="w-7 h-7 rounded-md" />
              <span className="font-editorial text-xl font-semibold tracking-[0.14em] text-[#171614]">
                {BRAND.name}
              </span>
            </Link>
            <p className="text-sm leading-relaxed max-w-sm">
              {BRAND.tagline} {BRAND.description}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#171614] mb-3">
              Boutique
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/shop" className="hover:text-[#C85A32] transition-colors">
                  All Timepieces
                </Link>
              </li>
              <li>
                <Link to="/bag" className="hover:text-[#C85A32] transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/coupons" className="hover:text-[#C85A32] transition-colors">
                  Offers &amp; Coupons
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#171614] mb-3">
              Chronova Promise
            </h3>
            <ul className="space-y-2 text-sm">
              <li>Free delivery above ₹999</li>
              <li>2-year horological movement warranty</li>
              <li>30-day insured craftsmanship returns</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p className="text-[#171614] font-medium">
            Made with ❤️ by {BRAND.authorName}
          </p>
          <p>© {new Date().getFullYear()} {BRAND.name} Watch Boutique. All prices in INR.</p>
        </div>
      </div>
    </footer>
  );
}
