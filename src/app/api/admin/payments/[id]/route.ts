import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import { CreditLedger, Payment, User } from "@/lib/models";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  await connectDB();
  const admin = await User.findOne({ clerkId: userId }).lean() as unknown as { role?: string } | null;
  if (!admin || admin.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required" }, { status: 403 });
  const { id } = await params;
  const body = await request.json();
  if (!["APPROVED", "REJECTED"].includes(body.status)) return NextResponse.json({ error: "Invalid payment status" }, { status: 400 });
  const payment = await Payment.findOneAndUpdate({ _id: id, status: "PENDING" }, { $set: { status: body.status } }, { new: true });
  if (!payment) return NextResponse.json({ error: "Pending payment not found" }, { status: 404 });
  if (body.status === "APPROVED") {
    const credits = payment.amount;
    await User.updateOne({ clerkId: payment.userId }, { $inc: { credits } });
    await CreditLedger.create({ userId: payment.userId, amount: credits, type: "PURCHASE", referenceId: String(payment._id), note: `${payment.packageId} payment approved` });
  }
  return NextResponse.json({ data: payment });
}
