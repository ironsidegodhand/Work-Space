"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";

export function ApplyForm({ jobId }: { jobId: string }) {
  const { isSignedIn } = useUser();
  if (!isSignedIn) return <Link href="/sign-in" className="block w-full rounded-lg bg-brand px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-brandDark">Sign in to apply</Link>;
  return <button onClick={() => { window.location.href = `/pricing?jobId=${encodeURIComponent(jobId)}`; }} className="w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brandDark">Apply to this job</button>;
}
