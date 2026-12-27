import { connectDB } from "@/lib/db";
import { Application, Job, TalentProfile, User } from "@/lib/models";
import { jobs as demoJobs, type Job as JobType } from "@/lib/data";

export async function listJobs(): Promise<JobType[]> {
  try {
    await connectDB();
    const records = await Job.find({ status: "OPEN" }).sort({ featured: -1, createdAt: -1 }).lean();
    return records.length ? records.map(toJob) : demoJobs;
  } catch { return demoJobs; }
}

export async function findJob(id: string): Promise<JobType | null> {
  try {
    await connectDB();
    const query = id.match(/^[a-f\d]{24}$/i) ? { $or: [{ _id: id }, { externalId: id }] } : { externalId: id };
    const record = await Job.findOne(query).lean();
    return record ? toJob(record) : demoJobs.find((job) => job.id === id) || null;
  } catch { return demoJobs.find((job) => job.id === id) || null; }
}

export async function listTalent() {
  await connectDB();
  return TalentProfile.find({ available: true }).sort({ rating: -1, createdAt: -1 }).lean();
}

export async function getMarketplaceSummary() {
  try { await connectDB(); } catch {
    const categoryCounts = demoJobs.reduce<Record<string, number>>((result, job) => { result[job.category] = (result[job.category] || 0) + 1; return result; }, {});
    return { jobCount: demoJobs.length, userCount: 24000, applicationCount: 8600, categoryCounts };
  }
  const [jobCount, userCount, applicationCount, jobs] = await Promise.all([
    Job.countDocuments({ status: "OPEN" }), User.countDocuments(), Application.countDocuments(), Job.find({ status: "OPEN" }, { category: 1 }).lean(),
  ]);
  const categoryCounts = jobs.reduce<Record<string, number>>((result, job) => {
    result[job.category] = (result[job.category] || 0) + 1;
    return result;
  }, {});
  return { jobCount, userCount, applicationCount, categoryCounts };
}

export function toJob(input: unknown): JobType {
  const record = input as Record<string, unknown>;
  return {
    id: String(record.externalId || record._id), title: String(record.title), company: String(record.company), category: String(record.category),
    skills: record.skills as string[], budget: String(record.budget), type: String(record.type), duration: String(record.duration),
    location: String(record.location), image: String(record.image), posted: String(record.posted), featured: Boolean(record.featured), description: String(record.description),
    overview: String(record.overview || record.description), requirements: (record.requirements as string[]) || [], responsibilities: (record.responsibilities as string[]) || [], deliverables: (record.deliverables as string[]) || [], acceptanceCriteria: (record.acceptanceCriteria as string[]) || [], experienceLevel: String(record.experienceLevel || "Intermediate to expert"), commitment: String(record.commitment || "Flexible, deliverable-based schedule"), paymentStructure: String(record.paymentStructure || "Milestone-based payments"), milestones: (record.milestones as JobType["milestones"]) || [],
  };
}
