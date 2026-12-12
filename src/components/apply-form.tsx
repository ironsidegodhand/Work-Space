"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { LoaderCircle } from "lucide-react";
import { useState } from "react";

export function ApplyForm({ jobId }: { jobId: string }) {
  const { isSignedIn } = useUser();
  const [loading, setLoading] = useState(false);
  if (!isSignedIn) return <Link href="/sign-in" className="block w-full rounded-lg bg-brand px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-brandDark">Sign in to apply</Link>;
  return <button disabled={loading} onClick={() => { setLoading(true); window.location.href = `/pricing?jobId=${encodeURIComponent(jobId)}`; }} className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brandDark disabled:opacity-60">{loading && <LoaderCircle size={16} className="animate-spin"/>}{loading ? "Opening application..." : "Apply to this job"}</button>;
}
