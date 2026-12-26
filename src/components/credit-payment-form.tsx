"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";

const amounts: Record<string, number> = { starter: 25, momentum: 100, professional: 250, studio: 500 };

export function CreditPaymentForm({ packageId, credits }: { packageId: string; credits: string }) {
  const [transactionHash, setTransactionHash] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setLoading(true); setMessage("");
    const response = await fetch("/api/credits", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ packageId, network: "BTC", transactionHash, amount: amounts[packageId] ?? 0 }) });
    const result = await response.json(); setMessage(response.ok ? "Submitted for verification." : result.error || "Could not submit payment.");
    if (response.ok) setTransactionHash(""); setLoading(false);
  }
  return <form onSubmit={submit} className="mt-6 space-y-3"><input value={transactionHash} onChange={(event) => setTransactionHash(event.target.value)} minLength={8} required placeholder="Bitcoin transaction ID" className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none focus:border-brand" /><div className="rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm font-semibold text-muted">Payment network: <span className="text-brand">Bitcoin (BTC)</span></div><button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-2.5 text-sm font-bold text-white disabled:opacity-60">{loading && <LoaderCircle size={16} className="animate-spin"/>}{loading ? "Submitting..." : `Submit ${credits}`}</button>{message && <p className="text-xs text-muted">{message}</p>}</form>;
}
