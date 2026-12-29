import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import Auth from "./features/Auth";
import Calculator from "./features/Calculator";
import Companies from "./features/Companies";
import { supabase } from "./supabase";
import { link } from "./ui";

export default function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [page, setPage] = useState<"companies" | "calculator">("companies");

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  // Until Supabase is configured, only the calculator is available.
  if (!supabase) return <Calculator />;
  if (session === undefined) return <p className="p-8">Loading…</p>;
  if (!session) return <Auth db={supabase} />;

  return (
    <>
      <nav className="flex flex-wrap gap-4 border-b border-[#d3dfdc] bg-white px-4 py-3">
        <strong>HisabX</strong>
        <button className={link} onClick={() => setPage("companies")}>Companies</button>
        <button className={link} onClick={() => setPage("calculator")}>GST calculator</button>
        <button className={`${link} ml-auto`} onClick={() => void supabase?.auth.signOut()}>Sign out</button>
      </nav>
      {page === "companies" ? <Companies key={session.user.id} db={supabase} /> : <Calculator />}
    </>
  );
}
