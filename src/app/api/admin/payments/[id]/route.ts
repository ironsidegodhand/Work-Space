import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import { CreditLedger, Payment, User } from "@/lib/models";
import { isAdminUserId } from "@/lib/auth";
import { sendPaymentStatusEmail } from "@/lib/email";

const packageCredits: Record<string, number> = { starter: 25, momentum: 100, explore: 100, professional: 275, studio: 600 };

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  await connectDB();
  const admin = await User.findOne({ clerkId: userId }).lean() as unknown as { role?: string } | null;
  if (!admin || !isAdminUserId(userId, admin.role)) return NextResponse.json({ error: "Administrator access required" }, { status: 403 });
  const { id } = await params;
  const body = await request.json();
  if (!["APPROVED", "REJECTED"].includes(body.status)) return NextResponse.json({ error: "Invalid payment status" }, { status: 400 });
  const payment = await Payment.findOneAndUpdate({ _id: id, status: "PENDING" }, { $set: { status: body.status } }, { new: true });
  if (!payment) return NextResponse.json({ error: "Pending payment not found" }, { status: 404 });
  if (body.status === "APPROVED") {
    const credits = packageCredits[payment.packageId] ?? payment.amount;
    await User.updateOne({ clerkId: payment.userId }, { $inc: { credits } });
    await CreditLedger.create({ userId: payment.userId, amount: credits, type: "PURCHASE", referenceId: String(payment._id), note: `${payment.packageId} payment approved` });
    const recipient = await User.findOne({ clerkId: payment.userId }, { email: 1, name: 1 }).lean() as { email?: string; name?: string } | null;
    if (recipient?.email) try { await sendPaymentStatusEmail({ to: recipient.email, name: recipient.name || "there", amount: payment.amount, credits, packageId: payment.packageId, status: "APPROVED", transactionHash: payment.transactionHash, network: payment.network }); } catch (error) { console.error("Payment approval email failed", error); }
  } else {
    const recipient = await User.findOne({ clerkId: payment.userId }, { email: 1, name: 1 }).lean() as { email?: string; name?: string } | null;
    if (recipient?.email) try { await sendPaymentStatusEmail({ to: recipient.email, name: recipient.name || "there", amount: payment.amount, packageId: payment.packageId, status: "REJECTED", transactionHash: payment.transactionHash, network: payment.network }); } catch (error) { console.error("Payment rejection email failed", error); }
  }
  return NextResponse.json({ data: payment });
}
