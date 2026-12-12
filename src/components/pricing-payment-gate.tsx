"use client";

import { useState } from "react";
import { Copy, Check, X, CircleCheck, CircleAlert, LoaderCircle } from "lucide-react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";

const BITCOIN_ADDRESS = "bc1qfj5sg34ne0d7us60x3xcv6am2k3hl62k06vw2k";

type Plan = { name: string; price: string; amount: number; credits: string };

export function PricingPaymentGate({ plans, jobId }: { plans: Plan[]; jobId?: string }) {
  const { isSignedIn } = useUser();
  const [selected, setSelected] = useState<Plan | null>(null);
  const [hash, setHash] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setLoading(true); setMessage("");
    const response = await fetch("/api/credits", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ packageId: selected?.name.toLowerCase(), network: "BTC", transactionHash: hash, amount: selected?.amount }) });
    const result = await response.json();
    setMessageType(response.ok ? "success" : "error"); setMessage(response.ok ? "Payment submitted. Credits will be added after verification." : result.error || "Could not submit payment.");
    if (response.ok) setHash(""); setLoading(false);
  }

  function copyAddress() {
    navigator.clipboard.writeText(BITCOIN_ADDRESS); setCopied(true); setTimeout(() => setCopied(false), 1800);
  }

  function closeMessage() {
    setMessage(""); setMessageType("");
    if (jobId) window.location.href = `/jobs/${encodeURIComponent(jobId)}`;
    else setSelected(null);
  }

  return <>
    <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-3">{plans.map((item, index) => <div key={item.name} className={`rounded-3xl border bg-white p-7 ${index === 1 ? "border-brand shadow-soft" : "border-line"}`}><div className="font-bold">{item.name}</div><div className="display mt-6 text-4xl font-bold">{item.price}</div><div className="mt-2 text-sm font-bold text-brand">{item.credits}</div><div className="my-7 space-y-3 border-t border-line pt-6 text-sm text-muted"><div>✓ Never expire</div><div>✓ Use on any application</div><div>✓ Secure payment review</div></div><button onClick={() => { setSelected(item); setMessage(""); }} className={`w-full rounded-lg px-4 py-2.5 text-sm font-semibold ${index === 1 ? "bg-brand text-white" : "border border-line bg-white text-ink"}`}>Choose {item.name}</button></div>)}</div>
    {selected && <div className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4"><div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between"><div><div className="text-xs font-bold uppercase tracking-wider text-brand">BITCOIN PAYMENT</div><h2 className="display mt-2 text-3xl font-bold">{selected.name} · {selected.price}</h2></div><button disabled={loading} onClick={() => setSelected(null)} aria-label="Close payment dialog"><X /></button></div><div className="mt-6 grid gap-5 sm:grid-cols-[180px_1fr] sm:items-center"><img src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=bitcoin%3A${BITCOIN_ADDRESS}`} alt="Bitcoin payment QR code" className="mx-auto h-44 w-44 rounded-xl border border-line"/><div><p className="text-sm text-muted">Send Bitcoin to this address:</p><div className="mt-2 break-all rounded-xl bg-canvas p-3 font-mono text-xs">{BITCOIN_ADDRESS}</div><button disabled={loading} onClick={copyAddress} className="mt-2 flex items-center gap-2 text-sm font-bold text-brand">{copied ? <Check size={15}/> : <Copy size={15}/>} {copied ? "Copied" : "Copy address"}</button></div></div><div className="mt-6 border-t border-line pt-5">{isSignedIn ? <form onSubmit={submit} className="space-y-3"><label className="text-sm font-semibold">Transaction ID after payment<input disabled={loading} value={hash} onChange={(event) => setHash(event.target.value)} minLength={8} required placeholder="Paste your Bitcoin transaction hash" className="mt-2 w-full rounded-xl border border-line px-3 py-3 text-sm outline-none focus:border-brand" /></label><button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-sm font-bold text-white disabled:opacity-60">{loading && <LoaderCircle size={18} className="animate-spin"/>}{loading ? "Submitting..." : "Submit payment for review"}</button></form> : <Link href="/sign-in?redirect_url=/pricing" className="block rounded-xl bg-brand py-3 text-center text-sm font-bold text-white">Sign in to submit payment</Link>}{message && <div className={`relative mt-5 rounded-2xl border p-5 pr-12 ${messageType === "success" ? "border-brand/30 bg-mint/40 text-brand" : "border-red-200 bg-red-50 text-red-700"}`} role="alert"><div className="flex items-start gap-3">{messageType === "success" ? <CircleCheck className="mt-0.5 shrink-0" size={24}/> : <CircleAlert className="mt-0.5 shrink-0" size={24}/>}<div><div className="text-sm font-bold uppercase tracking-wider">{messageType === "success" ? "Payment received" : "Payment not submitted"}</div><p className="mt-1 text-base font-semibold leading-6">{message}</p></div></div><button onClick={closeMessage} aria-label="Close message and return to job" className="absolute right-3 top-3 rounded-full p-1 hover:bg-black/10"><X size={20}/></button></div>}</div></div></div>}
  </>;
}
