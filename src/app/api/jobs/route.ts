import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import { Job } from "@/lib/models";
import { toJob } from "@/lib/repository";

const jobSchema = z.object({
  title: z.string().min(5), company: z.string().min(2), category: z.string().min(2),
  skills: z.array(z.string()).min(1), budget: z.string().min(1), type: z.string().min(1),
  duration: z.string().min(1), location: z.string().min(1), image: z.string().url(),
  description: z.string().min(20),
});

const querySchema = z.object({
  q: z.string().trim().max(120).default(""),
  category: z.string().trim().max(100).default(""),
  type: z.string().trim().max(80).default(""),
  experience: z.string().trim().max(100).default(""),
  location: z.string().trim().max(100).default(""),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(24).default(12),
});

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: Request) {
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return NextResponse.json({ error: "Invalid job search parameters." }, { status: 400 });

  const { q, category, type, experience, location, page, pageSize } = parsed.data;
  const filters: Record<string, unknown> = { status: "OPEN" };
  if (category) filters.category = category;
  if (type) filters.type = type;
  if (experience) filters.experienceLevel = experience;
  if (location) filters.location = { $regex: escapeRegex(location), $options: "i" };
  if (q) {
    const searchableFields = ["title", "company", "category", "skills", "description", "overview", "location"];
    filters.$and = q.split(/\s+/).filter(Boolean).map((term) => {
      const expression = { $regex: escapeRegex(term), $options: "i" };
      return { $or: searchableFields.map((field) => ({ [field]: expression })) };
    });
  }

  try {
    await connectDB();
    const [total, records, categories, types, experiences] = await Promise.all([
      Job.countDocuments(filters),
      Job.find(filters).sort({ featured: -1, createdAt: -1, _id: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
      Job.distinct("category", { status: "OPEN" }),
      Job.distinct("type", { status: "OPEN" }),
      Job.distinct("experienceLevel", { status: "OPEN" }),
    ]);
    const pageCount = Math.ceil(total / pageSize);
    return NextResponse.json({
      data: records.map(toJob),
      meta: { total, page, pageSize, pageCount, hasNextPage: page < pageCount, hasPreviousPage: page > 1 },
      filters: {
        categories: categories.filter((value): value is string => typeof value === "string").sort(),
        types: types.filter((value): value is string => typeof value === "string").sort(),
        experiences: experiences.filter((value): value is string => typeof value === "string").sort(),
      },
    });
  } catch (error) {
    console.error("Job search failed", error);
    return NextResponse.json({ error: "Job search is temporarily unavailable." }, { status: 503 });
  }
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
