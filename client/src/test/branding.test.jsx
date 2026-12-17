import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import App from '../App';
import { BRAND } from '../config/brand';
import { formatINR } from '../utils/currency';
import { mockWatches, WATCH_CATEGORIES } from '../api/mockData';

describe('Phase 1 — Chronova Rebranding & Domain Migration', () => {
  it('exposes Chronova brand metadata and configurable author name', () => {
    expect(BRAND.name).toBe('CHRONOVA');
    expect(BRAND.tagline).toBe('Every Second Has a Style.');
    expect(BRAND.authorName).toBeTruthy();
  });

  it('formats Indian Rupee currency amounts accurately', () => {
    expect(formatINR(1299)).toBe('₹1,299');
    expect(formatINR(12499)).toBe('₹12,499');
    expect(formatINR(49)).toBe('₹49');
    expect(formatINR(200000)).toBe('₹2,00,000');
  });

  it('renders Chronova header, watch catalog, and mandatory footer', async () => {
    window.history.pushState({}, '', '/shop');
    render(<App />);

    expect(screen.getAllByText('CHRONOVA').length).toBeGreaterThan(0);
    expect(screen.getByText(/Made with ❤️ by/i)).toHaveTextContent(
      `Made with ❤️ by ${BRAND.authorName}`
    );

    await waitFor(() => {
      expect(screen.getByText('Solstice Minimal 38')).toBeInTheDocument();
    });
  });

  it('contains zero obsolete smartphone or mutual-fund domain terminology', () => {
    const serialized = JSON.stringify({ mockWatches, WATCH_CATEGORIES }).toLowerCase();
    const forbidden = [
      '1fi',
      'mutual fund',
      'sip',
      'iphone',
      'samsung',
      'oneplus',
      'smartphone',
      'lien',
      'bajaj',
      'tata capital',
    ];
    for (const term of forbidden) {
      expect(serialized).not.toContain(term);
    }
  });
});
