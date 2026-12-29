const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function words(n: bigint): string {
  if (n < 20n) return ONES[Number(n)];
  if (n < 100n) return [TENS[Number(n / 10n)], ONES[Number(n % 10n)]].filter(Boolean).join(" ");
  const steps: [bigint, string][] = [[10_000_000n, "Crore"], [100_000n, "Lakh"], [1000n, "Thousand"], [100n, "Hundred"]];
  for (const [size, name] of steps) {
    if (n >= size) return [words(n / size), name, words(n % size)].filter(Boolean).join(" ");
  }
  return "";
}

export function amountInWords(paise: bigint): string {
  if (paise < 0n) throw new Error("Amount cannot be negative");
  const rupees = paise / 100n;
  const rest = paise % 100n;
  const p = rest ? ` and ${words(rest)} Paise` : "";
  return `Rupees ${words(rupees) || "Zero"}${p} Only`;
}
