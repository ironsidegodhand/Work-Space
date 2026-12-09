import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import { Application, CreditLedger, Job, User } from "@/lib/models";

const schema = z.object({ jobId: z.string().min(1), proposal: z.string().min(30).max(5000) });

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!(await connectDB())) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Write a proposal of at least 30 characters.", details: parsed.error.flatten() }, { status: 400 });
  const job = await Job.findOne({ $or: [{ externalId: parsed.data.jobId }, { _id: parsed.data.jobId }] });
  if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });

  const user = await User.findOne({ clerkId: userId });
  if (!user || user.credits < 8) return NextResponse.json({ error: "You need 8 credits to apply." }, { status: 402 });
  try {
    const application = await Application.create({ ...parsed.data, jobId: job._id, applicantId: userId });
    await User.updateOne({ clerkId: userId }, { $inc: { credits: -8 } });
    await CreditLedger.create({ userId, amount: -8, type: "APPLICATION", referenceId: String(application._id), note: `Application for ${job.title}` });
    return NextResponse.json({ data: application }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "MongoServerError" && (error as { code?: number }).code === 11000) {
      return NextResponse.json({ error: "You have already applied to this job." }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not submit application" }, { status: 500 });
  }
}
