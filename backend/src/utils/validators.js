const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ORDER_STATUSES = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];
export const PAYMENT_METHODS = ['Credit / Debit Card', 'Cash on Delivery', 'Digital Wallet'];

export function validateEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

export function validateNonEmptyString(value, minLength = 1, maxLength = 255) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return trimmed.length >= minLength && trimmed.length <= maxLength;
}

export function validatePositiveInt(value) {
  return Number.isInteger(value) && value > 0;
}
