import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import { Application, User } from "@/lib/models";
import { isAdminUserId } from "@/lib/auth";

const statuses = ["PENDING", "SHORTLISTED", "REJECTED", "ACCEPTED"] as const;

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  await connectDB();
  const admin = await User.findOne({ clerkId: userId }).lean() as { role?: string } | null;
  if (!isAdminUserId(userId, admin?.role)) return NextResponse.json({ error: "Administrator access required" }, { status: 403 });
  const body = await request.json();
  if (!statuses.includes(body.status)) return NextResponse.json({ error: "Invalid application status" }, { status: 400 });
  const { id } = await params;
  const application = await Application.findByIdAndUpdate(id, { status: body.status }, { new: true });
  if (!application) return NextResponse.json({ error: "Application not found" }, { status: 404 });
  return NextResponse.json({ data: application });
}
