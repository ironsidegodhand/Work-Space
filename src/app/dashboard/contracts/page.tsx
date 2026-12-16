import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock3 } from "lucide-react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import { listJobs } from "@/lib/repository";
import { Badge } from "@/components/ui";

export default async function ContractsPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/sign-in?redirect_url=/dashboard/contracts");
  const jobs = await listJobs();
  return <main className="container py-10"><div className="flex items-end justify-between"><div><Badge>CONTRACT WORKSPACE</Badge><h1 className="display mt-4 text-4xl font-bold">Contracts & milestones.</h1><p className="mt-2 text-muted">Review scope, submissions, approvals, and payment progress in one place.</p></div><Link href="/dashboard" className="text-sm font-bold text-brand">Back to workspace</Link></div><div className="mt-10 space-y-5">{jobs.slice(0, 3).map((job, index) => <article key={job.id} className="rounded-2xl border border-line bg-white p-6 shadow-soft"><div className="flex flex-wrap items-start justify-between gap-4"><div><div className="text-xs font-bold uppercase tracking-wider text-brand">{index === 0 ? "Active contract" : "Milestone project"}</div><h2 className="display mt-2 text-2xl font-bold">{job.title}</h2><p className="mt-1 text-sm text-muted">{job.company} · {job.type} · {job.budget}</p></div><span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-brand">In progress</span></div><div className="mt-6 grid gap-3 md:grid-cols-3">{(job.milestones || []).map((milestone, milestoneIndex) => <div key={milestone.title} className="rounded-xl bg-canvas p-4"><div className="flex items-center justify-between text-xs"><span className="font-bold text-muted">0{milestoneIndex + 1}</span><CheckCircle2 size={15} className={milestoneIndex === 0 ? "text-brand" : "text-muted"}/></div><div className="mt-4 text-sm font-bold">{milestone.title}</div><div className="mt-1 text-xs text-muted">{milestone.amount} · {milestone.detail}</div></div>)}</div><div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-sm"><span className="flex items-center gap-2 text-muted"><Clock3 size={15}/> Next submission in 3 days</span><Link href={`/jobs/${job.id}`} className="flex items-center gap-1 font-bold text-brand">Open workspace <ArrowUpRight size={15}/></Link></div></article>)}</div></main>;
}
