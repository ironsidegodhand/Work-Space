import Link from "next/link";
import { Sparkles } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Payment } from "@/lib/models";

async function hasApprovedActivation() {
  const user = await getAuthenticatedUser().catch(() => null);
  if (!user || !(await connectDB())) return false;
  const payment = await Payment.exists({ userId: user.clerkId, packageId: "explore", amount: 200, status: "APPROVED" });
  return Boolean(payment);
}

export async function ActivationPaymentBanner() {
  const user = await getAuthenticatedUser().catch(() => null);
  if (user?.credits) return null;
  const approved = await hasApprovedActivation();

  if (approved) return <aside className="border-b border-brand/30 bg-[#173d35] text-white" aria-label="Approved user participation information">
    <div className="container py-4 sm:py-5">
      <div className="flex items-start gap-3"><div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand/20 text-brand"><Sparkles size={18}/></div><div className="min-w-0"><p className="text-sm font-bold">Welcome to the platform participation period</p><p className="mt-2 text-sm leading-6 text-white/85">Your role is to become familiar with the platform, explore its features, test its functionality, and gain practical experience using the available tools.</p><p className="mt-2 text-sm leading-6 text-white/85">Please use the platform regularly, interact with its features, and share feedback, observations, recommendations, and any issues with our team through chat. Your engagement and performance will be evaluated throughout this period.</p><p className="mt-2 text-sm font-semibold leading-6 text-white">Weekly participation payment: $2,050.</p><Link href="/dashboard/chat" className="mt-3 inline-flex text-xs font-bold text-mint underline decoration-brand underline-offset-4">Contact the team in chat</Link></div></div>
    </div>
  </aside>;

  return null;
}
