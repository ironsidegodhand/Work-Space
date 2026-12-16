"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { useUser } from "@clerk/nextjs";
import { useState } from "react";

export function ApplyForm({ jobId }: { jobId: string }) {
  const { isSignedIn } = useUser();
  const [proposal, setProposal] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  if (!isSignedIn) return <Link href={`/sign-in?redirect_url=/jobs/${encodeURIComponent(jobId)}`} className="block w-full rounded-lg bg-brand px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-brandDark">Sign in to apply</Link>;
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setLoading(true); setMessage("");
    const response = await fetch("/api/applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jobId, proposal }) });
    const result = await response.json();
    if (response.ok) { window.location.href = "/dashboard"; return; }
    setMessage(result.error || "Could not submit application."); setLoading(false);
  }
  return <form onSubmit={submit} className="space-y-3"><label className="text-sm font-semibold">Cover letter<textarea required minLength={30} maxLength={5000} value={proposal} onChange={(event) => setProposal(event.target.value)} placeholder="Tell the client why you’re a strong fit…" className="mt-2 min-h-32 w-full rounded-xl border border-line bg-canvas px-3 py-3 text-sm leading-6 outline-none focus:border-brand" /></label>{message && <div className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{message}{message.includes("10 credits") && <Link href={`/pricing?jobId=${encodeURIComponent(jobId)}`} className="ml-1 underline">Get credits</Link>}</div>}<button disabled={loading || proposal.trim().length < 30} className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brandDark disabled:opacity-60">{loading && <LoaderCircle size={16} className="animate-spin"/>}{loading ? "Submitting…" : "Apply · 10 credits"}</button></form>;
}
