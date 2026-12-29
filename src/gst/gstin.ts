const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Format and check-digit validation only. It does not confirm registration on the GST portal. */
export function isValidGstin(value: string): boolean {
  const g = value.trim().toUpperCase();
  if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g)) return false;
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const p = CHARS.indexOf(g[i]) * (i % 2 ? 2 : 1);
    sum += Math.floor(p / 36) + (p % 36);
  }
  return CHARS[(36 - (sum % 36)) % 36] === g[14];
}
