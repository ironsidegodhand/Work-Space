import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, Plus, Users } from "lucide-react";

import { Button, SectionTitle } from "@/components/ui";

const clientStats = [
  ["Active jobs", "4", BriefcaseBusiness],
  ["Applicants", "38", Users],
  ["Active projects", "2", ArrowUpRight],
] as const;

export default function ClientDashboardPage() {
  return (
    <main className="container py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-brand">CLIENT WORKSPACE</div>
          <h1 className="display mt-3 text-4xl font-bold">Build your next team.</h1>
          <p className="mt-2 text-muted">
            Find the people who make ambitious work possible.
          </p>
        </div>
        <Link href="/client/jobs/create">
          <Button>
            <Plus className="mr-2 inline" size={16} /> Post a job
          </Button>
        </Link>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {clientStats.map(([label, value, Icon]) => (
          <div
            key={label}
            className="rounded-2xl border border-line bg-white p-5 shadow-soft"
          >
            <Icon className="text-brand" size={20} />
            <div className="display mt-5 text-3xl font-bold">{value}</div>
            <div className="mt-1 text-sm text-muted">{label}</div>
          </div>
        ))}
      </div>

      <div className="mt-12">
        <SectionTitle eyebrow="YOUR JOBS" title="Keep the right work moving." />
        <div className="mt-6 rounded-2xl border border-line bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between border-b border-line pb-4 text-sm font-bold">
            <span>Senior Product Designer for a climate fintech app</span>
            <span className="rounded-full bg-mint px-3 py-1 text-xs text-brand">
              8 applicants
            </span>
          </div>
          <div className="flex items-center justify-between py-5 text-sm text-muted">
            <span>Posted 2 days ago · UI/UX Design</span>
            <Link href="/jobs/j1" className="font-bold text-brand">
              View job <ArrowUpRight className="ml-1 inline" size={15} />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
