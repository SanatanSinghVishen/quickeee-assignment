import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('Phase 3 — Shopping Bag & Persistent Cart', () => {
  it('shows empty bag state with link back to shop when bag has no items', () => {
    window.history.pushState({}, '', '/bag');
    render(<App />);

    expect(screen.getByText(/Your shopping bag is empty/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Continue Shopping/i })).toHaveAttribute('href', '/shop');
  });

  it('handles delivery threshold, quantity changes, variant switching, item removal, and refresh persistence', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      'chronova_bag_v1',
      JSON.stringify([
        { productId: 'chr-linea-02', variantId: 'chr-linea-02-chalk', quantity: 1 },
      ])
    );

    window.history.pushState({}, '', '/bag');
    const { unmount } = render(<App />);

    // 1x ₹899 -> subtotal ₹899, delivery ₹49, final ₹948, "Add ₹101 more for free delivery"
    expect(screen.getByTestId('price-total-mrp')).toHaveTextContent('₹1,299');
    expect(screen.getByTestId('price-subtotal')).toHaveTextContent('₹899');
    expect(screen.getByTestId('price-delivery-fee')).toHaveTextContent('₹49');
    expect(screen.getByTestId('price-final-payable')).toHaveTextContent('₹948');
    expect(screen.getByTestId('delivery-threshold-banner')).toHaveTextContent('Add ₹101 more for free delivery');

    // Increase quantity to 2 -> subtotal ₹1,798 > ₹999 -> FREE delivery
    await user.click(screen.getByRole('button', { name: /Increase quantity of Linea Pure Quartz/i }));
    expect(screen.getByTestId('item-quantity')).toHaveTextContent('2');
    expect(screen.getByTestId('price-subtotal')).toHaveTextContent('₹1,798');
    expect(screen.getByTestId('price-delivery-fee')).toHaveTextContent('FREE');
    expect(screen.getByTestId('price-final-payable')).toHaveTextContent('₹1,798');

    // Change variant from Chalk White (₹899) to Slate Grey (₹999)
    const variantSelect = screen.getByLabelText(/Change variant for Linea Pure Quartz/i);
    await user.selectOptions(variantSelect, 'chr-linea-02-slate');
    expect(screen.getByTestId('price-subtotal')).toHaveTextContent('₹1,998');

    // Simulate page refresh (unmount + remount) -> persisted state survives
    unmount();
    render(<App />);
    await waitFor(() => {
      expect(screen.getByTestId('price-subtotal')).toHaveTextContent('₹1,998');
    });
    expect(screen.getByTestId('bag-count-badge')).toHaveTextContent('2');

    // Decrease quantity back to 1 -> subtotal ₹999 -> ₹49 delivery fee & "Add ₹1 more"
    await user.click(screen.getByRole('button', { name: /Decrease quantity of Linea Pure Quartz/i }));
    expect(screen.getByTestId('price-subtotal')).toHaveTextContent('₹999');
    expect(screen.getByTestId('price-delivery-fee')).toHaveTextContent('₹49');
    expect(screen.getByTestId('delivery-threshold-banner')).toHaveTextContent('Add ₹1 more for free delivery');

    // Remove item -> empty bag state + Undo option
    await user.click(screen.getByRole('button', { name: /Remove Linea Pure Quartz from bag/i }));
    expect(screen.getByText(/Your shopping bag is empty/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Undo/i })).toBeInTheDocument();

    // Undo restores item
    await user.click(screen.getByRole('button', { name: /Undo/i }));
    expect(screen.getByTestId('price-subtotal')).toHaveTextContent('₹999');
  });

  it('auto-removes an applied coupon when quantity change drops subtotal below coupon minimum', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      'chronova_bag_v1',
      JSON.stringify([
        { productId: 'chr-linea-02', variantId: 'chr-linea-02-slate', quantity: 2 },
      ])
    );
    window.localStorage.setItem('chronova_coupon_v1', JSON.stringify('WELCOME200'));

    window.history.pushState({}, '', '/bag');
    const firstRender = render(<App />);

    // 2 * 999 = 1998 -> invalidates WELCOME200 (min 1999) on hydration
    expect(screen.getByTestId('price-coupon-discount')).toHaveTextContent('₹0');
    firstRender.unmount();

    // Test TIME15 (min 1499): set qty 2 (1998 >= 1499), then decrement to qty 1 (999 < 1499)
    window.localStorage.clear();
    window.localStorage.setItem(
      'chronova_bag_v1',
      JSON.stringify([
        { productId: 'chr-linea-02', variantId: 'chr-linea-02-slate', quantity: 2 },
      ])
    );
    window.localStorage.setItem('chronova_coupon_v1', JSON.stringify('TIME15'));

    render(<App />);

    expect(screen.getByTestId('price-coupon-discount')).toHaveTextContent('− ₹300');
    await user.click(screen.getByRole('button', { name: /Decrease quantity of Linea Pure Quartz/i }));
    expect(screen.getByTestId('price-coupon-discount')).toHaveTextContent('₹0');
    expect(screen.getByRole('status')).toHaveTextContent(/TIME15 was removed/i);
  });
});
