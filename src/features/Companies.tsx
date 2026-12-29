import { useEffect, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isValidGstin } from "../gst/gstin";
import { button, field } from "../ui";
import { STATES } from "./states";

type Company = { id: string; name: string; gstin: string | null; state_code: string; address: string };
const empty = { name: "", gstin: "", state: "", address: "" };

export default function Companies({ db }: { db: SupabaseClient }) {
  const [list, setList] = useState<Company[] | null>(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data, error } = await db.from("companies").select("id,name,gstin,state_code,address").order("created_at");
    if (error) setError(error.message);
    else setList(data);
  }
  useEffect(() => { void load(); }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const gstin = form.gstin.trim().toUpperCase();
    if (gstin && !isValidGstin(gstin)) return setError("This GSTIN is not valid. Check it and try again.");
    if (gstin && !gstin.startsWith(form.state)) return setError("GSTIN and state do not match.");
    setBusy(true);
    setError("");
    const { error } = await db.rpc("create_company", { p_name: form.name, p_state_code: form.state, p_gstin: gstin, p_address: form.address });
    if (error) setError(error.message);
    else { setForm(empty); await load(); }
    setBusy(false);
  }

  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-8">
      <h1 className="text-2xl font-bold">Your companies</h1>
      {list === null && !error && <p className="mt-3">Loading companies…</p>}
      {list?.length === 0 && <p className="mt-3">No company yet. Add your first one below.</p>}
      <ul className="mt-3 divide-y divide-[#d3dfdc]">
        {list?.map((c) => (
          <li key={c.id} className="py-3">
            <strong>{c.name}</strong>
            <div className="text-sm text-[#4d655f]">{STATES.find(([k]) => k === c.state_code)?.[1]}. {c.gstin ? `GSTIN ${c.gstin}` : "No GSTIN"}</div>
          </li>
        ))}
      </ul>
      <form onSubmit={submit} className="mt-8 grid gap-4 sm:grid-cols-2">
        <h2 className="text-lg font-bold sm:col-span-2">Add a company</h2>
        <label>Business name<input className={field} required maxLength={200} value={form.name} onChange={set("name")} /></label>
        <label>State
          <select className={field} required value={form.state} onChange={set("state")}>
            <option value="">Select state</option>
            {STATES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
          </select>
        </label>
        <label>GSTIN (optional)<input className={field} maxLength={15} value={form.gstin} onChange={set("gstin")} /></label>
        <label>Address<input className={field} maxLength={500} value={form.address} onChange={set("address")} /></label>
        {error && <p role="alert" className="text-[#a3321f] sm:col-span-2">{error}</p>}
        <button className={`${button} sm:col-span-2 sm:justify-self-start`} disabled={busy}>Save company</button>
      </form>
    </div>
  );
}
