import { describe, it, expect } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('Phase 6 & E2E — Complete 5-Screen Watch Shopping Journey', () => {
  it('completes the entire end-to-end flow from Product Listing to Payment Success and Continue Shopping', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/shop');
    render(<App />);

    // 1. Open product listing and wait for watches
    await waitFor(() => {
      expect(screen.getByText('Solstice Minimal 38')).toBeInTheDocument();
    });

    // 2-4. Select variant on Solstice Minimal 38 and add to bag
    const solsticeCard = screen.getByTestId('product-card-chr-solstice-01');
    await user.click(within(solsticeCard).getByRole('button', { name: /Matte Obsidian/i }));
    await user.click(within(solsticeCard).getByRole('button', { name: /Add to Bag/i }));
    expect(screen.getByTestId('bag-count-badge')).toHaveTextContent('1');

    // 5. Add a second watch (Linea Pure Quartz - Chalk White ₹899)
    const lineaCard = screen.getByTestId('product-card-chr-linea-02');
    await user.click(within(lineaCard).getByRole('button', { name: /Add to Bag/i }));
    expect(screen.getByTestId('bag-count-badge')).toHaveTextContent('2');

    // Navigate to Shopping Bag
    await user.click(screen.getByRole('link', { name: /Shopping bag, 2 items/i }));
    expect(window.location.pathname).toBe('/bag');

    // 6. Increase quantity of Linea Pure Quartz (₹899 -> 2x = ₹1,798)
    await user.click(screen.getByRole('button', { name: /Increase quantity of Linea Pure Quartz/i }));
    expect(screen.getByTestId('bag-count-badge')).toHaveTextContent('3');
    // Subtotal = 3999 + 1798 = 5797
    expect(screen.getByTestId('price-subtotal')).toHaveTextContent('₹5,797');

    // 7. Remove Linea Pure Quartz -> only Solstice (₹3,999) remains
    await user.click(screen.getByRole('button', { name: /Remove Linea Pure Quartz from bag/i }));
    expect(screen.getByTestId('price-subtotal')).toHaveTextContent('₹3,999');

    // 8. Open Coupons screen
    await user.click(screen.getByRole('link', { name: /Apply a coupon code/i }));
    expect(window.location.pathname).toBe('/coupons');

    // 9-10. Apply TIME15 (15% capped at ₹300) and return to bag
    const time15Card = screen.getByTestId('coupon-card-TIME15');
    await user.click(within(time15Card).getByRole('button', { name: 'Apply' }));
    expect(window.location.pathname).toBe('/bag');

    // 11. Verify updated totals (3999 - 300 = 3699, free delivery > 999)
    expect(screen.getByTestId('price-coupon-discount')).toHaveTextContent('− ₹300');
    expect(screen.getByTestId('price-delivery-fee')).toHaveTextContent('FREE');
    expect(screen.getByTestId('price-final-payable')).toHaveTextContent('₹3,699');

    // 12. Continue to checkout
    await user.click(screen.getByRole('button', { name: /Proceed to Checkout/i }));
    expect(window.location.pathname).toBe('/checkout');

    // 13. Select second saved address
    await user.click(within(screen.getByTestId('address-option-addr-default-2')).getByRole('radio'));

    // 14. Choose UPI and enter valid UPI ID
    await user.click(screen.getByRole('button', { name: 'UPI' }));
    await user.type(screen.getByLabelText(/Or Enter UPI ID/i), 'vishen@okicici');

    // 15-16. Pay and verify processing state
    const payBtn = screen.getAllByRole('button', { name: /Pay ₹3,699/i })[0];
    await user.click(payBtn);
    expect(screen.getAllByText(/Processing/i).length).toBeGreaterThan(0);

    // 17. Verify Payment Success screen & immutable order snapshot
    expect(
      await screen.findByRole('heading', { name: /Order Confirmed/i })
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/order-success');
    expect(screen.getByTestId('order-id')).toHaveTextContent(/^CHR-\d{4}-\d{6}$/);
    expect(screen.getByTestId('order-amount-paid')).toHaveTextContent('₹3,699');
    expect(screen.getByTestId('order-payment-method')).toHaveTextContent('UPI (vishen@okicici)');
    expect(screen.getByTestId('order-delivery-address')).toHaveTextContent('Bengaluru');
    expect(screen.getByText('Solstice Minimal 38')).toBeInTheDocument();

    // Footer remains visible
    expect(screen.getByText(/Made with ❤️ by/i)).toBeInTheDocument();

    // 18-19. Click Continue Shopping -> clears bag, clears coupon, navigates to /shop
    await user.click(screen.getByRole('button', { name: /Continue Shopping/i }));
    expect(window.location.pathname).toBe('/shop');
    expect(screen.getByTestId('bag-count-badge')).toHaveTextContent('0');

    // Verify bag is empty & coupon is cleared
    await user.click(screen.getByRole('link', { name: /Shopping bag, 0 items/i }));
    expect(screen.getByText(/Your shopping bag is empty/i)).toBeInTheDocument();
    expect(window.localStorage.getItem('chronova_coupon_v1')).toBeNull();
    // Order snapshot remains preserved in history
    expect(window.localStorage.getItem('chronova_latest_order_v1')).toContain('CHR-');
  });
});
