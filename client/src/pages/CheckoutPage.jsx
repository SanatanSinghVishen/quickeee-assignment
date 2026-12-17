import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/storeContextValue';
import { formatINR } from '../utils/currency';
import {
  ALL_BANKS,
  validateAddress,
  validateCardForm,
  validateUpiId,
} from '../domain/validation';
import { COD_MAX_AMOUNT as PRICING_COD_LIMIT } from '../domain/pricing';
import AddressSection from '../components/AddressSection';
import UpiForm from '../components/UpiForm';
import CardForm from '../components/CardForm';
import BankSelector from '../components/BankSelector';
import OrderSummary from '../components/OrderSummary';

const INITIAL_CARD_STATE = {
  holderName: '',
  number: '',
  expiry: '',
  cvv: '',
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const {
    bagItems,
    pricing,
    appliedCoupon,
    addresses,
    selectedAddress,
    selectedAddressId,
    selectAddress,
    addAddress,
    updateAddress,
    lastPaymentMethod,
    setLastPaymentMethod,
    completeMockOrder,
  } = useStore();

  const initialMethod =
    lastPaymentMethod === 'cod' && !pricing.isCodEligible ? 'upi' : lastPaymentMethod || 'upi';

  const [paymentMethod, setPaymentMethod] = useState(initialMethod);
  const [upiApp, setUpiApp] = useState('gpay');
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState(INITIAL_CARD_STATE);
  const [selectedBankId, setSelectedBankId] = useState('hdfc');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const submitLockRef = useRef(false);

  const effectiveMethod =
    paymentMethod === 'cod' && !pricing.isCodEligible ? 'upi' : paymentMethod;

  const addressCheck = useMemo(() => validateAddress(selectedAddress), [selectedAddress]);

  const methodValidation = useMemo(() => {
    if (effectiveMethod === 'upi') {
      const upiCheck = validateUpiId(upiId);
      return {
        valid: upiCheck.valid,
        label: upiCheck.valid ? `UPI (${upiId.trim()})` : 'UPI',
      };
    }

    if (effectiveMethod === 'card') {
      const cardCheck = validateCardForm(card);
      const cleanDigits = card.number.replace(/\D/g, '');
      const last4 = cleanDigits.slice(-4);
      return {
        valid: cardCheck.valid,
        label: cardCheck.valid
          ? `${cardCheck.brand} Card •••• ${last4}`
          : 'Card',
      };
    }

    if (effectiveMethod === 'netbanking') {
      const bank = ALL_BANKS.find((b) => b.id === selectedBankId);
      return {
        valid: Boolean(bank),
        label: bank ? `Net Banking (${bank.name})` : 'Net Banking',
      };
    }

    if (effectiveMethod === 'cod') {
      return {
        valid: pricing.isCodEligible,
        label: 'Cash on Delivery',
      };
    }

    return { valid: false, label: '' };
  }, [effectiveMethod, upiId, card, selectedBankId, pricing.isCodEligible]);

  if (bagItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-[#FDFBF7] border border-[#1F1B16]/10 rounded-xl p-10">
          <h1 className="font-editorial text-3xl font-medium text-[#1F1B16]">
            Nothing in your bag to check out
          </h1>
          <p className="text-sm text-[#5E554A] mt-2">
            Add at least one watch to your shopping bag before proceeding to payment
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex rounded-lg bg-[#1F1B16] text-[#F7F4EE] px-6 py-3 text-sm font-medium hover:bg-[#B84A24] transition-colors duration-150"
          >
            Browse Watches
          </Link>
        </div>
      </div>
    );
  }

  const isPayDisabled = !addressCheck.valid || !methodValidation.valid;
  const payButtonLabel =
    effectiveMethod === 'cod'
      ? `Place COD Order • ${formatINR(pricing.finalPayable)}`
      : `Pay ${formatINR(pricing.finalPayable)}`;

  const handleMethodSelect = (method) => {
    if (method === 'cod' && !pricing.isCodEligible) return;
    setPaymentMethod(method);
    setLastPaymentMethod(method);
    setPaymentError(null);
  };

  const handlePay = () => {
    if (isPayDisabled || isProcessing || submitLockRef.current) return;

    submitLockRef.current = true;
    setIsProcessing(true);
    setPaymentError(null);

    setTimeout(() => {
      if (effectiveMethod === 'upi' && upiId.trim().toLowerCase() === 'fail@upi') {
        setIsProcessing(false);
        submitLockRef.current = false;
        setPaymentError('Mock UPI payment declined for fail@upi. Please use a valid UPI ID or another payment method and retry.');
        return;
      }

      completeMockOrder({
        address: selectedAddress,
        paymentMethodLabel: methodValidation.label,
      });
      setCard(INITIAL_CARD_STATE);
      setIsProcessing(false);
      submitLockRef.current = false;
      navigate('/order-success');
    }, 350);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-6 border-b border-[#1F1B16]/10">
        <div>
          <div className="flex items-center gap-2.5 text-xs font-medium text-[#8C6D42] mb-1">
            <span className="w-6 h-px bg-[#B84A24]" aria-hidden="true" />
            <span>Step 4 of 5</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1F1B16]">
            Checkout &amp; Payment
          </h1>
        </div>
        <Link
          to="/bag"
          className="text-sm font-medium text-[#1F1B16] hover:text-[#B84A24] transition-colors duration-150"
        >
          &larr; Back to Bag
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Address + Payment */}
        <div className="lg:col-span-7 space-y-6">
          <AddressSection
            addresses={addresses}
            selectedAddressId={selectedAddressId}
            onSelectAddress={selectAddress}
            onAddAddress={addAddress}
            onUpdateAddress={updateAddress}
          />

          <section
            aria-labelledby="payment-method-heading"
            className="bg-[#FDFBF7] border border-[#1F1B16]/10 rounded-xl p-5 sm:p-6 space-y-5"
          >
            <div>
              <h2
                id="payment-method-heading"
                className="text-lg font-semibold text-[#1F1B16]"
              >
                Payment method
              </h2>
              <p className="text-xs text-[#5E554A]">
                Simulated checkout environment with no live payment gateway
              </p>
            </div>

            {/* Method Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" role="radiogroup" aria-label="Payment method">
              {[
                { id: 'upi', label: 'UPI' },
                { id: 'card', label: 'Card' },
                { id: 'netbanking', label: 'Net Banking' },
                { id: 'cod', label: 'Cash on Delivery' },
              ].map((option) => {
                const disabled = option.id === 'cod' && !pricing.isCodEligible;
                const active = effectiveMethod === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={disabled}
                    aria-pressed={active}
                    onClick={() => handleMethodSelect(option.id)}
                    className={`py-3 px-3 rounded-lg border text-xs font-medium transition-colors duration-150 ${
                      disabled
                        ? 'border-[#1F1B16]/8 bg-[#EFE9DF]/70 text-[#7B7266]/60 cursor-not-allowed'
                        : active
                        ? 'border-[#1F1B16] bg-[#1F1B16] text-[#F7F4EE] cursor-pointer'
                        : 'border-[#1F1B16]/12 bg-[#F7F4EE] text-[#1F1B16] hover:border-[#1F1B16]/35 cursor-pointer'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            {!pricing.isCodEligible && (
              <div
                data-testid="cod-unavailable-notice"
                className="rounded-lg border border-[#1F1B16]/10 bg-[#EFE9DF]/70 px-3.5 py-2.5 text-xs text-[#5E554A]"
              >
                <strong className="font-semibold text-[#1F1B16]">Cash on Delivery unavailable:</strong> COD is
                only available for orders strictly below {formatINR(PRICING_COD_LIMIT)}. Your
                current payable amount is {formatINR(pricing.finalPayable)}.
              </div>
            )}

            {/* Active Payment Form */}
            <div className="pt-4 border-t border-[#1F1B16]/8">
              {effectiveMethod === 'upi' && (
                <UpiForm
                  selectedApp={upiApp}
                  onSelectApp={setUpiApp}
                  upiId={upiId}
                  onUpiIdChange={(val) => {
                    setUpiId(val);
                    if (paymentError) setPaymentError(null);
                  }}
                />
              )}

              {effectiveMethod === 'card' && (
                <CardForm card={card} onChange={setCard} />
              )}

              {effectiveMethod === 'netbanking' && (
                <BankSelector
                  selectedBankId={selectedBankId}
                  onSelectBank={setSelectedBankId}
                />
              )}

              {effectiveMethod === 'cod' && pricing.isCodEligible && (
                <div className="rounded-lg bg-[#1E6B47]/8 border border-[#1E6B47]/20 p-4 text-sm text-[#1F1B16]">
                  Pay <strong className="font-semibold tabular-nums">{formatINR(pricing.finalPayable)}</strong> via cash or UPI at your
                  doorstep upon delivery
                </div>
              )}
            </div>

            {paymentError && (
              <div
                role="alert"
                className="rounded-lg border border-[#FECACA] bg-[#FEE2E2]/70 px-4 py-3 text-xs font-medium text-[#B91C1C]"
              >
                {paymentError}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Sticky Desktop Order Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <OrderSummary
            items={bagItems}
            pricing={pricing}
            appliedCoupon={appliedCoupon}
            payButtonLabel={payButtonLabel}
            isPayDisabled={isPayDisabled}
            isProcessing={isProcessing}
            onPay={handlePay}
          />
        </aside>
      </div>

      {/* Mobile Sticky Bottom Pay Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[#1F1B16]/10 bg-[#F7F4EE]/95 backdrop-blur-sm px-4 py-3 shadow-[0_-4px_20px_rgba(31,27,22,0.06)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="tabular-nums">
            <span className="text-xs text-[#7B7266] block">
              Payable
            </span>
            <span className="text-lg font-semibold text-[#1F1B16]">
              {formatINR(pricing.finalPayable)}
            </span>
          </div>
          <button
            type="button"
            onClick={handlePay}
            disabled={isPayDisabled || isProcessing}
            className={`flex-1 max-w-xs py-3 px-5 rounded-lg text-sm font-medium transition-[background-color,transform] duration-150 flex items-center justify-center gap-2 tabular-nums ${
              isPayDisabled || isProcessing
                ? 'bg-[#EFE9DF] text-[#7B7266] cursor-not-allowed'
                : 'bg-[#1F1B16] text-[#F7F4EE] hover:bg-[#B84A24] active:scale-[0.98] cursor-pointer'
            }`}
          >
            {isProcessing ? (
              <>
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              payButtonLabel
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
