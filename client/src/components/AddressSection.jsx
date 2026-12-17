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
    `w-full rounded-lg border px-3.5 py-2 text-sm text-[#1F1B16] bg-[#F7F4EE] focus:outline-none transition-colors duration-150 ${
      errors[field]
        ? 'border-[#B91C1C] focus:border-[#B91C1C]'
        : 'border-[#1F1B16]/12 focus:border-[#1F1B16]'
    }`;

  return (
    <section
      aria-labelledby="delivery-address-heading"
      className="bg-[#FDFBF7] border border-[#1F1B16]/10 rounded-xl p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h2
            id="delivery-address-heading"
            className="text-lg font-semibold text-[#1F1B16]"
          >
            Delivery address
          </h2>
          <p className="text-xs text-[#5E554A]">
            Select a saved address or add a new delivery location
          </p>
        </div>

        {mode === 'list' && (
          <button
            type="button"
            onClick={openAddForm}
            className="px-3.5 py-2 rounded-lg border border-[#1F1B16]/20 text-xs font-medium text-[#1F1B16] hover:bg-[#EFE9DF] transition-colors duration-150 cursor-pointer shrink-0"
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
                className={`rounded-lg border p-4 transition-colors duration-150 ${
                  isSelected
                    ? 'border-[#1F1B16] bg-[#EFE9DF]/70 ring-1 ring-[#1F1B16]'
                    : 'border-[#1F1B16]/10 bg-[#F7F4EE]/60 hover:border-[#1F1B16]/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <label className="flex items-start gap-3 cursor-pointer flex-1 min-w-0">
                    <input
                      type="radio"
                      name="deliveryAddress"
                      checked={isSelected}
                      onChange={() => onSelectAddress(addr.id)}
                      className="mt-1 accent-[#B84A24]"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-[#1F1B16]">
                          {addr.fullName}
                        </span>
                        {addr.label && (
                          <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-[#FDFBF7] border border-[#1F1B16]/10 text-[#5E554A]">
                            {addr.label}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5E554A] mt-1 leading-relaxed">
                        {addr.house}, {addr.street}, {addr.city}, {addr.state} —{' '}
                        <strong className="font-medium text-[#1F1B16] tabular-nums">{addr.pinCode}</strong>
                      </p>
                      <p className="text-xs text-[#5E554A] mt-0.5 tabular-nums">
                        Mobile: <span className="text-[#1F1B16] font-medium">+91 {addr.mobile}</span>
                      </p>
                    </div>
                  </label>

                  <button
                    type="button"
                    onClick={() => openEditForm(addr)}
                    className="text-xs font-medium text-[#B84A24] hover:underline shrink-0 cursor-pointer"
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
              <label htmlFor="addr-fullname" className="block text-xs font-medium text-[#1F1B16] mb-1">
                Full Name *
              </label>
              <input
                id="addr-fullname"
                type="text"
                value={form.fullName}
                onChange={(e) => handleFieldChange('fullName', e.target.value)}
                placeholder="Aarav Sharma"
                className={inputClass('fullName')}
              />
              {errors.fullName && (
                <p className="text-xs text-[#B91C1C] mt-1">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label htmlFor="addr-mobile" className="block text-xs font-medium text-[#1F1B16] mb-1">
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
                <p className="text-xs text-[#B91C1C] mt-1">{errors.mobile}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="addr-house" className="block text-xs font-medium text-[#1F1B16] mb-1">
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
                <p className="text-xs text-[#B91C1C] mt-1">{errors.house}</p>
              )}
            </div>

            <div>
              <label htmlFor="addr-street" className="block text-xs font-medium text-[#1F1B16] mb-1">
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
                <p className="text-xs text-[#B91C1C] mt-1">{errors.street}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="addr-city" className="block text-xs font-medium text-[#1F1B16] mb-1">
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
                <p className="text-xs text-[#B91C1C] mt-1">{errors.city}</p>
              )}
            </div>

            <div>
              <label htmlFor="addr-state" className="block text-xs font-medium text-[#1F1B16] mb-1">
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
                <p className="text-xs text-[#B91C1C] mt-1">{errors.state}</p>
              )}
            </div>

            <div>
              <label htmlFor="addr-pincode" className="block text-xs font-medium text-[#1F1B16] mb-1">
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
                <p className="text-xs text-[#B91C1C] mt-1">{errors.pinCode}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#1F1B16] text-[#F7F4EE] text-xs font-medium hover:bg-[#B84A24] transition-colors duration-150 cursor-pointer"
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
              className="px-4 py-2.5 rounded-lg border border-[#1F1B16]/12 text-xs font-medium text-[#5E554A] hover:text-[#1F1B16] transition-colors duration-150 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
