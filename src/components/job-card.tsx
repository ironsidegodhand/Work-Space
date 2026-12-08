import Link from "next/link";
import { ArrowUpRight, Clock3, MapPin } from "lucide-react";
import type { Job } from "@/lib/data";
import { Badge } from "@/components/ui";

export function JobCard({ job }: { job: Job }) {
  return (
    <Link
      href={`/jobs/${job.id}`}
      className="group block rounded-2xl border border-line bg-white p-5 shadow-soft hover:-translate-y-1 hover:border-brand/40"
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <img src={job.image} alt="" className="h-11 w-11 rounded-xl object-cover" />
          <div>
            <div className="text-sm font-bold">{job.company}</div>
            <div className="text-xs text-muted">{job.posted}</div>
          </div>
        </div>
        <ArrowUpRight className="text-muted transition group-hover:text-brand" size={19} />
      </div>

      <h3 className="display min-h-[52px] text-lg font-bold leading-snug">{job.title}</h3>
      <div className="my-4 flex flex-wrap gap-2">
        {job.skills.map((skill) => (
          <Badge key={skill} className="bg-canvas text-muted">
            {skill}
          </Badge>
        ))}
      </div>
      <div className="flex flex-wrap gap-4 border-t border-line pt-4 text-xs text-muted">
        <span className="font-bold text-ink">{job.budget}</span>
        <span className="flex items-center gap-1">
          <Clock3 size={13} /> {job.duration}
        </span>
        <span className="flex items-center gap-1">
          <MapPin size={13} /> {job.location}
        </span>
      </div>
    </Link>
  );
}
