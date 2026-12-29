import { divRound, parseDecimal } from "./money";

export type LineInput = {
  quantity: string; // up to 3 decimals
  rate: string; // rupees per unit, up to 2 decimals
  discountPercent?: string;
  gstPercent: string;
  cessPercent?: string; // ad valorem cess only
  taxInclusive: boolean;
};

export type LineResult = {
  taxable: bigint; cgst: bigint; sgst: bigint; igst: bigint; cess: bigint; total: bigint;
};

const HUNDRED = 10_000n; // 100.00% with 2 decimal places

/** interState is true when the supplier state differs from the place of supply. */
export function calculateLine(line: LineInput, interState: boolean): LineResult {
  const qty = parseDecimal(line.quantity, 3);
  const rate = parseDecimal(line.rate, 2);
  const discount = parseDecimal(line.discountPercent || "0", 2);
  const gst = parseDecimal(line.gstPercent, 2);
  const cessRate = parseDecimal(line.cessPercent || "0", 2);
  if (discount > HUNDRED) throw new Error("Discount cannot exceed 100%");
  if (gst > HUNDRED || cessRate > 10n * HUNDRED) throw new Error("Tax rate is out of range");

  const amount = divRound(qty * rate, 1000n);
  const net = amount - divRound(amount * discount, HUNDRED);

  // For inclusive prices, back out the taxable value first.
  const base = line.taxInclusive ? divRound(net * HUNDRED, HUNDRED + gst + cessRate) : net;
  const half = interState ? 0n : divRound(base * gst, 2n * HUNDRED);
  const igst = interState ? divRound(base * gst, HUNDRED) : 0n;
  const cess = divRound(base * cessRate, HUNDRED);
  const tax = 2n * half + igst + cess;

  // Inclusive: the customer pays exactly the quoted price; any paisa goes to taxable.
  const taxable = line.taxInclusive ? net - tax : base;
  return { taxable, cgst: half, sgst: half, igst, cess, total: taxable + tax };
}

export function calculateInvoice(lines: LineInput[], interState: boolean, roundOffTotal = true) {
  const results = lines.map((l) => calculateLine(l, interState));
  const sum = (k: keyof LineResult) => results.reduce((a, r) => a + r[k], 0n);
  const totals = {
    taxable: sum("taxable"), cgst: sum("cgst"), sgst: sum("sgst"),
    igst: sum("igst"), cess: sum("cess"), total: sum("total"),
  };
  const grandTotal = roundOffTotal ? divRound(totals.total, 100n) * 100n : totals.total;
  return { lines: results, ...totals, roundOff: grandTotal - totals.total, grandTotal };
}
