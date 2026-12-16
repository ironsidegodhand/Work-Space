import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";

import { getCreditPaymentLimiter } from "@/lib/redis";
import { connectDB } from "@/lib/db";
import { Payment, User } from "@/lib/models";
import { sendAdminPaymentNotification, sendPaymentStatusEmail } from "@/lib/email";

const packageAmounts: Record<string, number> = {
  starter: 25,
  momentum: 100,
  explore: 200,
  professional: 250,
  studio: 500,
};

const paymentSchema = z.object({
  packageId: z.enum(["starter", "momentum", "explore", "professional", "studio"]),
  network: z.enum(["BTC", "TRC20", "ERC20", "SOL"]),
  transactionHash: z.string().min(8),
  amount: z.number().positive(),
}).superRefine((payment, context) => {
  if (packageAmounts[payment.packageId] !== payment.amount) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["amount"], message: "Amount does not match the selected plan." });
  }
});

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const limiter = getCreditPaymentLimiter();

  if (limiter) {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const identifier = forwardedFor?.split(",")[0]?.trim() || "unknown-client";
    const { success, reset } = await limiter.limit(identifier);

    if (!success) {
      return NextResponse.json(
        { error: "Too many payment submissions. Try again later." },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil((reset - Date.now()) / 1000)),
          },
        },
      );
    }
  }

  const body = await request.json();
  const parsed = paymentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payment submission", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  if (!(await connectDB())) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  try {
    const payment = await Payment.create({ ...parsed.data, userId, status: "PENDING" });
    const recipient = await User.findOne({ clerkId: userId }, { email: 1, name: 1 }).lean() as { email?: string; name?: string } | null;
    if (recipient?.email) {
      try { await sendPaymentStatusEmail({ to: recipient.email, name: recipient.name || "there", amount: payment.amount, packageId: payment.packageId, status: "PENDING", transactionHash: payment.transactionHash, network: payment.network }); } catch (error) { console.error("Payment pending email failed", error); }
    }
    try { await sendAdminPaymentNotification({ userId, userEmail: recipient?.email, amount: payment.amount, packageId: payment.packageId, network: payment.network, transactionHash: payment.transactionHash }); } catch (error) { console.error("Admin payment notification failed", error); }
    return NextResponse.json({ data: { ...payment.toObject(), message: "Payment submitted for administrator review." } }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "MongoServerError" && (error as { code?: number }).code === 11000) {
      return NextResponse.json({ error: "That transaction has already been submitted." }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not save payment" }, { status: 500 });
  }
}
