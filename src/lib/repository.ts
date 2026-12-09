import { connectDB } from "@/lib/db";
import { Application, Job, TalentProfile, User } from "@/lib/models";
import type { Job as JobType } from "@/lib/data";

export async function listJobs(): Promise<JobType[]> {
  await connectDB();
  const records = await Job.find({ status: "OPEN" }).sort({ featured: -1, createdAt: -1 }).lean();
  return records.map(toJob);
}

export async function findJob(id: string): Promise<JobType | null> {
  await connectDB();
  const query = id.match(/^[a-f\d]{24}$/i) ? { $or: [{ _id: id }, { externalId: id }] } : { externalId: id };
  const record = await Job.findOne(query).lean();
  return record ? toJob(record) : null;
}

export async function listTalent() {
  await connectDB();
  return TalentProfile.find({ available: true }).sort({ rating: -1, createdAt: -1 }).lean();
}

export async function getMarketplaceSummary() {
  await connectDB();
  const [jobCount, userCount, applicationCount, jobs] = await Promise.all([
    Job.countDocuments({ status: "OPEN" }), User.countDocuments(), Application.countDocuments(), Job.find({ status: "OPEN" }, { category: 1 }).lean(),
  ]);
  const categoryCounts = jobs.reduce<Record<string, number>>((result, job) => {
    result[job.category] = (result[job.category] || 0) + 1;
    return result;
  }, {});
  return { jobCount, userCount, applicationCount, categoryCounts };
}

function toJob(input: unknown): JobType {
  const record = input as Record<string, unknown>;
  return {
    id: String(record.externalId || record._id), title: String(record.title), company: String(record.company), category: String(record.category),
    skills: record.skills as string[], budget: String(record.budget), type: String(record.type), duration: String(record.duration),
    location: String(record.location), image: String(record.image), posted: String(record.posted), featured: Boolean(record.featured), description: String(record.description),
  };
}
