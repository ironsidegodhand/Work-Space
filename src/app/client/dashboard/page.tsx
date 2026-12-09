import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, Plus, Users, type LucideIcon } from "lucide-react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Application, Job } from "@/lib/models";
import { Button, SectionTitle } from "@/components/ui";

export default async function ClientDashboardPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/sign-in?redirect_url=/client/dashboard");
  await connectDB();
  const clientJobs = await Job.find({ clientId: user.clerkId, status: "OPEN" }).sort({ createdAt: -1 }).lean();
  const applicants = clientJobs.length ? await Application.countDocuments({ jobId: { $in: clientJobs.map((job) => job._id) } }) : 0;
  const stats: Array<[string, number, LucideIcon]> = [["Active jobs", clientJobs.length, BriefcaseBusiness], ["Applicants", applicants, Users], ["Active projects", 0, ArrowUpRight]];
  return <main className="container py-10"><div className="flex items-end justify-between gap-4"><div><div className="text-sm font-semibold text-brand">CLIENT WORKSPACE</div><h1 className="display mt-3 text-4xl font-bold">Build your next team.</h1><p className="mt-2 text-muted">Find the people who make ambitious work possible.</p></div><Link href="/client/jobs/create"><Button><Plus className="mr-2 inline" size={16}/> Post a job</Button></Link></div><div className="mt-10 grid gap-4 sm:grid-cols-3">{stats.map(([label, value, Icon]) => <div key={label} className="rounded-2xl border border-line bg-white p-5 shadow-soft"><Icon className="text-brand" size={20}/><div className="display mt-5 text-3xl font-bold">{value}</div><div className="mt-1 text-sm text-muted">{label}</div></div>)}</div><div className="mt-12"><SectionTitle eyebrow="YOUR JOBS" title="Keep the right work moving."/><div className="mt-6 space-y-4">{clientJobs.length ? clientJobs.map((job) => <div key={String(job._id)} className="rounded-2xl border border-line bg-white p-6 shadow-soft"><div className="flex items-center justify-between border-b border-line pb-4 text-sm font-bold"><span>{job.title}</span><span className="rounded-full bg-mint px-3 py-1 text-xs text-brand">{String(applicants)} applicants</span></div><div className="flex items-center justify-between py-5 text-sm text-muted"><span>Posted {job.posted} · {job.category}</span><Link href={`/jobs/${job.externalId || job._id}`} className="font-bold text-brand">View job <ArrowUpRight className="ml-1 inline" size={15}/></Link></div></div>) : <div className="rounded-2xl border border-line bg-white p-6 text-sm text-muted">You have not posted any jobs yet.</div>}</div></div></main>;
}
