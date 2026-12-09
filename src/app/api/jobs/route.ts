import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import { Job } from "@/lib/models";
import { listJobs } from "@/lib/repository";

const jobSchema = z.object({
  title: z.string().min(5), company: z.string().min(2), category: z.string().min(2),
  skills: z.array(z.string()).min(1), budget: z.string().min(1), type: z.string().min(1),
  duration: z.string().min(1), location: z.string().min(1), image: z.string().url(),
  description: z.string().min(20),
});

export async function GET() {
  const jobs = await listJobs();
  return NextResponse.json({
    data: jobs,
    meta: { total: jobs.length },
  });
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!(await connectDB())) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });

  const parsed = jobSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid job", details: parsed.error.flatten() }, { status: 400 });

  const job = await Job.create({ ...parsed.data, clientId: userId, posted: "just now" });
  return NextResponse.json({ data: job }, { status: 201 });
}
