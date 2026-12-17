import {
  detectCardBrand,
  formatCardNumber,
  formatExpiryInput,
  validateCardForm,
} from '../domain/validation';

export default function CardForm({ card, onChange }) {
  const brand = detectCardBrand(card.number);
  const validation = validateCardForm(card);

  const hasTypedNumber = card.number.trim().length > 0;
  const hasTypedExpiry = card.expiry.trim().length > 0;
  const hasTypedCvv = card.cvv.trim().length > 0;
  const hasTypedName = card.holderName.trim().length > 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-[#5C5852]">
          Supported: Visa, Mastercard, RuPay
        </span>
        {brand && brand !== 'Unknown' && (
          <span
            data-testid="detected-card-brand"
            className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#171614] text-[#FAF7F2]"
          >
            {brand}
          </span>
        )}
      </div>

      <div>
        <label htmlFor="card-holder-name" className="block text-xs font-semibold text-[#171614] mb-1">
          Cardholder Name *
        </label>
        <input
          id="card-holder-name"
          type="text"
          autoComplete="off"
          value={card.holderName}
          onChange={(e) => onChange({ ...card, holderName: e.target.value })}
          placeholder="Name on card"
          className="w-full rounded-xl border border-[#E4DDD3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#171614] focus:outline-none focus:border-[#171614]"
        />
        {hasTypedName && validation.errors.holderName && (
          <p className="text-xs text-[#9A3412] mt-1">{validation.errors.holderName}</p>
        )}
      </div>

      <div>
        <label htmlFor="card-number-input" className="block text-xs font-semibold text-[#171614] mb-1">
          Card Number *
        </label>
        <input
          id="card-number-input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={19}
          value={card.number}
          onChange={(e) => onChange({ ...card, number: formatCardNumber(e.target.value) })}
          placeholder="4111 1111 1111 1111"
          className="w-full rounded-xl border border-[#E4DDD3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-mono tracking-wider text-[#171614] focus:outline-none focus:border-[#171614]"
        />
        {hasTypedNumber && validation.errors.number && (
          <p className="text-xs text-[#9A3412] mt-1">{validation.errors.number}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="card-expiry-input" className="block text-xs font-semibold text-[#171614] mb-1">
            Expiry (MM/YY) *
          </label>
          <input
            id="card-expiry-input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={5}
            value={card.expiry}
            onChange={(e) => onChange({ ...card, expiry: formatExpiryInput(e.target.value) })}
            placeholder="12/28"
            className="w-full rounded-xl border border-[#E4DDD3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-mono text-[#171614] focus:outline-none focus:border-[#171614]"
          />
          {hasTypedExpiry && validation.errors.expiry && (
            <p className="text-xs text-[#9A3412] mt-1">{validation.errors.expiry}</p>
          )}
        </div>

        <div>
          <label htmlFor="card-cvv-input" className="block text-xs font-semibold text-[#171614] mb-1">
            CVV *
          </label>
          <input
            id="card-cvv-input"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={3}
            value={card.cvv}
            onChange={(e) => onChange({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
            placeholder="•••"
            className="w-full rounded-xl border border-[#E4DDD3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-mono text-[#171614] focus:outline-none focus:border-[#171614]"
          />
          {hasTypedCvv && validation.errors.cvv && (
            <p className="text-xs text-[#9A3412] mt-1">{validation.errors.cvv}</p>
          )}
        </div>
      </div>

      <p className="text-[11px] text-[#5C5852] bg-[#FAF7F2] border border-[#E4DDD3] rounded-lg px-3 py-2">
        Simulated card checkout only. Card numbers, expiry dates, and CVV are never saved to storage or order records.
      </p>
    </div>
  );
}
