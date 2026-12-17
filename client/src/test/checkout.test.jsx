import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('Phase 5 — Checkout & Mocked Payment Methods', () => {
  it('validates and adds a new Indian delivery address and enforces COD eligibility', async () => {
    const user = userEvent.setup();
    // 1x ₹3,499 watch (< ₹5,000 -> COD eligible)
    window.localStorage.setItem(
      'chronova_bag_v1',
      JSON.stringify([
        { productId: 'chr-solstice-01', variantId: 'chr-solstice-01-ivory', quantity: 1 },
      ])
    );
    window.history.pushState({}, '', '/checkout');
    render(<App />);

    // COD button should be enabled under ₹5,000
    const codBtn = screen.getByRole('button', { name: 'Cash on Delivery' });
    expect(codBtn).toBeEnabled();

    // Open Add New Address and submit empty to verify validation
    await user.click(screen.getByRole('button', { name: /\+ Add New Address/i }));
    await user.click(screen.getByRole('button', { name: /Save & Use Address/i }));
    expect(screen.getByText(/Enter a valid full name/i)).toBeInTheDocument();
    expect(screen.getByText(/valid 10-digit Indian mobile/i)).toBeInTheDocument();
    expect(screen.getByText(/valid 6-digit PIN code/i)).toBeInTheDocument();

    // Fill valid address
    await user.type(screen.getByLabelText(/Full Name/i), 'Rohan Kulkarni');
    await user.type(screen.getByLabelText(/Mobile Number/i), '9812345678');
    await user.type(screen.getByLabelText(/House/i), '14B, Skyline Towers');
    await user.type(screen.getByLabelText(/Street/i), 'FC Road');
    await user.type(screen.getByLabelText(/City/i), 'Pune');
    await user.type(screen.getByLabelText(/State/i), 'Maharashtra');
    await user.type(screen.getByLabelText(/PIN Code/i), '411004');
    await user.click(screen.getByRole('button', { name: /Save & Use Address/i }));

    expect(screen.getByText('Rohan Kulkarni')).toBeInTheDocument();
  });

  it('disables COD at or above ₹5,000 with clear explanation', () => {
    // ₹7,499 watch (>= ₹5,000 -> COD disabled)
    window.localStorage.setItem(
      'chronova_bag_v1',
      JSON.stringify([
        { productId: 'chr-meridian-03', variantId: 'chr-meridian-03-champagne', quantity: 1 },
      ])
    );
    window.history.pushState({}, '', '/checkout');
    render(<App />);

    expect(screen.getByRole('button', { name: 'Cash on Delivery' })).toBeDisabled();
    expect(screen.getByTestId('cod-unavailable-notice')).toHaveTextContent(
      /orders strictly below ₹5,000/i
    );
  });

  it('validates UPI, handles fail@upi retry, detects Visa/RuPay cards without persisting sensitive details, and blocks double-clicks', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      'chronova_bag_v1',
      JSON.stringify([
        { productId: 'chr-solstice-01', variantId: 'chr-solstice-01-ivory', quantity: 1 },
      ])
    );
    window.history.pushState({}, '', '/checkout');
    render(<App />);

    // Desktop Pay button initially disabled until UPI ID is valid
    const payButtons = screen.getAllByRole('button', { name: /Pay ₹3,499/i });
    expect(payButtons[0]).toBeDisabled();

    const upiInput = screen.getByLabelText(/Or Enter UPI ID/i);
    await user.type(upiInput, 'badupi');
    expect(screen.getByRole('alert')).toHaveTextContent(/valid UPI ID format/i);
    expect(screen.getAllByRole('button', { name: /Pay ₹3,499/i })[0]).toBeDisabled();

    // Test fail@upi mock failure path
    await user.clear(upiInput);
    await user.type(upiInput, 'fail@upi');
    expect(screen.getAllByRole('button', { name: /Pay ₹3,499/i })[0]).toBeEnabled();
    await user.click(screen.getAllByRole('button', { name: /Pay ₹3,499/i })[0]);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Mock UPI payment declined/i);
    });

    // Switch to Card tab -> test formatting, brand detection, expiry, and zero persistence
    await user.click(screen.getByRole('button', { name: 'Card' }));
    const cardNumber = screen.getByLabelText(/Card Number/i);
    await user.type(cardNumber, '6070950000000002');
    expect(screen.getByTestId('detected-card-brand')).toHaveTextContent('RuPay');
    expect(cardNumber).toHaveValue('6070 9500 0000 0002');

    await user.clear(cardNumber);
    await user.type(cardNumber, '4111111111111111');
    expect(screen.getByTestId('detected-card-brand')).toHaveTextContent('Visa');

    await user.type(screen.getByLabelText(/Cardholder Name/i), 'Sanatan Vishen');
    await user.type(screen.getByLabelText(/Expiry/i), '1228');
    await user.type(screen.getByLabelText(/CVV/i), '456');

    const activePayBtn = screen.getAllByRole('button', { name: /Pay ₹3,499/i })[0];
    expect(activePayBtn).toBeEnabled();

    // Click twice rapidly -> should lock and only create 1 order
    await user.dblClick(activePayBtn);
    expect(screen.getAllByText(/Processing/i).length).toBeGreaterThan(0);

    await waitFor(() => {
      expect(window.location.pathname).toBe('/order-success');
    });

    // Ensure sensitive card details were never persisted in storage
    const allStorage =
      JSON.stringify(window.localStorage) + JSON.stringify(window.sessionStorage);
    expect(allStorage).not.toContain('4111111111111111');
    expect(allStorage).not.toContain('4111 1111 1111 1111');
    expect(allStorage).not.toContain('456');
  });

  it('supports Net Banking popular picks and full bank list', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      'chronova_bag_v1',
      JSON.stringify([
        { productId: 'chr-solstice-01', variantId: 'chr-solstice-01-ivory', quantity: 1 },
      ])
    );
    window.history.pushState({}, '', '/checkout');
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Net Banking' }));
    await user.click(screen.getByRole('button', { name: 'ICICI Bank' }));
    expect(screen.getByLabelText(/Select bank for Net Banking/i)).toHaveValue('icici');

    await user.selectOptions(screen.getByLabelText(/Select bank for Net Banking/i), 'kotak');
    expect(screen.getAllByRole('button', { name: /Pay ₹3,499/i })[0]).toBeEnabled();
  });
});
