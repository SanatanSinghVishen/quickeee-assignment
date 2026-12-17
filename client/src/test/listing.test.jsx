import { describe, it, expect } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { mockWatches } from '../api/mockData';

describe('Phase 2 — Product Listing & Catalogue', () => {
  it('loads at least 12 watch products across all 6 categories', async () => {
    expect(mockWatches.length).toBeGreaterThanOrEqual(12);

    window.history.pushState({}, '', '/shop');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Solstice Minimal 38')).toBeInTheDocument();
    });

    const cards = screen.getAllByTestId(/^product-card-/);
    expect(cards).toHaveLength(12);
    expect(screen.getByTestId('bag-count-badge')).toHaveTextContent('0');
  });

  it('sorts products by price low-to-high, high-to-low, and highest discount', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/shop');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Solstice Minimal 38')).toBeInTheDocument();
    });

    const sortSelect = screen.getByLabelText('Sort watches');

    await user.selectOptions(sortSelect, 'price-asc');
    let cards = screen.getAllByTestId(/^product-card-/);
    expect(within(cards[0]).getByText('Linea Pure Quartz')).toBeInTheDocument();

    await user.selectOptions(sortSelect, 'price-desc');
    cards = screen.getAllByTestId(/^product-card-/);
    expect(within(cards[0]).getByText('Skeleton Calibre VIII')).toBeInTheDocument();

    await user.selectOptions(sortSelect, 'discount-desc');
    cards = screen.getAllByTestId(/^product-card-/);
    expect(within(cards[0]).getByText('Alpine Field 40')).toBeInTheDocument();
  });

  it('filters by category, search query, and shows empty state when no match', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/shop');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Solstice Minimal 38')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('tab', { name: 'Chronograph' }));
    expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(2);
    expect(screen.getByText('Tachymeter 42')).toBeInTheDocument();
    expect(screen.getByText('Aero Split-Second')).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/Search by watch/i);
    await user.type(searchInput, 'Tachymeter');
    expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(1);

    await user.clear(searchInput);
    await user.type(searchInput, 'NonexistentTimepieceXYZ');
    expect(screen.getByText(/No timepieces match your selection/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Reset Filters/i }));
    expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(12);
  });

  it('supports functional variant selection, live bag count updates, and blocks out-of-stock additions', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/shop');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Solstice Minimal 38')).toBeInTheDocument();
    });

    const solsticeCard = screen.getByTestId('product-card-chr-solstice-01');
    expect(within(solsticeCard).getByText('₹3,499')).toBeInTheDocument();

    await user.click(within(solsticeCard).getByRole('button', { name: /Matte Obsidian/i }));
    expect(within(solsticeCard).getByText('₹3,999')).toBeInTheDocument();

    await user.click(within(solsticeCard).getByRole('button', { name: /Add to Bag/i }));
    expect(screen.getByTestId('bag-count-badge')).toHaveTextContent('1');

    // Out-of-stock watch must disable Add to Bag
    const skeletonCard = screen.getByTestId('product-card-chr-skeleton-12');
    const oosBtn = within(skeletonCard).getByRole('button', { name: /^Out of Stock$/i });
    expect(oosBtn).toBeDisabled();
  });
});
