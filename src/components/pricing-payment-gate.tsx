"use client";

import { useState } from "react";
import { Check, CircleAlert, CircleCheck, Copy, LoaderCircle, X } from "lucide-react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";

const BITCOIN_ADDRESS = "bc1qfj5sg34ne0d7us60x3xcv6am2k3hl62k06vw2k";

type Plan = { name: string; packageId: string; price: string; amount: number; credits: string };
type ActivationStatus = "NONE" | "PENDING" | "APPROVED";

export function PricingPaymentGate({ plans, jobId, activationStatus = "NONE" }: { plans: Plan[]; jobId?: string; activationStatus?: ActivationStatus }) {
  const { isSignedIn } = useUser();
  const [selected, setSelected] = useState<Plan | null>(null);
  const [hash, setHash] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const response = await fetch("/api/credits", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ packageId: selected?.packageId, network: "BTC", transactionHash: hash, amount: selected?.amount }) });
    const result = await response.json();
    setMessageType(response.ok ? "success" : "error");
    setMessage(response.ok ? "Payment submitted. Credits will be added after verification." : result.error || "Could not submit payment.");
    if (response.ok) setHash("");
    setLoading(false);
  }

  function copyAddress() {
    navigator.clipboard.writeText(BITCOIN_ADDRESS);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function openSubmission() {
    setSelected(plans[0]);
    setMessage("");
  }

  function closeMessage() {
    setMessage("");
    setMessageType("");
    if (jobId) window.location.href = `/jobs/${encodeURIComponent(jobId)}`;
    else setSelected(null);
  }

  return <>
    <div className="mx-auto mt-12 max-w-3xl">
      {activationStatus === "APPROVED" ? <div className="rounded-3xl border border-brand/30 bg-mint p-8 text-center shadow-soft"><CircleCheck className="mx-auto text-brand" size={42}/><h2 className="display mt-5 text-3xl font-bold">Your account is fully activated.</h2><p className="mx-auto mt-3 max-w-xl leading-7 text-muted">Your $200 activation payment has been approved. You can now access the full workspace, participate in eligible testnet tasks, and submit completed work for payment review.</p><Link href="/dashboard" className="mt-7 inline-block rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white">Open your workspace</Link></div> : <div className="rounded-3xl border border-brand/40 bg-white p-6 shadow-soft md:p-9">
        <div className="mb-6 rounded-2xl border border-amber/30 bg-amber/10 p-4 text-sm font-semibold leading-6 text-amber">Your account is not activated yet. Pay $200 in BTC to unlock the complete freelance workspace, then submit your transaction ID for verification.</div>
        <div className="grid gap-8 md:grid-cols-[1fr_280px]">
          <div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-brand">FULL ACCOUNT ACTIVATION</div><h2 className="display mt-4 text-4xl font-bold">{plans[0].name}</h2><p className="mt-3 max-w-xl leading-7 text-muted">A one-time $200 activation gives you access to the complete freelance workspace, eligible testnet participation, task submissions, messaging, and payment review.</p><div className="mt-6 grid gap-3 text-sm text-muted sm:grid-cols-2"><div>✓ Full workspace access</div><div>✓ Eligible testnet tasks</div><div>✓ Submit completed work</div><div>✓ Eligible for rewards up to $2,500 weekly*</div></div><p className="mt-6 text-xs leading-5 text-muted">*Weekly rewards depend on completed tasks, review, eligibility, and the applicable program rules. Activation does not guarantee earnings.</p></div>
          <div className="flex flex-col rounded-2xl bg-canvas p-5"><div className="text-sm font-bold">Activate once</div><div className="display mt-3 text-5xl font-bold">$200</div><div className="mt-1 text-sm font-semibold text-brand">Bitcoin payment</div>{activationStatus === "PENDING" ? <div className="mt-auto rounded-xl border border-amber/30 bg-amber/10 p-3 text-sm font-semibold text-amber">Your activation payment is pending admin review.</div> : <button onClick={openSubmission} className="mt-auto rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white hover:bg-brandDark">I’ve paid — submit payment</button>}</div>
        </div>
        <div className="mt-8 border-t border-line pt-8"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="text-xs font-bold uppercase tracking-[.16em] text-brand">PAYMENT DETAILS</div><h3 className="display mt-2 text-2xl font-bold">Scan or copy the BTC address</h3><p className="mt-1 text-sm text-muted">Send exactly $200 in BTC, then submit your transaction ID for admin verification.</p></div><span className="rounded-full bg-amber/10 px-3 py-1 text-xs font-bold text-amber">{activationStatus === "PENDING" ? "Payment pending review" : "Not activated"}</span></div><div className="mt-6 grid gap-6 sm:grid-cols-[180px_1fr] sm:items-center"><img src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=bitcoin%3A${BITCOIN_ADDRESS}`} alt="Bitcoin payment QR code" className="mx-auto h-44 w-44 rounded-xl border border-line bg-white p-2"/><div><p className="text-sm font-semibold">BTC wallet address</p><div className="mt-2 break-all rounded-xl border border-line bg-canvas p-3 font-mono text-xs leading-5">{BITCOIN_ADDRESS}</div><button onClick={copyAddress} className="mt-3 flex items-center gap-2 text-sm font-bold text-brand hover:text-brandDark">{copied ? <Check size={15}/> : <Copy size={15}/>} {copied ? "Address copied" : "Copy BTC address"}</button><p className="mt-4 text-xs leading-5 text-muted">Only send Bitcoin to this address. Your account is activated after the payment is received and approved.</p></div></div></div>
      </div>}
    </div>
    {selected && <div className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4"><div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between"><div><div className="text-xs font-bold uppercase tracking-wider text-brand">BITCOIN PAYMENT</div><h2 className="display mt-2 text-3xl font-bold">{selected.name} · {selected.price}</h2></div><button disabled={loading} onClick={() => setSelected(null)} aria-label="Close payment dialog"><X /></button></div><div className="mt-6 grid gap-5 sm:grid-cols-[180px_1fr] sm:items-center"><img src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=bitcoin%3A${BITCOIN_ADDRESS}`} alt="Bitcoin payment QR code" className="mx-auto h-44 w-44 rounded-xl border border-line"/><div><p className="text-sm text-muted">Send Bitcoin to this address:</p><div className="mt-2 break-all rounded-xl bg-canvas p-3 font-mono text-xs">{BITCOIN_ADDRESS}</div><button disabled={loading} onClick={copyAddress} className="mt-2 flex items-center gap-2 text-sm font-bold text-brand">{copied ? <Check size={15}/> : <Copy size={15}/>} {copied ? "Copied" : "Copy address"}</button></div></div><div className="mt-6 border-t border-line pt-5">{isSignedIn ? <form onSubmit={submit} className="space-y-3"><label className="text-sm font-semibold">Transaction ID after payment<input disabled={loading} value={hash} onChange={(event) => setHash(event.target.value)} minLength={8} required placeholder="Paste your Bitcoin transaction hash" className="mt-2 w-full rounded-xl border border-line px-3 py-3 text-sm outline-none focus:border-brand" /></label><button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-sm font-bold text-white disabled:opacity-60">{loading && <LoaderCircle size={18} className="animate-spin"/>}{loading ? "Submitting..." : "Submit payment for review"}</button></form> : <Link href="/sign-in?redirect_url=/pricing" className="block rounded-xl bg-brand py-3 text-center text-sm font-bold text-white">Sign in to submit payment</Link>}{message && <div className={`relative mt-5 rounded-2xl border p-5 pr-12 ${messageType === "success" ? "border-brand/30 bg-mint/40 text-brand" : "border-red-200 bg-red-50 text-red-700"}`} role="alert"><div className="flex items-start gap-3">{messageType === "success" ? <CircleCheck className="mt-0.5 shrink-0" size={24}/> : <CircleAlert className="mt-0.5 shrink-0" size={24}/>}<div><div className="text-sm font-bold uppercase tracking-wider">{messageType === "success" ? "Payment received" : "Payment not submitted"}</div><p className="mt-1 text-base font-semibold leading-6">{message}</p></div></div><button onClick={closeMessage} aria-label="Close message and return to job" className="absolute right-3 top-3 rounded-full p-1 hover:bg-black/10"><X size={20}/></button></div>}</div></div></div>}
  </>;
}
