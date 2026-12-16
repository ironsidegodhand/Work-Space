import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import { Badge } from "@/components/ui";
import { ApplyForm } from "@/components/apply-form";
import { findJob } from "@/lib/repository";
import { getAuthenticatedUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function JobDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await findJob(id);

  if (!job) {
    return notFound();
  }

  const user = await getAuthenticatedUser();
  return (
    <main className="container py-12">
      <Link
        href="/jobs"
        className="flex items-center gap-2 text-sm font-semibold text-muted hover:text-brand"
      >
        <ArrowLeft size={16} /> Back to all jobs
      </Link>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <article className="rounded-3xl border border-line bg-white p-6 shadow-soft md:p-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Badge>{job.category}</Badge>
              <h1 className="display mt-5 max-w-3xl text-3xl font-bold leading-tight md:text-5xl">
                {job.title}
              </h1>
              <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted">
                <span className="flex items-center gap-2">
                  <MapPin size={16} /> {job.location}
                </span>
                <span className="flex items-center gap-2">
                  <Clock3 size={16} /> {job.posted}
                </span>
                <span className="flex items-center gap-2">
                  <CalendarDays size={16} /> {job.duration}
                </span>
              </div>
            </div>
            <img src={job.image} alt="" className="h-20 w-20 rounded-2xl object-cover" />
          </div>

          <div className="my-9 grid gap-4 border-y border-line py-6 sm:grid-cols-3">
            <div>
              <div className="text-xs uppercase tracking-wider text-muted">Budget</div>
              <div className="mt-1 font-bold">{job.budget}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-muted">Project type</div>
              <div className="mt-1 font-bold">{job.type}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-muted">Experience</div>
              <div className="mt-1 font-bold">{job.experienceLevel}</div>
            </div>
          </div>

          <h2 className="display text-xl font-bold">Project overview</h2>
          <p className="mt-4 leading-8 text-muted">{job.overview || job.description}</p>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {([["What you’ll do", job.responsibilities], ["What you’ll deliver", job.deliverables], ["Client requirements", job.requirements], ["Acceptance criteria", job.acceptanceCriteria]] as Array<[string, string[] | undefined]>).map(([title, items]: [string, string[] | undefined]) => <section key={String(title)}><h2 className="display text-lg font-bold">{title}</h2><ul className="mt-4 space-y-3 text-sm leading-6 text-muted">{(items || []).map((item) => <li key={item} className="flex gap-2"><CheckCircle2 size={16} className="mt-1 shrink-0 text-brand" />{item}</li>)}</ul></section>)}
          </div>

          <h2 className="display mt-10 text-xl font-bold">Skills and expertise</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {job.skills.map((skill) => (
              <Badge key={skill} className="bg-canvas text-muted">
                {skill}
              </Badge>
            ))}
          </div>

          <section className="mt-10 rounded-2xl bg-canvas p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="display text-xl font-bold">Milestone plan</h2><p className="mt-1 text-sm text-muted">{job.paymentStructure}</p></div><Badge>{job.commitment}</Badge></div><div className="mt-6 space-y-3">{(job.milestones || []).map((milestone, index) => <div key={milestone.title} className="flex items-center gap-4 rounded-xl border border-line bg-white p-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-mint text-sm font-bold text-brand">{index + 1}</span><div className="min-w-0 flex-1"><div className="font-bold">{milestone.title}</div><div className="mt-1 text-sm text-muted">{milestone.detail}</div></div><div className="font-bold text-brand">{milestone.amount}</div></div>)}</div></section>
        </article>

        <aside className="space-y-4">
          <div className="sticky top-24 rounded-3xl border border-line bg-white p-6 shadow-soft">
            <ApplyForm jobId={job.id} />
            <p className="mt-3 text-center text-xs leading-5 text-muted">
              Applications use 10 credits. You can review your proposal before submitting.
            </p>

            <div className="my-6 border-t border-line" />
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-mint font-bold text-brand">
                VL
              </div>
              <div>
                <div className="font-bold">{job.company}</div>
                <div className="text-xs text-muted">Verified client · 4.9 rating</div>
              </div>
            </div>

            <div className="mt-5 space-y-3 text-sm text-muted">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-brand" /> Payment method verified
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-brand" /> 3 projects completed
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
