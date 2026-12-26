"use client";

import { useState } from "react";
import { Check, LoaderCircle, WalletCards } from "lucide-react";

export function PayoutAddressForm({ initialAddress = "" }: { initialAddress?: string }) {
  const [address, setAddress] = useState(initialAddress);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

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
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your address.");
    } finally {
      setLoading(false);
    }
  }

  return <section id="payout-settings" className="mt-7 rounded-2xl border border-[#e5e9e8] bg-white p-5 shadow-[0_3px_12px_rgba(24,55,48,.035)]">
    <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eff9f5] text-[#168c72]"><WalletCards size={18}/></span><div><h2 className="text-base font-extrabold">Payment details</h2><p className="mt-1 text-xs leading-5 text-[#8b9693]">Add the Bitcoin address where you want to receive approved work payments.</p></div></div>
    <form onSubmit={save} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
      <label className="min-w-0 flex-1 text-xs font-bold text-[#586663]">BTC payout address<input value={address} onChange={(event) => setAddress(event.target.value)} disabled={loading} required maxLength={120} placeholder="bc1..." className="mt-2 w-full rounded-xl border border-[#e1e7e5] bg-transparent px-3 py-3 font-mono text-sm outline-none focus:border-[#27b992]" /></label>
      <button disabled={loading} className="inline-flex h-[46px] items-center justify-center gap-2 rounded-xl bg-[#2379e8] px-5 text-sm font-bold text-white hover:bg-[#1768d5] disabled:opacity-60">{loading ? <LoaderCircle size={16} className="animate-spin"/> : saved ? <Check size={16}/> : null}{loading ? "Saving..." : saved ? "Saved" : "Save address"}</button>
    </form>
    {message && <p className={`mt-3 text-xs font-semibold ${saved ? "text-[#168c72]" : "text-red-600"}`} role="status">{message}</p>}
    <p className="mt-3 text-[11px] leading-5 text-[#8b9693]">Double-check the address before saving. Payments sent to an incorrect address may not be recoverable.</p>
  </section>;
}
