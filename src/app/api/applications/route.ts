import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Application, CreditLedger, Job, User } from "@/lib/models";

const schema = z.object({ jobId: z.string().min(1), proposal: z.string().min(30).max(5000) });

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!(await connectDB())) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Write a proposal of at least 30 characters.", details: parsed.error.flatten() }, { status: 400 });
  const jobId = parsed.data.jobId;
  const jobQuery = Types.ObjectId.isValid(jobId)
    ? { $or: [{ externalId: jobId }, { _id: jobId }] }
    : { externalId: jobId };
  const job = await Job.findOne(jobQuery);
  if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });

  const [balance] = await CreditLedger.aggregate([
    { $match: { userId, type: { $in: ["PURCHASE", "APPLICATION", "ADJUSTMENT"] } } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  const realCredits = Math.max(0, balance?.total ?? 0);
  const user = await User.findOneAndUpdate(
    { clerkId: userId },
    { $set: { credits: realCredits } },
    { new: true },
  );
  if (!user || user.credits < 10) return NextResponse.json({ error: "You need 10 credits to apply." }, { status: 402 });
  const chargedUser = await User.findOneAndUpdate({ clerkId: userId, credits: { $gte: 10 } }, { $inc: { credits: -10 } }, { new: true });
  if (!chargedUser) return NextResponse.json({ error: "You need 10 credits to apply." }, { status: 402 });
  try {
    const application = await Application.create({ ...parsed.data, jobId: job._id, applicantId: userId });
    await CreditLedger.create({ userId, amount: -10, type: "APPLICATION", referenceId: String(application._id), note: `Application for ${job.title}` });
    return NextResponse.json({ data: application }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "MongoServerError" && (error as { code?: number }).code === 11000) {
      await User.updateOne({ clerkId: userId }, { $inc: { credits: 10 } });
      return NextResponse.json({ error: "You have already applied to this job." }, { status: 409 });
    }
    await User.updateOne({ clerkId: userId }, { $inc: { credits: 10 } });
    return NextResponse.json({ error: "Could not submit application" }, { status: 500 });
  }
}
