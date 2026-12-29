// All money is held as integer paise (bigint) so no floating point errors occur.

/** Parse a non-negative decimal string into an integer scaled by 10^places. */
export function parseDecimal(input: string, places: number): bigint {
  const s = input.trim();
  const m = /^(\d+)(?:\.(\d*))?$/.exec(s);
  if (!m) throw new Error(`Invalid number: "${input}"`);
  const frac = m[2] ?? "";
  if (frac.length > places) throw new Error(`Use at most ${places} decimal places: "${input}"`);
  return BigInt(m[1] + frac.padEnd(places, "0"));
}

/** Integer division, rounding half up. Both values must be non-negative. */
export const divRound = (n: bigint, d: bigint): bigint => (2n * n + d) / (2n * d);

export function formatINR(paise: bigint): string {
  const sign = paise < 0n ? "-" : "";
  const abs = paise < 0n ? -paise : paise;
  const rupees = (abs / 100n).toString();
  const head = rupees.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  const grouped = head ? `${head},${rupees.slice(-3)}` : rupees;
  return `${sign}₹${grouped}.${(abs % 100n).toString().padStart(2, "0")}`;
}
