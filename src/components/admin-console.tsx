"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";

type Item = { _id: string; status: string; transactionHash?: string; network?: string; amount?: number; applicantId?: string; proposal?: string; jobTitle?: string; packageId?: string; userId?: string; user?: string; createdAt?: Date | string };

async function update(path: string, status: string) {
  const response = await fetch(path, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
  if (!response.ok) throw new Error((await response.json()).error || "Could not update");
}

export function AdminConsole({ payments, applications }: { payments: Item[]; applications: Item[] }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState("");
  const act = async (path: string, status: string) => { setBusy(`${path}:${status}`); try { await update(path, status); setMessage("Updated. Refreshing…"); window.location.reload(); } catch (error) { setBusy(""); setMessage(error instanceof Error ? error.message : "Could not update"); } };
  return <>
    {message && <p className="mt-4 text-sm text-muted">{message}</p>}
    <section className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-soft"><h2 className="font-bold">All deposits and credit disbursement</h2><div className="mt-5 space-y-3">{payments.length ? payments.map((payment) => <div key={payment._id} className="rounded-xl bg-canvas p-4 text-sm"><div className="flex flex-wrap items-center justify-between gap-3"><div><div className="font-bold">{payment.user || payment.userId}</div><div className="mt-1 text-xs text-muted">{payment.packageId} · {payment.network} · ${payment.amount} · {payment.createdAt ? new Date(payment.createdAt).toLocaleString() : ""}</div><div className="mt-1 break-all font-mono text-xs">{payment.transactionHash}</div></div><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${payment.status === "APPROVED" ? "bg-mint text-brand" : payment.status === "REJECTED" ? "bg-red-100 text-red-700" : "bg-amber/20 text-amber"}`}>{payment.status}</span></div>{payment.status === "PENDING" && <div className="mt-3 flex gap-2"><button disabled={Boolean(busy)} onClick={() => act(`/api/admin/payments/${payment._id}`, "APPROVED")} className="flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white disabled:opacity-60">{busy === `/api/admin/payments/${payment._id}:APPROVED` && <LoaderCircle size={14} className="animate-spin"/>}Approve & disburse</button><button disabled={Boolean(busy)} onClick={() => act(`/api/admin/payments/${payment._id}`, "REJECTED")} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs font-bold disabled:opacity-60">{busy === `/api/admin/payments/${payment._id}:REJECTED` && <LoaderCircle size={14} className="animate-spin"/>}Reject</button></div>}</div>) : <p className="text-sm text-muted">No deposits found.</p>}</div></section>
    <section className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-soft"><h2 className="font-bold">Applications and verdicts</h2><div className="mt-5 space-y-3">{applications.length ? applications.map((application) => <div key={application._id} className="rounded-xl bg-canvas p-4 text-sm"><div className="flex flex-wrap items-center justify-between gap-3"><span><b>{application.jobTitle}</b> · {application.applicantId} · {application.status}</span><div className="flex items-center gap-2"><select disabled={Boolean(busy)} value={application.status} onChange={(event) => act(`/api/admin/applications/${application._id}`, event.target.value)} className="rounded-lg border border-line bg-white px-2 py-1 text-xs"><option>PENDING</option><option>SHORTLISTED</option><option>ACCEPTED</option><option>REJECTED</option></select>{busy.startsWith(`/api/admin/applications/${application._id}:`) && <LoaderCircle size={14} className="animate-spin text-brand"/>}</div></div><p className="mt-2 text-muted">{application.proposal}</p></div>) : <p className="text-sm text-muted">No applications received.</p>}</div></section>
  </>;
}
