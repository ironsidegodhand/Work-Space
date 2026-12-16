import Link from "next/link";
import { Copy, QrCode, Sparkles } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Payment } from "@/lib/models";

export const BITCOIN_ACTIVATION_ADDRESS = "bc1qfj5sg34ne0d7us60x3xcv6am2k3hl62k06vw2k";

async function hasApprovedActivation() {
  const user = await getAuthenticatedUser().catch(() => null);
  if (!user || !(await connectDB())) return false;
  const payment = await Payment.exists({ userId: user.clerkId, packageId: "explore", amount: 200, status: "APPROVED" });
  return Boolean(payment);
}

export async function ActivationPaymentBanner() {
  const approved = await hasApprovedActivation();

  if (approved) return <aside className="border-b border-brand/30 bg-[#173d35] text-white" aria-label="Approved user participation information">
    <div className="container py-4 sm:py-5">
      <div className="flex items-start gap-3"><div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand/20 text-brand"><Sparkles size={18}/></div><div className="min-w-0"><p className="text-sm font-bold">Welcome to the platform participation period</p><p className="mt-2 text-sm leading-6 text-white/85">Your role is to become familiar with the platform, explore its features, test its functionality, and gain practical experience using the available tools.</p><p className="mt-2 text-sm leading-6 text-white/85">Please use the platform regularly, interact with its features, and share feedback, observations, recommendations, and any issues with our team through chat. Your engagement and performance will be evaluated throughout this period.</p><p className="mt-2 text-sm font-semibold leading-6 text-white">Weekly participation payment: $2,050.</p><Link href="/dashboard/chat" className="mt-3 inline-flex text-xs font-bold text-mint underline decoration-brand underline-offset-4">Contact the team in chat</Link></div></div>
    </div>
  </aside>;

  return <aside className="border-b border-brand/30 bg-[#173d35] text-white" aria-label="Full account activation payment">
    <div className="container flex flex-col gap-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:py-2.5">
      <div className="flex min-w-0 items-start gap-3"><div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand/20 text-brand"><QrCode size={18} /></div><div className="min-w-0"><p className="text-sm font-bold">Full activation payment · $200</p><p className="mt-0.5 text-xs leading-5 text-white/75">Pay BTC to unlock the complete freelance workspace.</p><p className="mt-1 break-all font-mono text-[11px] leading-4 text-white/90">{BITCOIN_ACTIVATION_ADDRESS}</p></div></div>
      <div className="flex shrink-0 items-center gap-3 pl-12 sm:pl-0"><img src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=bitcoin%3A${BITCOIN_ACTIVATION_ADDRESS}`} alt="QR code for the $200 Bitcoin activation payment" className="h-16 w-16 rounded-lg bg-white p-1" /><Link href="/pricing" className="inline-flex items-center gap-2 rounded-lg bg-brand px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brandDark"><Copy size={14} /> View payment</Link></div>
    </div>
  </aside>;
}
