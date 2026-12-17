import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';
import { mockWatches, WATCH_CATEGORIES } from '../api/mockData';
import { calculateDiscountPercent } from '../domain/pricing';
import { BRAND } from '../config/brand';

describe('Phase 7 — Asset Integrity, Dynamic Discounts & Multi-Screen Footer', () => {
  it('verifies every watch image exists in public/ and every discount % is dynamically accurate', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    expect(WATCH_CATEGORIES).toEqual([
      'Minimal',
      'Classic',
      'Chronograph',
      'Smart',
      'Adventure',
      'Luxury',
    ]);

    for (const watch of mockWatches) {
      expect(WATCH_CATEGORIES).toContain(watch.category);
      expect(watch.variants.length).toBeGreaterThan(0);

      for (const variant of watch.variants) {
        expect(variant.discount).toBe(calculateDiscountPercent(variant.mrp, variant.price));
        for (const imgPath of variant.images) {
          const filePath = path.join(publicDir, imgPath.replace(/^\//, ''));
          expect(fs.existsSync(filePath)).toBe(true);
          expect(fs.statSync(filePath).size).toBeGreaterThan(1000);
        }
      }
    }
  });

  it('renders the mandatory author footer on every application screen', () => {
    const routes = [
      '/shop',
      '/products/aether-solstice-minimal',
      '/bag',
      '/coupons',
      '/checkout',
      '/order-success',
    ];

    for (const route of routes) {
      window.history.pushState({}, '', route);
      const { unmount } = render(<App />);
      expect(screen.getByText(/Made with ❤️ by/i)).toHaveTextContent(
        `Made with ❤️ by ${BRAND.authorName}`
      );
      unmount();
    }
  });
});
