import { connectDB } from "@/lib/db";
import { Job } from "@/lib/models";
import { jobs as demoJobs, type Job as JobType } from "@/lib/data";

export async function listJobs(): Promise<JobType[]> {
  if (!(await connectDB())) return demoJobs;
  const records = await Job.find({ status: "OPEN" }).sort({ featured: -1, createdAt: -1 }).lean();
  return records.length ? records.map(toJob) : demoJobs;
}

export async function findJob(id: string): Promise<JobType | null> {
  if (!(await connectDB())) return demoJobs.find((job) => job.id === id) ?? null;
  const query = id.match(/^[a-f\d]{24}$/i) ? { $or: [{ _id: id }, { externalId: id }] } : { externalId: id };
  const record = await Job.findOne(query).lean();
  return record ? toJob(record) : demoJobs.find((job) => job.id === id) ?? null;
}

function toJob(input: unknown): JobType {
  const record = input as Record<string, unknown>;
  return {
    id: String(record.externalId || record._id),
    title: String(record.title), company: String(record.company), category: String(record.category),
    skills: record.skills as string[], budget: String(record.budget), type: String(record.type),
    duration: String(record.duration), location: String(record.location), image: String(record.image),
    posted: String(record.posted), featured: Boolean(record.featured), description: String(record.description),
  };
}
