"use client";

import { useState } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";

export function ApplyForm({ jobId }: { jobId: string }) {
  const { isSignedIn } = useUser();
  const [proposal, setProposal] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  if (!isSignedIn) return <Link href="/sign-in" className="block w-full rounded-lg bg-brand px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-brandDark">Sign in to apply</Link>;
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setLoading(true); setMessage("");
    const response = await fetch("/api/applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jobId, proposal }) });
    const result = await response.json();
    if (response.status === 402) { window.location.href = `/pricing?jobId=${encodeURIComponent(jobId)}`; return; }
    setMessage(response.ok ? "Application submitted." : result.error || "Something went wrong.");
    if (response.ok) setProposal(""); setLoading(false);
  }
  return <form onSubmit={submit}><textarea value={proposal} onChange={(event) => setProposal(event.target.value)} minLength={30} required placeholder="Tell the client why you are a strong fit..." className="mb-3 min-h-32 w-full rounded-xl border border-line p-3 text-sm outline-none focus:border-brand" /><button disabled={loading} className="w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{loading ? "Submitting..." : "Apply to this job"}</button>{message && <p className="mt-3 text-center text-xs text-muted">{message}</p>}</form>;
}
