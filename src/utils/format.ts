/**
 * Format numeric amount in Ethiopian Birr (ETB).
 */
export function formatETB(amount: number): string {
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${formatted} ETB`;
}
