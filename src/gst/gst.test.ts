import { describe, expect, it } from "vitest";
import { calculateInvoice, calculateLine } from "./calculate";
import { formatINR, parseDecimal } from "./money";
import { amountInWords } from "./words";
import { isValidGstin } from "./gstin";

const line = { quantity: "1", rate: "1000", gstPercent: "18", taxInclusive: false };

describe("GST calculation", () => {
  it("splits intra-state tax into CGST and SGST", () => {
    expect(calculateLine(line, false)).toMatchObject({ taxable: 100000n, cgst: 9000n, sgst: 9000n, igst: 0n, total: 118000n });
  });
  it("uses IGST for inter-state", () => {
    expect(calculateLine(line, true)).toMatchObject({ cgst: 0n, sgst: 0n, igst: 18000n });
  });
  it("backs tax out of inclusive prices", () => {
    expect(calculateLine({ ...line, rate: "1180", taxInclusive: true }, false)).toMatchObject({ taxable: 100000n, total: 118000n });
  });
  it("keeps inclusive total exact and CGST equal to SGST", () => {
    for (let p = 1; p <= 3000; p++) {
      const r = calculateLine({ ...line, rate: (p / 100).toFixed(2), taxInclusive: true }, false);
      expect(r.total).toBe(BigInt(p));
      expect(r.cgst).toBe(r.sgst);
    }
  });
  it("applies discount before tax, with fractional quantity", () => {
    expect(calculateLine({ ...line, quantity: "2.5", rate: "99.99", discountPercent: "10", gstPercent: "5" }, true))
      .toMatchObject({ taxable: 22498n, igst: 1125n, total: 23623n });
  });
  it("adds cess", () => {
    expect(calculateLine({ ...line, cessPercent: "12" }, true)).toMatchObject({ cess: 12000n, total: 130000n });
  });
  it("totals mixed rates and rounds off", () => {
    const inv = calculateInvoice([line, { ...line, rate: "10.40", gstPercent: "5" }], false);
    expect(inv).toMatchObject({ total: 119092n, roundOff: 8n, grandTotal: 119100n });
  });
  it("rejects bad input", () => {
    expect(() => parseDecimal("-1", 2)).toThrow();
    expect(() => parseDecimal("1.234", 2)).toThrow();
    expect(() => calculateLine({ ...line, discountPercent: "101" }, false)).toThrow();
  });
});

describe("helpers", () => {
  it("formats in Indian grouping", () => {
    expect(formatINR(1234567890n)).toBe("₹1,23,45,678.90");
    expect(formatINR(-8n)).toBe("-₹0.08");
  });
  it("writes amounts in words", () => {
    expect(amountInWords(12345605n)).toBe("Rupees One Lakh Twenty Three Thousand Four Hundred Fifty Six and Five Paise Only");
    expect(amountInWords(0n)).toBe("Rupees Zero Only");
  });
  it("checks the GSTIN check digit", () => {
    expect(isValidGstin("27AAPFU0939F1ZV")).toBe(true);
    expect(isValidGstin("27AAPFU0939F1ZA")).toBe(false);
  });
});
