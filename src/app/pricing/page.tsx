import { Badge } from "@/components/ui";
import { PricingPaymentGate } from "@/components/pricing-payment-gate";
import { getAuthenticatedUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Payment } from "@/lib/models";
import { redirect } from "next/navigation";

const activationPlan = { name: "Full account activation", packageId: "explore", price: "$200", amount: 200, credits: "Full platform access" };

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ jobId?: string }> }) {
  const { jobId } = await searchParams;
  const user = await getAuthenticatedUser().catch(() => null);
  if (user?.credits) redirect("/dashboard");
  let activationStatus: "NONE" | "PENDING" | "APPROVED" = "NONE";
  if (user) {
    await connectDB();
    const payment = await Payment.findOne({ userId: user.clerkId, packageId: "explore", amount: 200 }).sort({ createdAt: -1 }).lean() as { status?: string } | null;
    if (payment?.status === "APPROVED") activationStatus = "APPROVED";
    else if (payment?.status === "PENDING") activationStatus = "PENDING";
  }
  return <main className="container py-16"><div className="mx-auto max-w-3xl text-center"><Badge>ACCOUNT ACTIVATION REQUIRED</Badge><h1 className="display mt-5 text-5xl font-bold">Activate your account to unlock the full workspace.</h1><p className="mt-4 text-lg leading-8 text-muted">Pay the one-time $200 activation fee in BTC to unlock the complete freelance workspace, begin eligible testnet tasks, and submit work for payment review.</p><p className="mt-3 text-sm font-semibold text-brand">Pay $200 in Bitcoin · Admin verification required</p></div><PricingPaymentGate plans={[activationPlan]} jobId={jobId} activationStatus={activationStatus}/></main>;
}
