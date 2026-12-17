import { useState } from 'react';
import { validateAddress } from '../domain/validation';

const EMPTY_FORM = {
  label: 'Home',
  fullName: '',
  mobile: '',
  house: '',
  street: '',
  city: '',
  state: '',
  pinCode: '',
};

export default function AddressSection({
  addresses,
  selectedAddressId,
  onSelectAddress,
  onAddAddress,
  onUpdateAddress,
}) {
  const [mode, setMode] = useState('list'); // 'list' | 'add' | 'edit'
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const openAddForm = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setEditingId(null);
    setMode('add');
  };

  const openEditForm = (addr) => {
    setForm({
      label: addr.label || 'Home',
      fullName: addr.fullName || '',
      mobile: addr.mobile || '',
      house: addr.house || '',
      street: addr.street || '',
      city: addr.city || '',
      state: addr.state || '',
      pinCode: addr.pinCode || '',
    });
    setErrors({});
    setEditingId(addr.id);
    setMode('edit');
  };

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    const check = validateAddress(form);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    const cleaned = {
      label: form.label.trim() || 'Home',
      fullName: form.fullName.trim(),
      mobile: form.mobile.replace(/\s+/g, ''),
      house: form.house.trim(),
      street: form.street.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pinCode: form.pinCode.trim(),
    };

    if (mode === 'edit' && editingId) {
      onUpdateAddress(editingId, cleaned);
    } else {
      onAddAddress(cleaned);
    }
    setMode('list');
    setEditingId(null);
  };

  const inputClass = (field) =>
    `w-full rounded-xl border px-3.5 py-2 text-sm text-[#171614] bg-[#FAF7F2] focus:outline-none ${
      errors[field]
        ? 'border-[#9A3412] focus:border-[#9A3412]'
        : 'border-[#E4DDD3] focus:border-[#171614]'
    }`;

  return (
    <section
      aria-labelledby="delivery-address-heading"
      className="bg-white border border-[#E4DDD3] rounded-2xl p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h2
            id="delivery-address-heading"
            className="font-editorial text-2xl font-semibold text-[#171614]"
          >
            Delivery Address
          </h2>
          <p className="text-xs text-[#5C5852]">
            Select a saved address or add a new delivery location.
          </p>
        </div>

        {mode === 'list' && (
          <button
            type="button"
            onClick={openAddForm}
            className="px-3.5 py-2 rounded-xl border border-[#171614] text-xs font-semibold text-[#171614] hover:bg-[#F1EBE1] transition-colors cursor-pointer shrink-0"
          >
            + Add New Address
          </button>
        )}
      </div>

      {mode === 'list' ? (
        <div className="space-y-3" role="radiogroup" aria-label="Saved delivery addresses">
          {addresses.map((addr) => {
            const isSelected = addr.id === selectedAddressId;
            return (
              <div
                key={addr.id}
                data-testid={`address-option-${addr.id}`}
                className={`rounded-xl border p-4 transition-all ${
                  isSelected
                    ? 'border-[#171614] bg-[#F1EBE1]/60 ring-1 ring-[#171614]'
                    : 'border-[#E4DDD3] bg-[#FAF7F2]/50 hover:border-[#9A7B4F]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <label className="flex items-start gap-3 cursor-pointer flex-1 min-w-0">
                    <input
                      type="radio"
                      name="deliveryAddress"
                      checked={isSelected}
                      onChange={() => onSelectAddress(addr.id)}
                      className="mt-1 accent-[#C85A32]"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-[#171614]">
                          {addr.fullName}
                        </span>
                        {addr.label && (
                          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white border border-[#E4DDD3] text-[#5C5852]">
                            {addr.label}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5C5852] mt-1 leading-relaxed">
                        {addr.house}, {addr.street}, {addr.city}, {addr.state} —{' '}
                        <strong className="text-[#171614]">{addr.pinCode}</strong>
                      </p>
                      <p className="text-xs text-[#5C5852] mt-0.5">
                        Mobile: <span className="text-[#171614] font-medium">+91 {addr.mobile}</span>
                      </p>
                    </div>
                  </label>

                  <button
                    type="button"
                    onClick={() => openEditForm(addr)}
                    className="text-xs font-semibold text-[#C85A32] hover:underline shrink-0 cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <form onSubmit={handleSave} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="addr-fullname" className="block text-xs font-semibold text-[#171614] mb-1">
                Full Name *
              </label>
              <input
                id="addr-fullname"
                type="text"
                value={form.fullName}
                onChange={(e) => handleFieldChange('fullName', e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className={inputClass('fullName')}
              />
              {errors.fullName && (
                <p className="text-xs text-[#9A3412] mt-1">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label htmlFor="addr-mobile" className="block text-xs font-semibold text-[#171614] mb-1">
                Mobile Number (10 digits) *
              </label>
              <input
                id="addr-mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={form.mobile}
                onChange={(e) => handleFieldChange('mobile', e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="9876543210"
                className={inputClass('mobile')}
              />
              {errors.mobile && (
                <p className="text-xs text-[#9A3412] mt-1">{errors.mobile}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="addr-house" className="block text-xs font-semibold text-[#171614] mb-1">
                House / Flat / Building *
              </label>
              <input
                id="addr-house"
                type="text"
                value={form.house}
                onChange={(e) => handleFieldChange('house', e.target.value)}
                placeholder="Flat 402, Heritage Residency"
                className={inputClass('house')}
              />
              {errors.house && (
                <p className="text-xs text-[#9A3412] mt-1">{errors.house}</p>
              )}
            </div>

            <div>
              <label htmlFor="addr-street" className="block text-xs font-semibold text-[#171614] mb-1">
                Street / Locality *
              </label>
              <input
                id="addr-street"
                type="text"
                value={form.street}
                onChange={(e) => handleFieldChange('street', e.target.value)}
                placeholder="MG Road, Indiranagar"
                className={inputClass('street')}
              />
              {errors.street && (
                <p className="text-xs text-[#9A3412] mt-1">{errors.street}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="addr-city" className="block text-xs font-semibold text-[#171614] mb-1">
                City *
              </label>
              <input
                id="addr-city"
                type="text"
                value={form.city}
                onChange={(e) => handleFieldChange('city', e.target.value)}
                placeholder="Bengaluru"
                className={inputClass('city')}
              />
              {errors.city && (
                <p className="text-xs text-[#9A3412] mt-1">{errors.city}</p>
              )}
            </div>

            <div>
              <label htmlFor="addr-state" className="block text-xs font-semibold text-[#171614] mb-1">
                State *
              </label>
              <input
                id="addr-state"
                type="text"
                value={form.state}
                onChange={(e) => handleFieldChange('state', e.target.value)}
                placeholder="Karnataka"
                className={inputClass('state')}
              />
              {errors.state && (
                <p className="text-xs text-[#9A3412] mt-1">{errors.state}</p>
              )}
            </div>

            <div>
              <label htmlFor="addr-pincode" className="block text-xs font-semibold text-[#171614] mb-1">
                PIN Code *
              </label>
              <input
                id="addr-pincode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={form.pinCode}
                onChange={(e) => handleFieldChange('pinCode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="560038"
                className={inputClass('pinCode')}
              />
              {errors.pinCode && (
                <p className="text-xs text-[#9A3412] mt-1">{errors.pinCode}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#171614] text-[#FAF7F2] text-xs font-semibold hover:bg-[#C85A32] transition-colors cursor-pointer"
            >
              {mode === 'edit' ? 'Save Changes' : 'Save & Use Address'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('list');
                setEditingId(null);
                setErrors({});
              }}
              className="px-4 py-2.5 rounded-xl border border-[#E4DDD3] text-xs font-semibold text-[#5C5852] hover:text-[#171614] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
