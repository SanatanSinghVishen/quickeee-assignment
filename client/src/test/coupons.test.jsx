import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('Phase 4 — Coupons Engine & Screen', () => {
  it('splits coupons into Available and Unavailable with exact unlock reasons', () => {
    window.localStorage.setItem(
      'chronova_bag_v1',
      JSON.stringify([
        { productId: 'chr-solstice-01', variantId: 'chr-solstice-01-ivory', quantity: 1 }, // ₹3,499
      ])
    );
    window.history.pushState({}, '', '/coupons');
    render(<App />);

    const cards = screen.getAllByTestId(/^coupon-card-/);
    expect(cards.length).toBeGreaterThanOrEqual(5);

    // Best offer badge on TIME15 (15% capped at 300 > WELCOME200 > FIRST100)
    const time15Card = screen.getByTestId('coupon-card-TIME15');
    expect(within(time15Card).getByText('Best Offer')).toBeInTheDocument();

    // Unavailable CHRONO300 (min 4999) shows exact missing ₹1,500
    const chronoCard = screen.getByTestId('coupon-card-CHRONO300');
    expect(within(chronoCard).getByText(/Add ₹1,500 more to unlock this offer/i)).toBeInTheDocument();
    expect(within(chronoCard).getByRole('button', { name: 'Apply' })).toBeDisabled();

    // Expired coupon HERITAGE250 explains expiration
    const expiredCard = screen.getByTestId('coupon-card-HERITAGE250');
    expect(within(expiredCard).getByText(/Coupon expired/i)).toBeInTheDocument();
  });

  it('validates manual code entry and applies/replaces single coupon returning to bag', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      'chronova_bag_v1',
      JSON.stringify([
        { productId: 'chr-solstice-01', variantId: 'chr-solstice-01-ivory', quantity: 1 }, // ₹3,499
      ])
    );
    window.history.pushState({}, '', '/coupons');
    render(<App />);

    const input = screen.getByLabelText(/Enter Coupon Code/i);
    const submitBtn = screen.getByRole('button', { name: /Apply Code/i });

    // Empty code
    await user.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/Please enter a coupon code/i);

    // Invalid code
    await user.type(input, 'NOPE999');
    await user.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/invalid/i);

    // Expired code
    await user.clear(input);
    await user.type(input, 'HERITAGE250');
    await user.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/expired/i);

    // Insufficient subtotal
    await user.clear(input);
    await user.type(input, 'CHRONO300');
    await user.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/Add ₹1,500 more/i);

    // Valid code WELCOME200 -> navigates to /bag with ₹200 discount
    await user.clear(input);
    await user.type(input, 'welcome200');
    await user.click(submitBtn);

    expect(window.location.pathname).toBe('/bag');
    expect(screen.getByTestId('price-coupon-discount')).toHaveTextContent('− ₹200');
    expect(screen.getByTestId('price-final-payable')).toHaveTextContent('₹3,299');

    // Go back to /coupons and apply TIME15 -> replaces WELCOME200 (never stacks)
    await user.click(screen.getByRole('link', { name: /Change/i }));
    const time15Card = screen.getByTestId('coupon-card-TIME15');
    await user.click(within(time15Card).getByRole('button', { name: 'Apply' }));

    expect(window.location.pathname).toBe('/bag');
    expect(screen.getByTestId('price-coupon-discount')).toHaveTextContent('− ₹300');
    expect(screen.getByTestId('price-final-payable')).toHaveTextContent('₹3,199');

    // Remove coupon restores ₹3,499
    await user.click(screen.getByRole('button', { name: /Remove coupon TIME15/i }));
    expect(screen.getByTestId('price-coupon-discount')).toHaveTextContent('₹0');
    expect(screen.getByTestId('price-final-payable')).toHaveTextContent('₹3,499');
  });
});
