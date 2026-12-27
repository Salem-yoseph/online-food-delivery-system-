export const DELIVERY_FEE_STANDARD = 2.99;
export const FREE_DELIVERY_THRESHOLD = 35.0;

/**
 * Round currency value to 2 decimal places safely.
 * @param {number} amount
 * @returns {number}
 */
export function roundCurrency(amount) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/**
 * Server-authoritative delivery fee & total calculation.
 * Free delivery for subtotals >= $35.00, otherwise $2.99.
 * @param {number} subtotal
 * @returns {{ subtotal: number, deliveryFee: number, total: number }}
 */
export function calculateOrderTotals(subtotal) {
  const safeSubtotal = roundCurrency(subtotal);
  const deliveryFee = safeSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE_STANDARD;
  const total = roundCurrency(safeSubtotal + deliveryFee);
  return {
    subtotal: safeSubtotal,
    deliveryFee,
    total,
  };
}
