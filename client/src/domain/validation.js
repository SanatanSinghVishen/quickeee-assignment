export const POPULAR_BANKS = [
  { id: 'hdfc', name: 'HDFC Bank' },
  { id: 'icici', name: 'ICICI Bank' },
  { id: 'sbi', name: 'State Bank of India' },
  { id: 'axis', name: 'Axis Bank' },
];

export const ALL_BANKS = [
  ...POPULAR_BANKS,
  { id: 'kotak', name: 'Kotak Mahindra Bank' },
  { id: 'indusind', name: 'IndusInd Bank' },
  { id: 'yes', name: 'Yes Bank' },
  { id: 'idfc', name: 'IDFC FIRST Bank' },
  { id: 'pnb', name: 'Punjab National Bank' },
  { id: 'bob', name: 'Bank of Baroda' },
  { id: 'canara', name: 'Canara Bank' },
  { id: 'federal', name: 'Federal Bank' },
];

export const UPI_APPS = [
  { id: 'gpay', name: 'Google Pay', suffix: '@okicici' },
  { id: 'phonepe', name: 'PhonePe', suffix: '@ybl' },
  { id: 'paytm', name: 'Paytm', suffix: '@paytm' },
];

export function validateAddress(address) {
  const errors = {};
  if (!address) {
    return { valid: false, errors: { form: 'Delivery address is required.' } };
  }

  if (!String(address.fullName || '').trim() || String(address.fullName).trim().length < 2) {
    errors.fullName = 'Enter a valid full name.';
  }

  const mobileClean = String(address.mobile || '').replace(/\s+/g, '');
  if (!/^[6-9]\d{9}$/.test(mobileClean)) {
    errors.mobile = 'Enter a valid 10-digit Indian mobile number.';
  }

  if (!String(address.house || '').trim()) {
    errors.house = 'House / Flat / Building is required.';
  }

  if (!String(address.street || '').trim()) {
    errors.street = 'Street / Locality is required.';
  }

  if (!String(address.city || '').trim()) {
    errors.city = 'City is required.';
  }

  if (!String(address.state || '').trim()) {
    errors.state = 'State is required.';
  }

  const pinClean = String(address.pinCode || '').trim();
  if (!/^[1-9]\d{5}$/.test(pinClean)) {
    errors.pinCode = 'Enter a valid 6-digit PIN code.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateUpiId(upiId) {
  const trimmed = String(upiId || '').trim();
  if (!trimmed) {
    return { valid: false, error: 'Enter your UPI ID (e.g. name@okaxis).' };
  }
  if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(trimmed)) {
    return { valid: false, error: 'Enter a valid UPI ID format like name@bank.' };
  }
  return { valid: true, error: null };
}

export function stripCardDigits(value) {
  return String(value || '').replace(/\D/g, '').slice(0, 16);
}

export function formatCardNumber(value) {
  const digits = stripCardDigits(value);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiryInput(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function detectCardBrand(rawNumber) {
  const digits = stripCardDigits(rawNumber);
  if (!digits) return null;

  // Check RuPay prefixes first (60, 6521, 6522, 81, 82, 508)
  if (/^(60|6521|6522|81|82|508)/.test(digits)) {
    return 'RuPay';
  }

  if (/^4/.test(digits)) {
    return 'Visa';
  }

  const two = Number(digits.slice(0, 2));
  const four = Number(digits.slice(0, 4));
  if (
    (digits.length >= 2 && two >= 51 && two <= 55) ||
    (digits.length >= 4 && four >= 2221 && four <= 2720)
  ) {
    return 'Mastercard';
  }

  return 'Unknown';
}

export function passesLuhnCheck(rawNumber) {
  const digits = stripCardDigits(rawNumber);
  if (digits.length < 13 || digits.length > 16) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

export function validateCardExpiry(expiry, now = new Date()) {
  const trimmed = String(expiry || '').trim();
  const match = /^(\d{2})\/(\d{2})$/.exec(trimmed);
  if (!match) {
    return { valid: false, error: 'Enter expiry as MM/YY.' };
  }

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);

  if (month < 1 || month > 12) {
    return { valid: false, error: 'Expiry month must be 01 to 12.' };
  }

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return { valid: false, error: 'Card has expired.' };
  }

  return { valid: true, error: null };
}

export function validateCardForm(card, now = new Date()) {
  const errors = {};
  const digits = stripCardDigits(card?.number);
  const brand = detectCardBrand(digits);

  if (!String(card?.holderName || '').trim() || String(card.holderName).trim().length < 2) {
    errors.holderName = 'Enter the cardholder name.';
  }

  if (digits.length < 16) {
    errors.number = 'Enter a 16-digit card number.';
  } else if (!passesLuhnCheck(digits)) {
    errors.number = 'Card number failed checksum validation.';
  } else if (!brand || brand === 'Unknown') {
    errors.number = 'Only Visa, Mastercard, and RuPay cards are supported.';
  }

  const expiryCheck = validateCardExpiry(card?.expiry, now);
  if (!expiryCheck.valid) {
    errors.expiry = expiryCheck.error;
  }

  if (!/^\d{3}$/.test(String(card?.cvv || '').trim())) {
    errors.cvv = 'Enter a valid 3-digit CVV.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    brand,
  };
}
