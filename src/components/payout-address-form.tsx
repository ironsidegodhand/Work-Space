"use client";

import { useState } from "react";
import { Check, LoaderCircle, WalletCards } from "lucide-react";

export function PayoutAddressForm({ initialAddress = "" }: { initialAddress?: string }) {
  const [address, setAddress] = useState(initialAddress);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setSaved(false);
    setMessage("");
    try {
      const response = await fetch("/api/profile/payout-address", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ btcPayoutAddress: address }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save your address.");
      setAddress(result.btcPayoutAddress);
      setSaved(true);
      setMessage("Your payout address has been saved.");
      setSubmitted(true);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your address.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) return null;

  return <section id="payout-settings" className="fixed inset-x-0 bottom-0 z-50 border-t border-[#2d4b45] bg-[#172d2a] p-4 text-white shadow-[0_-12px_30px_rgba(10,25,21,.25)] sm:p-5">
    <div className="mx-auto flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-start"><span className="hidden h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-[#8ce6c4] sm:grid"><WalletCards size={18}/></span><div className="min-w-0 flex-1"><h2 className="text-base font-extrabold">Payment details</h2><p className="mt-1 text-xs leading-5 text-white/70">Add the Bitcoin address where you want to receive approved work payments.</p>
    <form onSubmit={save} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
      <label className="min-w-0 flex-1 text-xs font-bold text-white/85">BTC payout address<input value={address} onChange={(event) => setAddress(event.target.value)} disabled={loading} required maxLength={120} placeholder="bc1..." className="mt-2 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-3 font-mono text-sm text-white outline-none placeholder:text-white/40 focus:border-[#8ce6c4]" /></label>
      <button disabled={loading} className="inline-flex h-[46px] items-center justify-center gap-2 rounded-xl bg-[#27b992] px-5 text-sm font-bold text-[#10231f] hover:bg-[#8ce6c4] disabled:opacity-60">{loading ? <LoaderCircle size={16} className="animate-spin"/> : saved ? <Check size={16}/> : null}{loading ? "Saving..." : saved ? "Saved" : "Save address"}</button>
    </form>
    {message && <p className={`mt-3 text-xs font-semibold ${saved ? "text-[#8ce6c4]" : "text-red-300"}`} role="status">{message}</p>}
    <p className="mt-3 text-[11px] leading-5 text-white/50">Double-check the address before saving. Payments sent to an incorrect address may not be recoverable.</p></div></div>
  </section>;
}
