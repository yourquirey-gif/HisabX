import { useState } from "react";
import { calculateInvoice, type LineInput } from "../gst/calculate";
import { formatINR } from "../gst/money";
import { amountInWords } from "../gst/words";

const blank = (): LineInput & { id: string } => ({
  id: crypto.randomUUID(), quantity: "1", rate: "", discountPercent: "0", gstPercent: "18", taxInclusive: false,
});

const field = "w-full rounded border border-[#b9cbc6] bg-white px-2 py-2 focus:outline-2 focus:outline-[#0f6b57]";

export default function Calculator() {
  const [rows, setRows] = useState(() => [blank()]);
  const [interState, setInterState] = useState(false);
  const [inclusive, setInclusive] = useState(false);

  const update = (id: string, patch: Partial<LineInput>) =>
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  let invoice: ReturnType<typeof calculateInvoice> | null = null;
  let error = "";
  try {
    invoice = calculateInvoice(rows.map((r) => ({ ...r, rate: r.rate || "0", quantity: r.quantity || "0", gstPercent: r.gstPercent || "0", taxInclusive: inclusive })), interState);
  } catch (e) {
    error = (e as Error).message;
  }

  const columns = [["quantity", "Quantity"], ["rate", "Rate (₹)"], ["discountPercent", "Discount %"], ["gstPercent", "GST %"]] as const;

  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-8">
      <h1 className="text-2xl font-bold">HisabX GST calculator</h1>
      <p className="mt-1 text-[#4d655f]">A working preview of the billing engine. Nothing is saved yet.</p>

      <div className="mt-6 flex flex-wrap gap-6">
        <label className="flex items-center gap-2"><input type="checkbox" checked={interState} onChange={(e) => setInterState(e.target.checked)} />Inter-state sale (IGST)</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={inclusive} onChange={(e) => setInclusive(e.target.checked)} />Rates include GST</label>
      </div>

      <div className="mt-4 space-y-3">
        {rows.map((row, i) => (
          <fieldset key={row.id} className="grid grid-cols-2 items-end gap-3 border-b border-[#d3dfdc] pb-3 sm:grid-cols-5">
            <legend className="sr-only">Item {i + 1}</legend>
            {columns.map(([key, label]) => (
              <label key={key} className="text-sm">{label}
                <input className={field} inputMode="decimal" value={row[key]} onChange={(e) => update(row.id, { [key]: e.target.value })} />
              </label>
            ))}
            <button className="py-2 text-left text-[#a3321f] disabled:opacity-40" disabled={rows.length === 1} onClick={() => setRows((r) => r.filter((x) => x.id !== row.id))}>Remove item</button>
          </fieldset>
        ))}
      </div>
      <button className="mt-3 rounded bg-[#0f6b57] px-4 py-2 text-white" onClick={() => setRows((r) => [...r, blank()])}>Add item</button>

      {error && <p role="alert" className="mt-6 text-[#a3321f]">{error}</p>}
      {invoice && (
        <section aria-label="Totals" className="mt-8 ml-auto max-w-sm border-t-2 border-[#14302b] pt-3 tabular-nums">
          {([["Taxable value", invoice.taxable], ...(interState ? [["IGST", invoice.igst]] : [["CGST", invoice.cgst], ["SGST", invoice.sgst]]), ["Round-off", invoice.roundOff]] as [string, bigint][]).map(([k, v]) => (
            <div key={k} className="flex justify-between py-1"><span>{k}</span><span>{formatINR(v)}</span></div>
          ))}
          <div className="flex justify-between py-2 text-xl font-bold"><span>Grand total</span><span>{formatINR(invoice.grandTotal)}</span></div>
          <p className="text-sm text-[#4d655f]">{amountInWords(invoice.grandTotal)}</p>
        </section>
      )}
    </main>
  );
}
